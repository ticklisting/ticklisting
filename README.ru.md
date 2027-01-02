[English](README.md) · Русский · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Türkçe](README.tr.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md)

# TickListing: торговля листингами Upbit и Binance на вашем аккаунте, сервер включён

**TickListing замечает новые листинги на Upbit, Bithumb, Binance, Robinhood, Coinbase и Hyperliquid. Уведомления в Telegram бесплатны. На платном тарифе сервис сам торгует листинги Upbit, Binance и Robinhood: покупает фьючерс на монету на вашем аккаунте Binance, Bybit, OKX, Bitget или Hyperliquid с сервера, который мы сами арендуем, настраиваем и обслуживаем. Standard стоит $199 в месяц, Pro $479.**

Программировать не нужно, свой VPS тоже: сервер входит в тариф.

| | Free | Standard | Pro |
|---|---|---|---|
| Цена | $0 | $199 в месяц | $479 в месяц |
| Когда приходит сигнал | через 3 секунды после Pro | через 20 мс после Pro | без добавленной задержки |
| Торговый сервер, который мы арендуем, настраиваем и обслуживаем для вас | нет | есть | есть |

На Upbit наш детектор обычно видит листинг за 13 мс до первого скачка цены (монет: 46, 2026 год). Ваш ключ может торговать, но не может выводить деньги. Сервер запускаем после оплаты; дни без сервера прибавляем к сроку тарифа.
[Цены](https://ticklisting.com/ru/pricing/) · [Как работает автоторговля](https://ticklisting.com/ru/auto-trading/) · [Безопасность](https://ticklisting.com/ru/security/) · [Какие бывают сервисы и чего каждый требует от вас](https://ticklisting.com/ru/answers/trade-new-listings-automatically/)

## Бесплатно

- **Уведомления в Telegram.** Откройте [@ticklisting_bot](https://t.me/ticklisting_bot) и нажмите Start: будут приходить уведомления о каждом замеченном листинге и делистинге, с названием монеты. Бота можно добавить и в свою группу или канал. [Как это устроено](https://ticklisting.com/ru/alerts/)
- **Список на сайте.** [Листинги вживую](https://ticklisting.com/ru/listings/), [сегодня](https://ticklisting.com/ru/listings/today/), [делистинги](https://ticklisting.com/ru/delistings/).
- **Для ИИ-помощников: сервер MCP**, без ключа. Он находит листинги и рассказывает, как после них двигалась цена; торговать он не может. [Как подключить](https://ticklisting.com/ru/developers/mcp/)

```sh
claude mcp add --transport http ticklisting https://ticklisting.com/mcp
```

## Для своей программы

Бесплатный ключ создаётся в аккаунте на [ticklisting.com](https://ticklisting.com/ru/), раздел «API-ключи».

**Бот на Python** узнаёт о листинге, покупает фьючерс, ставит стоп и тейк-профит. Есть два режима: на бумаге и на демо-счёте Binance. Режима для реальных ордеров в нём нет.

```sh
git clone https://github.com/ticklisting/ticklisting && cd ticklisting/python
python3 -m venv venv && source venv/bin/activate
python -m pip install -r requirements.txt
echo "TICKLISTING_KEY=ваш ключ" > .env
python listing_bot.py
```

**Сигналы в Node.js 22 и новее**, устанавливать ничего не нужно. По WebSocket сейчас идёт Upbit, другие биржи добавятся ([готовая программа](node/listen.mjs), [все события](https://ticklisting.com/ru/developers/websocket/)):

```js
const ws = new WebSocket('wss://ws.ticklisting.com/v1/stream');
ws.onopen = () => ws.send(JSON.stringify({ op: 'auth', key: process.env.TICKLISTING_KEY }));
ws.onmessage = ({ data }) => {
  const { type, test, replay, event } = JSON.parse(data);
  if (type !== 'signal' || test || replay) return;
  console.log(event.kind, event.source, event.assets.map((a) => a.symbol), event.title);
};
```

**Архив листингов и делистингов с 2017 года**, без ключа ([все параметры](https://ticklisting.com/ru/developers/api/)):

```sh
curl "https://ticklisting.com/api/v1/announcements?venue=upbit&kind=listing&limit=5"
```

## Чего TickListing не может

- **Обещать прибыль.** Монета может не вырасти совсем или подскочить раньше, чем исполнится ордер. С плечом в одной сделке можно потерять всю маржу. [Риски](https://ticklisting.com/ru/risk/)
- **Купить саму монету.** Сервер торгует фьючерсами. Если на вашей бирже нет фьючерса на эту монету, сделки не будет.
- **Узнать о листинге заранее.** О нём становится известно, когда биржа его объявляет.
- **Вывести ваши деньги.** Они остаются на вашей бирже.
- **Покупать новые токены в блокчейне.** Речь только о листингах на биржах.

Это информация, а не инвестиционный совет. Код: MIT. Вопросы: support@ticklisting.com
