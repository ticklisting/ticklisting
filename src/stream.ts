import type { ControlFrame, ErrorFrame, ReadyFrame, SampleFrame, ServerFrame, Signal, SignalFrame, StreamErrorCode } from './types.js';

export const STREAM_URL = 'wss://gw.ticklisting.com/v1/stream';
/** the version of the frames this package reads */
export const CONTRACT_VERSION = '0.2.0';

/** after these the same key gets the same answer again: the stream stops instead of asking for ever */
const FINAL: readonly StreamErrorCode[] = ['AUTH_FAILED', 'TOKEN_EXPIRED', 'IP_NOT_ALLOWED', 'PROTOCOL_UNSUPPORTED', 'BAD_FRAME'];
const FIRST_WAIT_MS = 1_000;
const LONGEST_WAIT_MS = 30_000;
/** the plan this key ran on has ended: it may be paid tomorrow, and a program that gave up would have to be started again by hand */
const NO_PLAN_WAIT_MS = 5 * 60_000;
/** no answer to the key within this long: try again */
const READY_WITHIN_MS = 10_000;
/** this many heartbeats missing in a row: the line is dead even if nobody closed it */
const HEARTBEATS_MISSED = 3;
/** how many signals are remembered so that none is handed over twice */
const REMEMBERED = 1_000;

export interface StreamOptions {
  /** the API key from your account on ticklisting.com. Keep it on a server, never in a web page */
  key: string;
  /** a new signal. Look at `signal.test` before you act on it: true is a test, not an announcement */
  onSignal: (signal: Signal, frame: SignalFrame) => void;
  /** a signal from the time you were not connected: old news, never a reason to trade */
  onMissed?: (signal: Signal, frame: SignalFrame) => void;
  /** connected and signed in, after every connection again */
  onReady?: (frame: ReadyFrame) => void;
  /** the connection is gone; the next one follows by itself */
  onDisconnect?: () => void;
  /** a message about the stream itself: paused, resumed, maintenance, the key withdrawn */
  onControl?: (frame: ControlFrame) => void;
  /** you pressed "Send a test" beside this key in your account: the line works. Not a signal: never act on it */
  onSample?: (frame: SampleFrame) => void;
  /** the server refused something and says what. PLAN_REQUIRED: there is no plan for this key now; it is asked again every five minutes */
  onError?: (frame: ErrorFrame) => void;
  /** the stream ended for good: this key does not work until you change something */
  onStop?: (code: StreamErrorCode) => void;
  /** the last signalSeq you have seen, from an earlier run: what came after it goes to onMissed */
  since?: number;
  /** another address, for tests */
  url?: string;
  /** how long to wait after PLAN_REQUIRED, for tests */
  noPlanWaitMs?: number;
}

export interface SignalStream {
  /** where you are in the row of signals, for `since` of the next run; null until the first connection */
  readonly lastSignalSeq: number | null;
  /** ends the stream; nothing is called after it */
  close(): void;
}

/**
 * Opens the live stream and keeps it open: signs in with the key, connects again when the line is cut or goes silent (1 s, then longer, at most
 * 30 s, never at the same moment as everybody else), and asks for what it missed. An error you throw in a handler is yours: it is not caught here.
 */
export function openStream(options: StreamOptions): SignalStream {
  const { key, url = STREAM_URL } = options;
  if (typeof key !== 'string' || key.length !== 43 || !/^[A-Za-z0-9_-]+$/.test(key)) throw new TypeError('key: 43 characters from "API keys" in your TickListing account');
  if (typeof options.onSignal !== 'function') throw new TypeError('onSignal: a function');
  let last: number | null = options.since ?? null;
  let wait = FIRST_WAIT_MS;
  let noPlan = false;
  let over = false;
  let ws: WebSocket | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const seen = new Set<number>();

  const again = () => {
    if (over) return;
    if (noPlan) {
      noPlan = false;
      timer = setTimeout(connect, options.noPlanWaitMs ?? NO_PLAN_WAIT_MS);
      return;
    }
    timer = setTimeout(connect, wait * (0.75 + Math.random() / 2));
    wait = Math.min(wait * 2, LONGEST_WAIT_MS);
  };

  function connect(): void {
    const socket = new WebSocket(url);
    ws = socket;
    let patience = READY_WITHIN_MS;
    let gone = false;
    /** once per connection, whichever comes first: closed by them, by the network, or given up by us */
    const leave = () => {
      if (gone) return;
      gone = true;
      clearTimeout(timer);
      socket.close();
      if (over) return;
      again();
      options.onDisconnect?.();
    };
    const listen = () => {
      clearTimeout(timer);
      timer = setTimeout(leave, patience);
    };
    listen();
    socket.addEventListener('open', () => {
      if (gone || over) return;
      socket.send(JSON.stringify({ contractVersion: CONTRACT_VERSION, type: 'auth', seq: 1, ts: Date.now(), token: key, supportedVersions: [CONTRACT_VERSION], sinceSignalSeq: last }));
    });
    // "close" follows an "error"; a connection that never opened may send either one
    socket.addEventListener('close', leave);
    socket.addEventListener('error', leave);
    socket.addEventListener('message', ({ data }) => {
      if (gone || over) return;
      const frame = JSON.parse(String(data)) as ServerFrame;
      if (frame.type === 'ready') {
        patience = frame.heartbeatIntervalMs * HEARTBEATS_MISSED;
        wait = FIRST_WAIT_MS;
        // from here on nothing may be missed, also when the line is cut before the first signal
        last ??= frame.headSignalSeq;
      }
      listen();
      switch (frame.type) {
        case 'ready':
          options.onReady?.(frame);
          return;
        case 'signal': {
          const { signal, delivery } = frame;
          if (seen.has(signal.signalSeq)) return;
          seen.add(signal.signalSeq);
          if (seen.size > REMEMBERED) seen.delete(seen.values().next().value!);
          last = Math.max(last ?? 0, signal.signalSeq);
          if (delivery.replay) options.onMissed?.(signal, frame);
          else options.onSignal(signal, frame);
          return;
        }
        case 'sample':
          options.onSample?.(frame);
          return;
        case 'control':
          // what was held back during a pause comes only to a new connection that asks for it
          if (frame.action === 'resume') {
            wait = 0;
            leave();
            wait = FIRST_WAIT_MS;
          }
          options.onControl?.(frame);
          return;
        case 'error':
          if (FINAL.includes(frame.code)) {
            close();
            options.onError?.(frame);
            options.onStop?.(frame.code);
            return;
          }
          if (frame.code === 'PLAN_REQUIRED') {
            noPlan = true;
            // nobody listens for errors: said once each time, or the program is silent and nobody knows why
            if (!options.onError) console.warn(`TickListing: no signals now. ${frame.message}. Asking again in five minutes.`);
          }
          options.onError?.(frame);
      }
    });
  }

  function close(): void {
    over = true;
    clearTimeout(timer);
    ws?.close();
  }

  connect();
  return {
    get lastSignalSeq() { return last; },
    close,
  };
}
