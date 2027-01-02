[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · Türkçe · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md)

# TickListing: Upbit ve Binance listelemeleri kendi hesabınızda, sunucu dahil

**TickListing; Upbit, Bithumb, Binance, Robinhood, Coinbase ve Hyperliquid’deki yeni listelemeleri tespit eder. Telegram bildirimleri ücretsizdir. Ücretli planda hizmet, Upbit, Binance ve Robinhood listelemelerinde sizin için işlem yapar: coinin vadeli sözleşmesini, sizin için kiralayıp kurduğumuz ve işlettiğimiz bir sunucudan, kendi Binance, Bybit, OKX, Bitget veya Hyperliquid hesabınızda alır. Aylık fiyat Standard için $199, Pro için $479.**

Kod yazmanız da kendi VPS’inizi çalıştırmanız da gerekmez: sunucu plana dahildir.

| | Free | Standard | Pro |
|---|---|---|---|
| Fiyat | $0 | ayda $199 | ayda $479 |
| Sinyal ne zaman gelir | Pro’dan 3 saniye sonra | Pro’dan 20 ms sonra | eklenen gecikme yok |
| Sizin için kiralayıp kurduğumuz ve işlettiğimiz işlem sunucusu | yok | var | var |

Upbit’te dedektörümüz bir listelemeyi genellikle fiyatın ilk sıçramasından 13 ms önce görür (2026’da 46 coin). Anahtarınız işlem yapabilir ama para çekemez. Sunucunuzu ödemeden sonra başlatırız; sunucusuz geçen her günü planınıza ekleriz.
[Fiyatlar](https://ticklisting.com/tr/pricing/) · [Otomatik işlem nasıl çalışır](https://ticklisting.com/tr/auto-trading/) · [Güvenlik](https://ticklisting.com/tr/security/) · [Üç hizmet türü ve her birinin sizden istedikleri](https://ticklisting.com/tr/answers/trade-new-listings-automatically/)

## Ücretsiz

- **Telegram bildirimleri.** [@ticklisting_bot](https://t.me/ticklisting_bot) botunu açın ve Başlat’a basın: tespit ettiğimiz her listeleme ve listeden çıkarma duyurusu coin adıyla gelir. Botu kendi grubunuza veya kanalınıza da ekleyebilirsiniz. [Nasıl çalışır](https://ticklisting.com/tr/alerts/)
- **Sitedeki liste.** [Canlı listelemeler](https://ticklisting.com/tr/listings/), [bugünküler](https://ticklisting.com/tr/listings/today/), [listeden çıkarılanlar](https://ticklisting.com/tr/delistings/).
- **Yapay zekâ asistanları için MCP sunucusu**, anahtar gerekmez. Listelemeleri bulur ve sonrasında fiyatın nasıl hareket ettiğini söyler; işlem yapamaz. [Nasıl bağlanır](https://ticklisting.com/tr/developers/mcp/)

```sh
claude mcp add --transport http ticklisting https://ticklisting.com/mcp
```

## Kendi programınız için

Ücretsiz anahtarı [ticklisting.com](https://ticklisting.com/tr/) hesabınızda, API anahtarları bölümünde oluşturursunuz.

**Python botu** bir listelemeyi yakalar, vadeli sözleşmeyi alır, zarar durdur ve kâr al emirlerini koyar. İki modu vardır: kâğıt üzerinde ve Binance demo hesabında. Gerçek emirler için bir modu yoktur.

```sh
git clone https://github.com/ticklisting/ticklisting && cd ticklisting/python
python3 -m venv venv && source venv/bin/activate
python -m pip install -r requirements.txt
echo "TICKLISTING_KEY=anahtarınız" > .env
python listing_bot.py
```

**Node.js 22 ve üzerinde sinyaller**, hiçbir şey kurmadan. WebSocket şu anda Upbit duyurularını iletiyor; diğer borsalar sonra eklenecek ([programın tamamı](node/listen.mjs), [tüm mesajlar](https://ticklisting.com/tr/developers/websocket/)):

```js
const ws = new WebSocket('wss://ws.ticklisting.com/v1/stream');
ws.onopen = () => ws.send(JSON.stringify({ op: 'auth', key: process.env.TICKLISTING_KEY }));
ws.onmessage = ({ data }) => {
  const { type, test, replay, event } = JSON.parse(data);
  if (type !== 'signal' || test || replay) return;
  console.log(event.kind, event.source, event.assets.map((a) => a.symbol), event.title);
};
```

**2017’den bu yana listeleme ve listeden çıkarma arşivi**, anahtarsız ([tüm parametreler](https://ticklisting.com/tr/developers/api/)):

```sh
curl "https://ticklisting.com/api/v1/announcements?venue=upbit&kind=listing&limit=5"
```

## TickListing’in yapamadıkları

- **Kâr sözü veremez.** Coin hiç yükselmeyebilir ya da emriniz gerçekleşmeden sıçrayabilir. Kaldıraçla tek bir işlemde teminatın tamamı kaybedilebilir. [Riskler](https://ticklisting.com/tr/risk/)
- **Coinin kendisini satın almaz.** Sunucu vadeli sözleşmelerle işlem yapar. Borsanızda o coinin vadeli sözleşmesi yoksa işlem yapılmaz.
- **Bir listelemeyi önceden bilemez.** Listeleme, borsa duyurduğunda öğrenilir.
- **Paranızı çekemez.** Paranız kendi borsanızda kalır.
- **Blokzincirdeki yeni tokenları almaz.** Konu yalnızca borsa listelemeleridir.

Bu bilgidir, yatırım tavsiyesi değildir. Kod: MIT. Sorular: support@ticklisting.com
