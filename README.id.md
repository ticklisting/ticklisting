[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Türkçe](README.tr.md) · Bahasa Indonesia · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md)

# TickListing: listing Upbit dan Binance ditradingkan di akun Anda, server sudah termasuk

**TickListing mendeteksi listing baru di Upbit, Bithumb, Binance, Robinhood, Coinbase, dan Hyperliquid. Notifikasi di Telegram gratis. Di paket berbayar, layanan ini mentradingkan listing Upbit, Binance, dan Robinhood: ia membeli futures koin itu di akun Binance, Bybit, OKX, Bitget, atau Hyperliquid milik Anda, dari server yang kami sewa, siapkan, dan jalankan untuk Anda. Standard seharga $199 per bulan, Pro $479.**

Anda tidak perlu menulis kode atau menjalankan VPS sendiri: server sudah termasuk dalam paket.

| | Free | Standard | Pro |
|---|---|---|---|
| Harga | $0 | $199 per bulan | $479 per bulan |
| Kapan sinyal tiba | 3 detik setelah Pro | 20 ms setelah Pro | tanpa jeda tambahan |
| Server trading yang kami sewa, siapkan, dan jalankan untuk Anda | tidak ada | ada | ada |

Di Upbit, detektor kami biasanya melihat listing 13 ms sebelum harga koin melonjak pertama kali (46 koin pada 2026). Key Anda bisa dipakai untuk trading, tetapi tidak bisa untuk menarik dana. Server Anda kami jalankan setelah pembayaran; setiap hari tanpa server kami tambahkan ke paket Anda.
[Harga](https://ticklisting.com/id/pricing/) · [Cara kerja auto-trading](https://ticklisting.com/id/auto-trading/) · [Keamanan](https://ticklisting.com/id/security/) · [Tiga jenis layanan dan yang dibutuhkan masing-masing dari Anda](https://ticklisting.com/id/answers/trade-new-listings-automatically/)

## Gratis

- **Notifikasi di Telegram.** Buka [@ticklisting_bot](https://t.me/ticklisting_bot) dan tekan Start: setiap listing dan delisting yang kami deteksi dikirim dengan nama koinnya. Bot ini juga bisa ditambahkan ke grup atau channel Anda. [Cara kerjanya](https://ticklisting.com/id/alerts/)
- **Daftar di situs.** [Listing live](https://ticklisting.com/id/listings/), [hari ini](https://ticklisting.com/id/listings/today/), [delisting](https://ticklisting.com/id/delistings/).
- **Untuk asisten AI: server MCP**, tanpa key. Ia menemukan listing dan memberi tahu pergerakan harga sesudahnya; ia tidak bisa trading. [Cara menghubungkannya](https://ticklisting.com/id/developers/mcp/)

```sh
claude mcp add --transport http ticklisting https://ticklisting.com/mcp
```

## Untuk program Anda sendiri

Key gratis dibuat di akun Anda di [ticklisting.com](https://ticklisting.com/id/), bagian API key.

**Bot Python** menerima listing, membeli futures-nya, lalu memasang stop dan take profit. Ada dua mode: simulasi di atas kertas dan akun demo Binance. Tidak ada mode untuk order sungguhan.

```sh
git clone https://github.com/ticklisting/ticklisting && cd ticklisting/python
python3 -m venv venv && source venv/bin/activate
python -m pip install -r requirements.txt
echo "TICKLISTING_KEY=key Anda" > .env
python listing_bot.py
```

**Sinyal di Node.js 22 atau lebih baru**, tanpa memasang apa pun. WebSocket sekarang mengirim data Upbit; exchange lain menyusul ([program lengkap](node/listen.mjs), [semua pesan](https://ticklisting.com/id/developers/websocket/)):

```js
const ws = new WebSocket('wss://ws.ticklisting.com/v1/stream');
ws.onopen = () => ws.send(JSON.stringify({ op: 'auth', key: process.env.TICKLISTING_KEY }));
ws.onmessage = ({ data }) => {
  const { type, test, replay, event } = JSON.parse(data);
  if (type !== 'signal' || test || replay) return;
  console.log(event.kind, event.source, event.assets.map((a) => a.symbol), event.title);
};
```

**Arsip listing dan delisting sejak 2017**, tanpa key ([semua parameter](https://ticklisting.com/id/developers/api/)):

```sh
curl "https://ticklisting.com/api/v1/announcements?venue=upbit&kind=listing&limit=5"
```

## Yang tidak bisa dilakukan TickListing

- **Menjanjikan keuntungan.** Koin bisa saja tidak naik sama sekali, atau melonjak sebelum order Anda terisi. Dengan leverage, satu trade bisa kehilangan seluruh marginnya. [Risiko](https://ticklisting.com/id/risk/)
- **Membeli koinnya langsung.** Server mentradingkan futures. Kalau exchange Anda tidak punya futures koin itu, tidak ada trade.
- **Mengetahui listing lebih dulu.** Listing baru diketahui saat exchange mengumumkannya.
- **Menarik dana Anda.** Dana tetap berada di exchange Anda.
- **Membeli token baru di blockchain.** Ini hanya tentang listing di exchange.

Ini informasi, bukan saran investasi. Kode: MIT. Pertanyaan: support@ticklisting.com
