// Live signals. In this repository: npm install, then TICKLISTING_KEY=<your key> node typescript/listen.ts (Node.js 22.18 or newer runs TypeScript as it is)
import { openStream, verifySignal } from 'ticklisting';

const key = process.env.TICKLISTING_KEY;
if (!key) throw new Error('set TICKLISTING_KEY: ticklisting.com, your account, API keys');
// taken once from https://gw.ticklisting.com/v1/keys (gatewayKeys[].publicKey); with it a signal without a good signature is ignored, without it nothing is checked
const ours = process.env.TICKLISTING_GATEWAY_KEY;

const stream = openStream({
  key,
  ...(process.env.TICKLISTING_URL ? { url: process.env.TICKLISTING_URL } : {}),
  onReady: ({ tier, delayMs }) => console.log(`connected, plan ${tier}, ${delayMs} ms after Pro`),
  onSignal: async (signal) => {
    if (ours && !(await verifySignal(signal, ours))) return console.error('not ours, ignored:', signal.id);
    const { kind, venue, title, assets, unconfirmed } = signal.event;
    const contracts = assets.flatMap((a) => (a.tradable ?? []).map((t) => `${t.venue} ${t.symbol}`));
    console.log(signal.test ? 'TEST' : unconfirmed ? 'UNCONFIRMED' : 'LIVE', kind, venue, assets.map((a) => a.symbol).join(' '), '|', title, '|', contracts.join(', ') || 'no contract');
  },
  onMissed: (signal) => console.log('missed while away, never trade it:', signal.event.title),
  onDisconnect: () => console.log('connection lost, coming back by itself'),
  onStop: (code) => console.error('the stream ended for good:', code),
});

process.once('SIGINT', () => stream.close());
