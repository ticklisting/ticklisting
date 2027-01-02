[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · Español · [Türkçe](README.tr.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md)

# TickListing: los listados de Upbit y Binance, operados en tu cuenta, servidor incluido

**TickListing detecta los nuevos listados de Upbit, Bithumb, Binance, Robinhood, Coinbase y Hyperliquid. Las alertas en Telegram son gratis. Con un plan de pago, el servicio opera los listados de Upbit, Binance y Robinhood: compra los futuros de la moneda en tu propia cuenta de Binance, Bybit, OKX, Bitget o Hyperliquid, desde un servidor que alquilamos, configuramos y gestionamos para ti. Standard cuesta $199 al mes y Pro $479.**

No necesitas programar ni tener un VPS: el servidor va incluido en el plan.

| | Free | Standard | Pro |
|---|---|---|---|
| Precio | $0 | $199 al mes | $479 al mes |
| Cuándo llega la señal | 3 segundos después de Pro | 20 ms después de Pro | sin retraso añadido |
| Servidor de trading que alquilamos, configuramos y gestionamos para ti | no | sí | sí |

En Upbit, nuestro detector suele ver un listado 13 ms antes del primer salto del precio (46 monedas en 2026). Tu clave puede operar, pero no retirar. Ponemos en marcha tu servidor tras el pago y sumamos a tu plan cada día sin él.
[Precios](https://ticklisting.com/es/pricing/) · [Cómo funciona el trading automático](https://ticklisting.com/es/auto-trading/) · [Seguridad](https://ticklisting.com/es/security/) · [Los tres tipos de servicio y lo que cada uno te pide](https://ticklisting.com/es/answers/trade-new-listings-automatically/)

## Gratis

- **Alertas en Telegram.** Abre [@ticklisting_bot](https://t.me/ticklisting_bot) y pulsa Iniciar: recibes una alerta por cada listado y deslistado que detectamos, con el nombre de la moneda. También puedes añadir el bot a tu grupo o canal. [Cómo funciona](https://ticklisting.com/es/alerts/)
- **La lista en la web.** [Listados en vivo](https://ticklisting.com/es/listings/), [los de hoy](https://ticklisting.com/es/listings/today/), [deslistados](https://ticklisting.com/es/delistings/).
- **Para asistentes de IA: un servidor MCP**, sin clave. Encuentra listados y dice cómo se movió el precio después; no puede operar. [Cómo conectarlo](https://ticklisting.com/es/developers/mcp/)

```sh
claude mcp add --transport http ticklisting https://ticklisting.com/mcp
```

## Para tu propio programa

La clave gratis se crea en tu cuenta de [ticklisting.com](https://ticklisting.com/es/), en el apartado de claves API.

**Un bot en Python** recibe la señal de un listado, compra el futuro y pone un stop y un take profit. Tiene dos modos: en simulación y en la cuenta demo de Binance. No tiene ningún modo para órdenes reales.

```sh
git clone https://github.com/ticklisting/ticklisting && cd ticklisting/python
python3 -m venv venv && source venv/bin/activate
python -m pip install -r requirements.txt
echo "TICKLISTING_KEY=tu clave" > .env
python listing_bot.py
```

**Las señales en Node.js 22 o posterior**, sin instalar nada. El WebSocket transmite ahora Upbit; los demás exchanges vendrán después ([programa completo](node/listen.mjs), [todos los mensajes](https://ticklisting.com/es/developers/websocket/)):

```js
const ws = new WebSocket('wss://ws.ticklisting.com/v1/stream');
ws.onopen = () => ws.send(JSON.stringify({ op: 'auth', key: process.env.TICKLISTING_KEY }));
ws.onmessage = ({ data }) => {
  const { type, test, replay, event } = JSON.parse(data);
  if (type !== 'signal' || test || replay) return;
  console.log(event.kind, event.source, event.assets.map((a) => a.symbol), event.title);
};
```

**El archivo de listados y deslistados desde 2017**, sin clave ([todos los parámetros](https://ticklisting.com/es/developers/api/)):

```sh
curl "https://ticklisting.com/api/v1/announcements?venue=upbit&kind=listing&limit=5"
```

## Lo que TickListing no puede hacer

- **Prometer ganancias.** La moneda puede no subir nada, o saltar antes de que se ejecute la orden. Con apalancamiento, una operación puede perder todo su margen. [Riesgos](https://ticklisting.com/es/risk/)
- **Comprar la moneda en sí.** El servidor opera futuros. Si tu exchange no tiene un futuro de esa moneda, no hay operación.
- **Saber de un listado por adelantado.** Se conoce cuando el exchange lo anuncia.
- **Retirar tu dinero.** Se queda en tu exchange.
- **Comprar tokens nuevos en una blockchain.** Aquí se trata solo de listados en exchanges.

Esto es información, no un consejo de inversión. Código: MIT. Preguntas: support@ticklisting.com
