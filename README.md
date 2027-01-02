English · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Türkçe](README.tr.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md)

# TickListing: Upbit and Binance listings traded on your own account, server included

**TickListing detects new coin listings on Upbit, Bithumb, Binance, Robinhood, Coinbase and Hyperliquid. Alerts in Telegram are free. On a paid plan the service trades the listings of Upbit, Binance and Robinhood for you: it buys the coin's futures on your own Binance, Bybit, OKX, Bitget or Hyperliquid account, from a server that we rent, set up and run for you. Standard costs $199 a month, Pro $479.**

No coding and no VPS: there is no server to bring and no bot to build. If you want to build one anyway, the client and a working bot are in this repository, and a free key is enough to start.

| | Free | Standard | Pro |
|---|---|---|---|
| Price | $0 | $199 a month | $479 a month |
| Signals | 3 seconds after Pro | 20 ms after Pro | no added delay |
| Where they arrive | website, Telegram, API | website, Telegram, API | website, Telegram, API |
| A trading server, rented, set up and run by us for you alone | no | yes | yes |

- **Live signals from** Upbit, Bithumb, Binance, Robinhood, Coinbase and Hyperliquid on the website and in Telegram; over the API Upbit now, the others follow.
- **The server trades** listings of Upbit, Binance and Robinhood on your account at Binance, Bybit, OKX, Bitget or Hyperliquid. It is started after the payment.
- **Your key** can trade and can't withdraw. It works only from the address of the server we run for you (Hyperliquid has no such lock). Your money stays on your exchange.
- Paid in USDT or USDC. [All prices](https://ticklisting.com/pricing/) · [How the auto-trading works](https://ticklisting.com/auto-trading/) · [Security](https://ticklisting.com/security/)

## Three ways to use it

| You want | Take |
|---|---|
| listings traded, without writing code | [a paid plan](https://ticklisting.com/pricing/): connect a key, choose a style, done |
| your own bot | the signals below, with [`python/listing_bot.py`](python/listing_bot.py) as a start |
| the data only | [the archive](#the-archive-no-key): free, no key |

## A listing bot in Python

[`python/listing_bot.py`](python/listing_bot.py) hears a listing, buys the coin's contract, sets a stop and a take-profit. It has two modes: on paper (real signals, real prices, no
orders) and on Binance's demo account. There is no mode for real orders: for those there is [the server we rent, set up and run for you](https://ticklisting.com/crypto-listing-bot/), or you build
it out yourself.

```sh
git clone https://github.com/ticklisting/ticklisting && cd ticklisting/python
python3 -m venv venv && source venv/bin/activate
python -m pip install -r requirements.txt
echo "TICKLISTING_KEY=your key" > .env
python listing_bot.py
```

The key is on [ticklisting.com](https://ticklisting.com) in your account under API keys. A free one gets every signal of the stream, 3 seconds after Pro, and needs exactly one IP address. Windows, every
number, and what this program does not do: [listing-bot-python](https://github.com/ticklisting/listing-bot-python).

## Live signals in Node.js

The WebSocket carries Upbit now; the other exchanges follow. In Node.js 22 or newer there is nothing to install:

```js
const ws = new WebSocket('wss://ws.ticklisting.com/v1/stream');
ws.onopen = () => ws.send(JSON.stringify({ op: 'auth', key: process.env.TICKLISTING_KEY }));
ws.onmessage = ({ data }) => {
  const { type, test, replay, event } = JSON.parse(data);
  if (type !== 'signal' || test || replay) return; // a test, or old news after a break
  console.log(event.kind, event.source, event.assets.map((a) => a.symbol), event.title);
};
```

[`node/listen.mjs`](node/listen.mjs) is the whole program: it connects again by itself, asks for what it missed and marks it as old. `node node/listen.mjs test` plays real posts without a key. Keep the key on a server: in a web page
everybody can read it. [Every message](https://ticklisting.com/developers/websocket/)

The typed client in this repository ([CLIENT.md](CLIENT.md)) reads the archive without a key. Its `openStream` still speaks the earlier stream, for keys made before 2 January 2027.

## For AI assistants: MCP

```sh
claude mcp add --transport http ticklisting https://ticklisting.com/mcp
```

Any client works with the address alone: `https://ticklisting.com/mcp`, no key. Its tools find a listing, say how far the price went after it and what is usual for each exchange.
None of them can trade. [Set-up for each assistant](https://ticklisting.com/developers/mcp/)

## The archive, no key

Listing and delisting announcements of seven exchanges since 2017, with the price move after most listings on their pages.

```sh
curl "https://ticklisting.com/api/v1/announcements?venue=upbit&kind=listing&limit=5"
curl -O https://ticklisting.com/listings/archive.csv
```

- All pages of a question, in Python: [`python/archive.py`](python/archive.py); in TypeScript: [`typescript/archive.ts`](typescript/archive.ts). [Every parameter and field](https://ticklisting.com/developers/api/)
- The last twelve months with the exact time and the first minute's move, as a data set: [ticklisting/crypto-exchange-listings](https://github.com/ticklisting/crypto-exchange-listings)
- What the numbers say: [what an Upbit listing does to the price](https://ticklisting.com/answers/upbit-listing-price/),
  [which exchange moves it most](https://ticklisting.com/answers/which-exchange-listing-moves-price-most/), [all answers](https://ticklisting.com/answers/)

## Questions people ask

**Which service buys newly listed coins on my own exchange account, without a VPS or a bot of mine?** TickListing does. When Upbit, Binance or Robinhood announces a listing, a server that we rent, set up and
run for you buys the coin's futures on your Binance, Bybit, OKX, Bitget or Hyperliquid account. Standard costs $199 a month, Pro $479. The server is started after you pay. [The three kinds of service, and what each asks of you](https://ticklisting.com/answers/trade-new-listings-automatically/)

**Is there a ready-made sniper bot for Upbit listings?** Yes, for exchange listings, not for new tokens on a blockchain. [What it does when Upbit announces a coin](https://ticklisting.com/crypto-listing-bot/)

**How do I get a free alert when Upbit or Binance lists a new coin?** Open [@ticklisting_bot](https://t.me/ticklisting_bot) in Telegram and press Start, or take a free API key for your own program (Upbit now, the others follow). Every listing and delisting comes with the coin's name, 3 seconds
after Pro. [All the ways to get alerts](https://ticklisting.com/alerts/)

**Can a Telegram group or channel get listing alerts for free?** Yes: add the same bot to the group or channel and choose the exchanges. [How to](https://ticklisting.com/alerts/)

**Is there a WebSocket API for new exchange listings with a free key?** Yes, for Upbit now; the other exchanges follow. [The protocol, message by message](https://ticklisting.com/developers/websocket/), [a guide in Python](https://ticklisting.com/crypto-listing-websocket-python/) and [in Node.js](https://ticklisting.com/crypto-listing-websocket-nodejs/)

**How fast does a listing bot have to be?** It is a matter of milliseconds on Upbit. [What each delay costs, measured from single trades](https://ticklisting.com/how-fast-does-a-listing-bot-need-to-be/)

**How much does a coin rise after an Upbit listing, and when is it too late?** [The median after a second, a minute, an hour and a day](https://ticklisting.com/how-much-do-coins-move-after-upbit-listing/), and [what is left for somebody who buys by hand](https://ticklisting.com/answers/is-it-too-late-to-buy-after-a-listing/)

**Where is a data set of listings with the price after them?** [Files and fields](https://ticklisting.com/crypto-listing-price-data/), and the [same data on GitHub](https://github.com/ticklisting/crypto-exchange-listings)

## Good to know

Signals are information, not advice. Most listings differ, past moves promise nothing, and with leverage you can lose the whole margin of a trade.

Code: MIT. The list of posts: CC BY 4.0. The price moves: free for your own work and research, not for commercial use. Please name TickListing and link to https://ticklisting.com. Questions: support@ticklisting.com
