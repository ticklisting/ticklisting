[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Türkçe](README.tr.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md) · 한국어

# TickListing: 업비트·빗썸·바이낸스 신규 상장 알림

**TickListing은 업비트, 빗썸, 바이낸스, 로빈후드, 코인베이스, 하이퍼리퀴드의 신규 상장을 감지해 알려 드립니다. 텔레그램 알림은 무료입니다. 사이트에서 상장 목록을 볼 수 있고, 2017년 이후의 상장·상장폐지 기록과 공지 후 가격 변동은 API와 MCP 서버로 키 없이 이용할 수 있습니다.**

업비트에서 저희 감지기는 보통 가격이 처음 급등하기 13ms 전에 상장 공지를 포착합니다(2026년 코인 46개).

## 무료 상장 알림

텔레그램에서 [@ticklisting_bot](https://t.me/ticklisting_bot) 봇을 열고 시작을 누르세요. 감지한 모든 신규 상장과 상장폐지 공지를 코인 이름과 함께 보내 드립니다. 운영하시는 그룹이나 채널에도 봇을 추가할 수 있습니다.
[상장 알림 안내](https://ticklisting.com/ko/alerts/) · [업비트와 바이낸스 상장 알림을 무료로 받는 방법](https://ticklisting.com/ko/answers/listing-alerts-telegram/)

## 상장 목록

[실시간 상장](https://ticklisting.com/ko/listings/) · [오늘의 신규 상장](https://ticklisting.com/ko/listings/today/) · [상장폐지](https://ticklisting.com/ko/delistings/) · [업비트 상장빔: 업비트에 상장되면 코인 가격은 어떻게 되나요?](https://ticklisting.com/ko/answers/upbit-listing-price/)

## AI 비서를 위한 MCP 서버

키가 필요 없습니다. 상장을 찾아 주고, 공지 후 가격이 얼마나 움직였는지 알려 줍니다. [연결 방법](https://ticklisting.com/ko/developers/mcp/)

```sh
claude mcp add --transport http ticklisting https://ticklisting.com/mcp
```

## 데이터와 API

**2017년부터의 상장·상장폐지 기록**은 키 없이 이용할 수 있습니다([모든 매개변수](https://ticklisting.com/ko/developers/api/)):

```sh
curl "https://ticklisting.com/api/v1/announcements?venue=upbit&kind=listing&limit=5"
```

**Node.js 22 이상에서 실시간 상장 소식 받기.** 따로 설치할 것이 없습니다. WebSocket은 지금 업비트 공지를 전달하며, 다른 거래소는 차례로 추가됩니다([전체 프로그램](node/listen.mjs)). 무료 키는 [ticklisting.com](https://ticklisting.com/ko/) 계정의 API 키 메뉴에서 만들 수 있습니다([모든 메시지](https://ticklisting.com/ko/developers/websocket/)):

```js
const ws = new WebSocket('wss://ws.ticklisting.com/v1/stream');
ws.onopen = () => ws.send(JSON.stringify({ op: 'auth', key: process.env.TICKLISTING_KEY }));
ws.onmessage = ({ data }) => {
  const { type, test, replay, event } = JSON.parse(data);
  if (type !== 'signal' || test || replay) return;
  console.log(event.kind, event.source, event.assets.map((a) => a.symbol), event.title);
};
```

## TickListing이 할 수 없는 일

- **상장을 미리 알 수 없습니다.** 거래소가 공지한 뒤에야 알 수 있습니다.
- **수익을 약속하지 않습니다.** 상장 후 가격이 오르지 않는 코인도 있으며, 과거의 가격 움직임이 미래 수익을 보장하지 않습니다.
- **블록체인의 신규 토큰은 다루지 않습니다.** 거래소 상장만 알려 드립니다.

이 내용은 정보이며 투자 조언이 아닙니다. 코드: MIT. 문의: support@ticklisting.com
