# ticklisting

Client for [TickListing](https://ticklisting.com): live exchange listing and delisting signals over WebSocket, and the public archive of announcements.

- Typed, no dependencies.
- Connects again by itself, asks for what it missed, and never hands you old news as new.
- Checks that a signal is really ours.

Node.js 22 or newer.

```sh
npm install github:ticklisting/ticklisting
```

## Live signals

**For keys made before 2 January 2027.** `openStream` and `verifySignal` speak the earlier stream; a newer key is refused there. With a new key use [the programs for Python, Node.js and Go](https://ticklisting.com/developers/websocket/). The archive functions work for everybody.

You need an API key. Every plan has one; with Free the signals come 3 seconds after Pro's: [ticklisting.com](https://ticklisting.com) → your account → API keys.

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

// later: stream.close();
```

Keep the key on a server. In a web page everybody can read it.

| Handler | When |
| --- | --- |
| `onSignal(signal, frame)` | A new signal. `signal.test` is true for a test. `signal.event.unconfirmed` is true when it is for people only: do not trade it by program. |
| `onMissed(signal, frame)` | A signal from the time you were not connected. Old news: never trade it. |
| `onReady(frame)` | Signed in, after every connection. `frame.tier` is your plan. |
| `onDisconnect()` | The connection is gone. The next one follows by itself, after 1 second at first and at most about 40 seconds. |
| `onControl(frame)` | `frame.action`: `maintenance` (this connection ends and the next one follows by itself: a restart of ours, or your plan changed), `token_revoked` (this key is over, or not allowed from this address any more), `pause`, `resume`, `renewal_notice`. |
| `onSample(frame)` | You pressed "Send a sample message" beside this key in your account: the line works. Not a signal, never act on it. |
| `onError(frame)` | The server refused something: `frame.code`, `frame.message`. `PLAN_REQUIRED` means that the plan of this key has ended: no signals come, and the stream asks again every five minutes, so it goes on by itself once you renew. Without this handler it is written to the console. |
| `onStop(code)` | The stream ended for good, because the same key would get the same answer again. |

`onStop` codes: `AUTH_FAILED` (not a key), `TOKEN_EXPIRED`, `IP_NOT_ALLOWED` (the key is limited to another address), `PROTOCOL_UNSUPPORTED` (update this package), `BAD_FRAME`.

An error that you throw in a handler is not caught by the package.

### After a restart

Keep `stream.lastSignalSeq` and pass it as `since`. What came in between goes to `onMissed`.

```js
openStream({ key, since: lastSignalSeq, onSignal, onMissed });
```

### Is it really ours?

Every signal is signed. Take the public key **once** from [gw.ticklisting.com/v1/keys](https://gw.ticklisting.com/v1/keys) (`gatewayKeys[].publicKey`), keep it in your settings, and check:

```js
import { verifySignal } from 'ticklisting';

if (!(await verifySignal(signal, process.env.TICKLISTING_GATEWAY_KEY))) return;
```

## Archive

Listing and delisting announcements with their times and official links. No key needed. It is refreshed once a day; for live news use the stream.

```js
import { openArchive } from 'ticklisting';

const archive = openArchive();

const page = await archive.announcements({ venue: ['upbit', 'binance'], kind: 'listing', from: '2026-01-01', limit: 50 });

for await (const a of archive.all({ venue: 'upbit' })) console.log(a.announced_at, a.tickers, a.official_title);

await archive.announcement(page.data[0].id);
await archive.venues();
await archive.venue('upbit');
```

When the API says no, the call throws an `ApiError` with `status`, `code` (`bad_request`, `not_found`, `rate_limited`, …) and `retryAfter` in seconds when the API names one.

## More

- [Developers](https://ticklisting.com/developers/)
- [OpenAPI document of the archive](https://ticklisting.com/api/v1/openapi.json)

Signals are information, not advice. Trading can lose money.

MIT
