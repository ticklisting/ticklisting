export type SignalKind = 'listing' | 'delisting' | 'monitoring_tag_add' | 'monitoring_tag_remove' | 'seed_tag' | 'caution' | 'trading_start' | 'pre_market' | 'roadmap';
export type SignalMarket = 'spot' | 'perp' | 'alpha' | 'krw' | 'pre_market' | 'onchain';
export type Tier = 'pro' | 'standard' | 'free';
export interface TokenContract {
    chain: 'ethereum' | 'bsc' | 'arbitrum' | 'base' | 'polygon' | 'solana' | 'tron' | 'ton' | 'hyperliquid' | 'other';
    address: string;
    confidence: 'confirmed' | 'probable';
}
export interface TradableOn {
    venue: string;
    /** the perpetual's symbol on that exchange */
    symbol: string;
    /** since when it trades there; null where the exchange does not say */
    sinceMs: number | null;
}
export interface Asset {
    /** null only while the coin is hidden from the free tier (`masked`) */
    symbol: string | null;
    name: string | null;
    contracts: TokenContract[];
    /** null = not checked, [] = checked, on none of them */
    tradable: TradableOn[] | null;
}
export interface SignalEvent {
    kind: SignalKind;
    venue: string;
    market: SignalMarket;
    title: string;
    url: string | null;
    lang: string;
    assets: Asset[];
    pairs: string[];
    tradingStartAtMs: number | null;
    /** true = for people only, never for a program that trades */
    unconfirmed: boolean;
}
export interface Signature {
    keyId: string;
    sig: string;
}
export interface SignalProof {
    prevHash: string;
    hash: string;
    detector: Signature & {
        requestId: string;
        sentAtMs: number;
    };
    gateway: Signature;
}
export interface Signal {
    contractVersion: string;
    type: 'signal';
    id: string;
    /** +1 for every signal */
    signalSeq: number;
    dedupeKey: string;
    /** true = a test, not an announcement */
    test: boolean;
    event: SignalEvent;
    timing: {
        publishedAtMs: number | null;
        detectedAtMs: number;
        gatewayInAtMs: number;
    };
    source: {
        detector: string;
        channel: string;
    };
    /** null only where the coin is hidden (`delivery.masked`) */
    proof: SignalProof | null;
}
interface Frame {
    contractVersion: string;
    /** counts the frames of this connection */
    seq: number;
    /** when the server sent it, ms */
    ts: number;
}
export interface ReadyFrame extends Frame {
    type: 'ready';
    acceptedVersion: string;
    subscriberId: string;
    connectionId: string;
    tier: Tier;
    delayMs: number;
    masked: boolean;
    heartbeatIntervalMs: number;
    maxConns: number;
    expiresAtMs: number;
    headSignalSeq: number;
    head: {
        signalSeq: number;
        hash: string;
        gateway: Signature;
    } | null;
    replayFromSignalSeq: number | null;
    replayToSignalSeq: number | null;
}
export interface SignalFrame extends Frame {
    type: 'signal';
    delivery: {
        id: string;
        tier: Tier;
        delayMs: number;
        masked: boolean;
        replay: boolean;
    };
    signal: Signal;
}
export interface ControlFrame extends Frame {
    type: 'control';
    action: 'pause' | 'resume' | 'renewal_notice' | 'token_revoked' | 'maintenance';
    reason: string;
}
export type StreamErrorCode = 'AUTH_FAILED' | 'TOKEN_EXPIRED' | 'CONN_LIMIT' | 'PLAN_REQUIRED' | 'IP_NOT_ALLOWED' | 'PROTOCOL_UNSUPPORTED' | 'RATE_LIMITED' | 'BAD_FRAME' | 'INTERNAL';
export interface ErrorFrame extends Frame {
    type: 'error';
    code: StreamErrorCode;
    message: string;
    supportedVersions: string[];
}
export interface HeartbeatFrame extends Frame {
    type: 'heartbeat';
    lastSignalSeq: number;
}
export interface PongFrame extends Frame {
    type: 'pong';
    pingSeq: number;
}
/** "Send a test" beside the key in your account: shows that the line works. NOT a signal, never act on it */
export interface SampleFrame extends Frame {
    type: 'sample';
    note: string;
    /** the shape of a whole "signal" frame, with a coin that does not exist */
    example: SignalFrame;
}
export type ServerFrame = ReadyFrame | SignalFrame | ControlFrame | ErrorFrame | HeartbeatFrame | PongFrame | SampleFrame;
export interface Announcement {
    /** also the page https://ticklisting.com/listings/<id>/ */
    id: string;
    venue: string;
    kind: string;
    market: string;
    tickers: string[];
    quotes: string[];
    /** ISO 8601, UTC */
    announced_at: string;
    /** the finest unit announced_at is known to */
    announced_precision: string;
    time_basis: 'exchange' | 'detected' | 'first_report';
    effective_at: string | null;
    official_url: string | null;
    official_title: string | null;
}
export interface AnnouncementPage {
    /** newest first */
    data: Announcement[];
    /** pass it as `cursor` for the next page; null on the last one */
    next_cursor: string | null;
}
export interface AnnouncementQuery {
    /** exchange ids, for example 'upbit' or ['upbit', 'binance'] */
    venue?: string | readonly string[];
    /** for example 'listing' or ['listing', 'delisting'] */
    kind?: string | readonly string[];
    /** inclusive: a UTC date or an ISO 8601 time */
    from?: string | Date;
    /** exclusive */
    to?: string | Date;
    /** 1 to 200 */
    limit?: number;
    cursor?: string;
}
export interface Venue {
    id: string;
    name: string;
    /** one of the exchanges the live signals come from */
    watched: boolean;
    announcements: number;
    first_at: string | null;
    latest_at: string | null;
}
export interface VenueSummary {
    venue: Venue;
    by_kind: Partial<Record<string, number>>;
    by_year: {
        year: number;
        announcements: number;
    }[];
    latest: Announcement[];
}
export {};
