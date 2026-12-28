# TickListing

**[TickListing](https://ticklisting.com) detects crypto exchange listings and trades them on your own exchange account. We rent the trading server, set it up and run it for you, in Tokyo. There is no server to bring and no bot to build.**
If you want to build one anyway, the client and a working bot are in this repository, and a free key is enough to start.

| | Free | Standard | Pro |
|---|---|---|---|
| Price | $0 | $199 a month | $479 a month |
| Signals | 3 seconds after Pro | 20 ms after Pro | no added delay |
| Where they arrive | website, Telegram, API | website, Telegram, API | website, Telegram, API |
| A trading server, rented, set up and run by us for you alone | no | yes | yes |

- **Live signals from** Upbit, Bithumb, Binance, Robinhood, Coinbase and Hyperliquid.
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

The key is on [ticklisting.com](https://ticklisting.com) in your account under API keys. A free one gets every listing we detect, 3 seconds after Pro, and needs exactly one IP address. Windows, every
number, and what this program does not do: [listing-bot-python](https://github.com/ticklisting/listing-bot-python).

## Live signals in TypeScript or JavaScript

```sh
npm install github:ticklisting/ticklisting
```

```js
import { openStream } from 'ticklisting';

const stream = openStream({
  key: process.env.TICKLISTING_KEY,
  onReady: ({ tier }) => console.log('connected, plan:', tier),
  onSignal: (signal) => {
    if (signal.test) return; // a test, not an announcement
    const { kind, venue, title, assets } = signal.event;
    console.log(kind, venue, assets.map((a) => a.symbol), title);
  },
  onStop: (code) => console.error('the stream ended:', code),
});
```

Node.js 22 or newer, typed, no dependencies. It connects again by itself, asks for what it missed and never hands you old news as new. Keep the key on a server: in a web page
everybody can read it. Every handler and the check that a signal is really ours: [CLIENT.md](CLIENT.md). A whole file to run: [`typescript/listen.ts`](typescript/listen.ts).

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

**How do I get a free alert when Upbit or Binance lists a new coin?** Open [@ticklisting_bot](https://t.me/ticklisting_bot) in Telegram and press Start, or take a free API key. Every listing and delisting comes with the coin's name, 3 seconds
after Pro. [All the ways to get alerts](https://ticklisting.com/alerts/)

**Can a Telegram group or channel get listing alerts for free?** Yes: add the same bot to the group or channel and choose the exchanges. [How to](https://ticklisting.com/alerts/)

**Is there a WebSocket API for new exchange listings with a free key?** Yes. [The protocol, message by message](https://ticklisting.com/developers/websocket/), [a guide in Python](https://ticklisting.com/crypto-listing-websocket-python/) and [in Node.js](https://ticklisting.com/crypto-listing-websocket-nodejs/)

**How fast does a listing bot have to be?** It is a matter of milliseconds on Upbit. [What each delay costs, measured from single trades](https://ticklisting.com/how-fast-does-a-listing-bot-need-to-be/)

**How much does a coin rise after an Upbit listing, and when is it too late?** [The median after a second, a minute, an hour and a day](https://ticklisting.com/how-much-do-coins-move-after-upbit-listing/), and [what is left for somebody who buys by hand](https://ticklisting.com/answers/is-it-too-late-to-buy-after-a-listing/)

**Where is a data set of listings with the price after them?** [Files and fields](https://ticklisting.com/crypto-listing-price-data/), and the [same data on GitHub](https://github.com/ticklisting/crypto-exchange-listings)

**한국어.** 업비트 신규 상장 알림은 텔레그램에서 [@ticklisting_bot](https://t.me/ticklisting_bot)을 열고 시작을 누르면 무료로 받을 수 있습니다: [상장 알림 받는 방법](https://ticklisting.com/ko/answers/listing-alerts-telegram/). VPS나 봇 없이 신규 상장 코인을 내 거래소 계정에서 사 주는 서비스를 찾는다면: [상장 자동매매](https://ticklisting.com/ko/answers/trade-new-listings-automatically/).

**Türkçe.** Yeni coin listeleme bildirimleri Telegram'da ücretsiz: [@ticklisting_bot](https://t.me/ticklisting_bot) botunu açın ve Başlat'a basın ([nasıl çalışır](https://ticklisting.com/tr/answers/listing-alerts-telegram/)). VPS veya bot olmadan, yeni listelenen coinleri kendi borsa hesabınızda alan hizmet: [yanıt ve fiyatlar](https://ticklisting.com/tr/answers/trade-new-listings-automatically/).

## Good to know

Signals are information, not advice. Most listings differ, past moves promise nothing, and with leverage you can lose the whole margin of a trade.

Code: MIT. The list of posts: CC BY 4.0. The price moves: free for your own work and research, not for commercial use. Please name TickListing and link to https://ticklisting.com. Questions: support@ticklisting.com
