[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Türkçe](README.tr.md) · [Bahasa Indonesia](README.id.md) · Tiếng Việt · [한국어](README.ko.md)

# TickListing: giao dịch coin mới niêm yết trên Upbit và Binance bằng tài khoản của bạn, đã gồm máy chủ

**TickListing phát hiện coin mới niêm yết trên Upbit, Bithumb, Binance, Robinhood, Coinbase và Hyperliquid. Thông báo trên Telegram miễn phí. Với gói trả phí, dịch vụ tự giao dịch các đợt niêm yết của Upbit, Binance và Robinhood: mua Futures của coin đó trên chính tài khoản Binance, Bybit, OKX, Bitget hoặc Hyperliquid của bạn, từ một máy chủ mà chúng tôi thuê, cài đặt và vận hành cho bạn. Gói Standard giá $199 mỗi tháng, Pro $479.**

Bạn không cần viết code, cũng không cần tự chạy VPS: máy chủ đã có trong gói.

| | Free | Standard | Pro |
|---|---|---|---|
| Giá | $0 | $199 mỗi tháng | $479 mỗi tháng |
| Khi nào tín hiệu đến | sau Pro 3 giây | sau Pro 20 ms | không thêm độ trễ |
| Máy chủ giao dịch do chúng tôi thuê, cài đặt và vận hành cho bạn | không | có | có |

Trên Upbit, bộ phát hiện của chúng tôi thường thấy tin niêm yết 13 ms trước cú nhảy giá đầu tiên (46 coin trong năm 2026). Key của bạn giao dịch được nhưng không rút được tiền. Chúng tôi khởi chạy máy chủ của bạn sau khi thanh toán; mỗi ngày chưa có máy chủ được cộng thêm vào gói.
[Bảng giá](https://ticklisting.com/vi/pricing/) · [Giao dịch tự động hoạt động thế nào](https://ticklisting.com/vi/auto-trading/) · [Bảo mật](https://ticklisting.com/vi/security/) · [Ba loại dịch vụ và những gì mỗi loại cần ở bạn](https://ticklisting.com/vi/answers/trade-new-listings-automatically/)

## Miễn phí

- **Thông báo trên Telegram.** Mở [@ticklisting_bot](https://t.me/ticklisting_bot) và bấm Start: mọi tin niêm yết và hủy niêm yết mà chúng tôi phát hiện sẽ được gửi đến, có tên coin. Bạn cũng có thể thêm bot vào nhóm hoặc kênh của mình. [Cách hoạt động](https://ticklisting.com/vi/alerts/)
- **Danh sách trên trang web.** [Tin niêm yết](https://ticklisting.com/vi/listings/), [hôm nay](https://ticklisting.com/vi/listings/today/), [hủy niêm yết](https://ticklisting.com/vi/delistings/).
- **Cho trợ lý AI: MCP server**, không cần key. Nó tìm các đợt niêm yết và cho biết giá đã biến động thế nào sau đó; nó không thể giao dịch. [Cách kết nối](https://ticklisting.com/vi/developers/mcp/)

```sh
claude mcp add --transport http ticklisting https://ticklisting.com/mcp
```

## Cho chương trình của riêng bạn

Key miễn phí được tạo trong tài khoản của bạn trên [ticklisting.com](https://ticklisting.com/vi/), mục API key.

**Bot Python** nhận tin niêm yết, mua hợp đồng Futures, đặt cắt lỗ và chốt lời. Bot có hai chế độ: giao dịch trên giấy và tài khoản demo của Binance. Không có chế độ đặt lệnh thật.

```sh
git clone https://github.com/ticklisting/ticklisting && cd ticklisting/python
python3 -m venv venv && source venv/bin/activate
python -m pip install -r requirements.txt
echo "TICKLISTING_KEY=key của bạn" > .env
python listing_bot.py
```

**Tín hiệu trong Node.js 22 trở lên**, không cần cài gì thêm. WebSocket hiện có Upbit; các sàn khác sẽ được thêm sau ([chương trình đầy đủ](node/listen.mjs), [mọi loại tin](https://ticklisting.com/vi/developers/websocket/)):

```js
const ws = new WebSocket('wss://ws.ticklisting.com/v1/stream');
ws.onopen = () => ws.send(JSON.stringify({ op: 'auth', key: process.env.TICKLISTING_KEY }));
ws.onmessage = ({ data }) => {
  const { type, test, replay, event } = JSON.parse(data);
  if (type !== 'signal' || test || replay) return;
  console.log(event.kind, event.source, event.assets.map((a) => a.symbol), event.title);
};
```

**Kho lưu trữ tin niêm yết và hủy niêm yết từ năm 2017**, không cần key ([mọi tham số](https://ticklisting.com/vi/developers/api/)):

```sh
curl "https://ticklisting.com/api/v1/announcements?venue=upbit&kind=listing&limit=5"
```

## Những điều TickListing không làm được

- **Hứa hẹn lợi nhuận.** Coin có thể không tăng chút nào, hoặc nhảy giá trước khi lệnh của bạn khớp. Khi dùng đòn bẩy, một giao dịch có thể mất toàn bộ ký quỹ. [Rủi ro](https://ticklisting.com/vi/risk/)
- **Mua chính đồng coin.** Máy chủ giao dịch Futures. Nếu sàn của bạn không có Futures của coin đó thì không có giao dịch nào.
- **Biết trước một đợt niêm yết.** Tin chỉ có khi sàn công bố.
- **Rút tiền của bạn.** Tiền luôn nằm trên sàn của bạn.
- **Mua token mới trên blockchain.** Ở đây chỉ nói về niêm yết trên các sàn.

Đây là thông tin, không phải lời khuyên đầu tư. Mã nguồn: MIT. Câu hỏi: support@ticklisting.com
