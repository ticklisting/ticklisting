"""A small listing bot: Upbit lists a coin, the bot buys its perpetual on Binance, sets a stop and a take-profit.

It has two modes and no third one:
    paper   real signals, real prices, no orders (this is what it does unless you say otherwise)
    demo    orders on Binance's demo account, demo.binance.com, no real money
For real orders take the server that comes with TickListing's paid plans, or build this out yourself first.

Put your keys into a file called .env beside this one, a line each:
    TICKLISTING_KEY=...     ticklisting.com, your account, API keys
    MODE=demo               only for the demo account, with BINANCE_KEY=... and BINANCE_SECRET=... from there
Python 3.11 or newer; python -m pip install "ccxt>=4.5.56" "websockets>=15", then: python listing_bot.py
"""

import asyncio
import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path

import ccxt.async_support as ccxt
import websockets

HERE = Path(__file__).resolve().parent
if (HERE / ".env").exists():
    for line in (HERE / ".env").read_text(encoding="utf-8").splitlines():
        name, is_setting, value = line.partition("=")
        if is_setting and not line.lstrip().startswith("#"):
            os.environ.setdefault(name.strip(), value.strip())

URL = os.environ.get("TICKLISTING_URL", "wss://ws.ticklisting.com/v1/stream")
KEY = os.environ.get("TICKLISTING_KEY", "")
MODE = os.environ.get("MODE", "paper")
FINAL = {"AUTH_FAILED", "AUTH_REQUIRED", "REVOKED", "TOKEN_EXPIRED", "IP_NOT_ALLOWED"}
FINAL |= {"CONN_LIMIT", "REPLACED", "BAD_FRAME"}  # after these, do not connect again

NOT_MINE = set()  # coins to leave out, for example {"AI"}: see contract_of
MARGIN_USD = 20
LEVERAGE = 5
STOP = 0.03  # sell everything 3 % under the price paid
TAKE = 0.15  # sell everything 15 % over it
MAX_AGE_MS = 5_000  # an older listing is not worth its price any more
MAX_TRADES = 3  # a day, each coin once
STATE = HERE / "listing_bot_state.json"  # today's coins, so that a restart does not begin at zero


def say(*words):
    print(datetime.now(timezone.utc).strftime("%H:%M:%S"), *words, flush=True)


class Today:
    """The coins traded today, kept in a file."""

    def coins(self):
        try:
            kept = json.loads(STATE.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return []
        today = datetime.now(timezone.utc).date().isoformat()
        return kept["coins"] if kept["day"] == today else []

    def add(self, coin):
        today = datetime.now(timezone.utc).date().isoformat()
        text = json.dumps({"day": today, "coins": [*self.coins(), coin]})
        new = STATE.with_suffix(".new")
        new.write_text(text, encoding="utf-8")
        new.replace(STATE)  # whole or not at all


class Trader:
    def __init__(self):
        if MODE not in ("paper", "demo"):
            raise SystemExit(f"MODE is paper or demo, not {MODE!r}: this bot sends no real orders")
        keys = {}
        if MODE == "demo":
            if not os.environ.get("BINANCE_KEY") or not os.environ.get("BINANCE_SECRET"):
                raise SystemExit("MODE=demo needs BINANCE_KEY and BINANCE_SECRET in .env")
            keys = {"apiKey": os.environ["BINANCE_KEY"], "secret": os.environ["BINANCE_SECRET"]}
        self.ex = ccxt.binanceusdm(keys)
        if MODE == "demo":
            self.ex.enable_demo_trading(True)
        self.today, self.seen, self.contracts = Today(), set(), {}

    async def start(self):
        # before the first signal: reading the list takes a second you don't have later
        markets = (await self.ex.load_markets()).values()
        self.contracts = {
            m["id"]: m
            for m in markets
            if m["swap"] and m["linear"] and m["settle"] == "USDT" and m["active"]
        }
        say(f"{MODE}: {len(self.contracts)} contracts known, today so far: {self.today.coins()}")

    def pick(self, signal):
        """(coin, contract) to buy, or (None, why not)."""
        event = signal["event"]
        if signal["test"]:
            return None, "a test signal"
        if signal["replay"]:
            return None, "sent again after a break: old news"
        if event["source"] != "upbit":  # other exchanges join the same stream later
            return None, f"{event['source']}: not traded here"
        if event["kind"] != "listing":
            return None, f"{event['kind']}: not traded here"
        if event["update"] or event["edited"]:
            return None, "a change to an earlier notice"
        age = time.time() * 1000 - signal["timing"]["published_ms"]  # by the exchange's own clock
        if age > MAX_AGE_MS:
            return None, f"{age / 1000:.0f} s old"
        for asset in event["assets"]:
            contract = self.contract_of(asset["symbol"])
            if contract:
                return asset["symbol"], contract
        return None, "no contract on Binance"

    def contract_of(self, coin):
        """Binance's contract for Upbit's ticker. Cheap coins trade by the thousand: 1000PEPEUSDT.

        The same letters can be another coin: Upbit's AI is not the AI that Binance once had.
        The signal has only the ticker, so look for yourself before you trust this with money."""
        if coin in NOT_MINE:
            return None
        names = (f"{many}{coin}USDT" for many in ("", "1000", "10000", "1000000", "1M"))
        return next((self.contracts[n] for n in names if n in self.contracts), None)

    async def trade(self, signal):
        if signal["seq"] and signal["seq"] in self.seen:
            return
        self.seen.add(signal["seq"])
        title = signal["event"]["title"]
        coin, found = self.pick(signal)
        done = self.today.coins()
        if coin in done:
            coin, found = None, f"{coin} was traded today already"
        elif coin and len(done) >= MAX_TRADES:
            coin, found = None, f"{MAX_TRADES} trades today already"
        if not coin:
            return say(f"skip: {found} | {title}")
        self.today.add(coin)  # before the order: two notices of one coin make one trade

        symbol = found["symbol"]
        price = (await self.ex.fetch_ticker(symbol))["last"]
        amount = float(self.ex.amount_to_precision(symbol, MARGIN_USD * LEVERAGE / price))
        say(f"{MODE}: buy {amount} {symbol} at about {price} | {title}")
        if MODE == "paper":
            stop, take = self.exits(symbol, price)
            return say(f"paper: the stop would be {stop}, the take-profit {take}")
        await self.buy(symbol, amount, f"tl{signal['seq']}-{int(time.time())}")

    def exits(self, symbol, paid):
        return (float(self.ex.price_to_precision(symbol, paid * k)) for k in (1 - STOP, 1 + TAKE))

    async def buy(self, symbol, amount, order_id):
        try:
            await self.ex.set_margin_mode("isolated", symbol)  # a loss ends at this trade's margin
        except ccxt.MarginModeAlreadySet:
            pass
        await self.ex.set_leverage(LEVERAGE, symbol)
        try:
            await self.ex.create_order(
                symbol, "market", "buy", amount, None, {"clientOrderId": order_id}
            )
        except ccxt.NetworkError as e:
            # no answer is no "no": the order may be filled, so look before anything else
            say(f"{symbol}: no clear answer to the order ({e!r}), looking what became of it")
        size, paid = await self.position(symbol, order_id)
        if not size:
            return say(f"{symbol}: nothing was bought")
        stop, take = self.exits(symbol, paid)  # from the price paid, not from the one before it
        say(f"{symbol}: bought {size} at {paid}, stop {stop}, take-profit {take}")
        try:
            await self.leave(symbol, size, {"stopLossPrice": stop})
        except Exception as e:  # whatever it was: a position without a stop is worse than none
            say(f"{symbol}: no stop ({e!r}), closing")
            return await self.close(symbol)
        try:
            await self.leave(symbol, size, {"takeProfitPrice": take})
        except Exception as e:
            say(f"{symbol}: no take-profit ({e!r}); the stop stands")

    async def leave(self, symbol, size, when):
        await self.ex.create_order(
            symbol, "market", "sell", size, None, {**when, "reduceOnly": True}
        )

    async def position(self, symbol, order_id=None):
        """(size, average price paid). Asks until it gets an answer; after a buy, until it shows."""
        empty = 0
        while True:
            try:
                for p in await self.ex.fetch_positions([symbol]):
                    if p["contracts"]:
                        return p["contracts"], p["entryPrice"]
                empty += 1
                # a buy without an answer may still be on its way: ten looks before "nothing"
                if order_id is None or empty >= 10:
                    return 0, None
            except ccxt.BaseError as e:
                say(f"{symbol}: the position can't be read ({e!r}), asking again")
            await asyncio.sleep(1)

    async def close(self, symbol):
        """Sells until nothing is left, however long it takes."""
        while True:
            size, _ = await self.position(symbol)
            if not size:
                return say(f"{symbol}: closed, nothing is left")
            say(f"{symbol}: {size} STILL OPEN, selling (you can also close it by hand)")
            try:
                await self.leave(symbol, size, {})
            except ccxt.BaseError as e:
                say(f"{symbol}: not sold ({e!r})")
            await asyncio.sleep(1)


async def listen(trader, trades):
    last_seq = None  # the last signal you saw: after a break the server sends again what came since
    while True:
        try:
            async with websockets.connect(URL) as ws:
                hello = {"op": "auth", "key": KEY}
                if last_seq is not None:
                    hello["since_seq"] = last_seq
                await ws.send(json.dumps(hello))
                while True:
                    # a heartbeat comes every 5 seconds: 15 without a word, and the line is dead
                    msg = json.loads(await asyncio.wait_for(ws.recv(), 15))
                    if msg["type"] == "error":
                        say(msg["code"], msg["message"])
                        if msg["code"] in FINAL:
                            return
                    elif msg["type"] == "ready":
                        say(f"connected, plan {msg['tier']}, {msg['delay_ms']} ms after Pro")
                        last_seq = msg["head_seq"] if last_seq is None else last_seq
                    elif msg["type"] == "signal":
                        last_seq = max(last_seq or 0, msg["seq"])  # a test of your own has 0
                        # a task of its own: a slow order never keeps the next signal waiting
                        task = asyncio.create_task(trader.trade(msg))
                        trades.add(task)
                        task.add_done_callback(lambda t: ended(t, trades))
        except (OSError, asyncio.TimeoutError, websockets.WebSocketException) as e:
            say("connection lost:", str(e) or "no word for 15 seconds")
        await asyncio.sleep(1)


def ended(task, trades):
    trades.discard(task)
    if not task.cancelled() and task.exception():
        say("ERROR in a trade:", repr(task.exception()))


async def main():
    if not KEY:
        raise SystemExit("TICKLISTING_KEY is missing: put it into .env, see the top of this file")
    trader, trades = Trader(), set()
    try:
        await trader.start()
        await listen(trader, trades)
    finally:
        if trades:  # the stream has ended or you pressed Ctrl+C: a trade is not left half done
            say("finishing the trade under way, please wait")
            await asyncio.gather(*trades, return_exceptions=True)
        await trader.ex.close()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
