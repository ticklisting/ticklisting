import type { ControlFrame, ErrorFrame, ReadyFrame, SampleFrame, Signal, SignalFrame, StreamErrorCode } from './types.js';
export declare const STREAM_URL = "wss://gw.ticklisting.com/v1/stream";
/** the version of the frames this package reads */
export declare const CONTRACT_VERSION = "0.2.0";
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
export declare function openStream(options: StreamOptions): SignalStream;
