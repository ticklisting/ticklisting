import type { Signal } from './types.js';
/**
 * Is this signal ours, letter for letter? `publicKey` = gatewayKeys[].publicKey from https://gw.ticklisting.com/v1/keys, taken ONCE and kept in
 * your settings: a key asked for at run time proves nothing. A signal whose coin is hidden carries no proof and is never true.
 */
export declare function verifySignal(signal: Signal, publicKey: string): Promise<boolean>;
