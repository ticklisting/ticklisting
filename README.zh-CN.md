[English](README.md) · [Русский](README.ru.md) · 简体中文 · [Español](README.es.md) · [Türkçe](README.tr.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md)

# TickListing：检测 Upbit 和 Binance 上币，并在你的账户上交易，服务器由我们提供

**TickListing 检测 Upbit、Bithumb、Binance、Robinhood、Coinbase 和 Hyperliquid 的新上币。Telegram 提醒免费。付费套餐会自动交易 Upbit、Binance 和 Robinhood 的上币：通过一台由我们租用、配置并运行的服务器，在你自己的 Binance、Bybit、OKX、Bitget 或 Hyperliquid 账户上买入该币的合约。Standard 每月 $199，Pro 每月 $479。**

你不需要写代码，也不需要自己的 VPS：服务器已包含在套餐里。

| | Free | Standard | Pro |
|---|---|---|---|
| 价格 | $0 | 每月 $199 | 每月 $479 |
| 信号到达时间 | 比 Pro 晚 3 秒 | 比 Pro 晚 20 毫秒 | 不加延迟 |
| 由我们租用、配置并为你运行的交易服务器 | 无 | 有 | 有 |

在 Upbit 上，我们的检测器通常在币价首次跳涨前 13 毫秒看到上币公告（2026 年 46 个币）。你的密钥可以交易，但无法提币。付款后我们为你启动服务器；就绪之前每等待一天，套餐就增加一天。
[价格](https://ticklisting.com/zh/pricing/) · [自动交易如何运作](https://ticklisting.com/zh/auto-trading/) · [安全](https://ticklisting.com/zh/security/) · [三类服务，以及各自需要你准备什么](https://ticklisting.com/zh/answers/trade-new-listings-automatically/)

## 免费使用

- **Telegram 提醒。** 打开 [@ticklisting_bot](https://t.me/ticklisting_bot) 并点击 Start：检测到的每条上币和下架公告都会发给你，带币名。也可以把它加进你的群组或频道。[使用方法](https://ticklisting.com/zh/alerts/)
- **网站上的列表。** [实时上币](https://ticklisting.com/zh/listings/)、[今日上币](https://ticklisting.com/zh/listings/today/)、[下架](https://ticklisting.com/zh/delistings/)。
- **供 AI 助手使用的 MCP 服务器**，无需密钥。它能查找上币，并说明之后价格的变化；它不能交易。[如何连接](https://ticklisting.com/zh/developers/mcp/)

```sh
claude mcp add --transport http ticklisting https://ticklisting.com/mcp
```

## 用于你自己的程序

在 [ticklisting.com](https://ticklisting.com/zh/) 的账户中创建免费的 API 密钥。

**Python 机器人**收到上币信号后买入合约，并设置止损和止盈。它有两种模式：模拟运行和 Binance 模拟账户。没有真实下单的模式。

```sh
git clone https://github.com/ticklisting/ticklisting && cd ticklisting/python
python3 -m venv venv && source venv/bin/activate
python -m pip install -r requirements.txt
echo "TICKLISTING_KEY=你的密钥" > .env
python listing_bot.py
```

**在 Node.js 22 或更高版本中接收信号**，无需安装任何东西。WebSocket 目前提供 Upbit 的消息，其他交易所会陆续加入（[完整程序](node/listen.mjs)，[全部消息](https://ticklisting.com/zh/developers/websocket/)）：

```js
const ws = new WebSocket('wss://ws.ticklisting.com/v1/stream');
ws.onopen = () => ws.send(JSON.stringify({ op: 'auth', key: process.env.TICKLISTING_KEY }));
ws.onmessage = ({ data }) => {
  const { type, test, replay, event } = JSON.parse(data);
  if (type !== 'signal' || test || replay) return;
  console.log(event.kind, event.source, event.assets.map((a) => a.symbol), event.title);
};
```

**2017 年以来的上币和下架档案**，无需密钥（[全部参数](https://ticklisting.com/zh/developers/api/)）：

```sh
curl "https://ticklisting.com/api/v1/announcements?venue=upbit&kind=listing&limit=5"
```

## TickListing 做不到的事

- **保证盈利。** 币价可能完全不涨，也可能在你的订单成交之前就已跳涨。使用杠杆时，一笔交易可能损失全部保证金。[风险](https://ticklisting.com/zh/risk/)
- **买入币本身。** 服务器交易的是合约。如果你的交易所没有该币的合约，就不会下单。
- **提前知道上币。** 只有交易所宣布之后才能知道。
- **提走你的资金。** 资金始终留在你的交易所。
- **购买区块链上的新代币。** 这里只涉及交易所上币。

本页内容是信息，不是投资建议。代码：MIT。联系：support@ticklisting.com
