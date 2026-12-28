import type { Signal } from './types.js';

/** the text that is signed: keys in order, no spaces */
function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (v !== null && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).filter((k) => o[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`).join(',')}}`;
  }
  return JSON.stringify(v);
}

const bytes = (s: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(s);
const fromBase64url = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

/**
 * Is this signal ours, letter for letter? `publicKey` = gatewayKeys[].publicKey from https://gw.ticklisting.com/v1/keys, taken ONCE and kept in
 * your settings: a key asked for at run time proves nothing. A signal whose coin is hidden carries no proof and is never true.
 */
export async function verifySignal(signal: Signal, publicKey: string): Promise<boolean> {
  try {
    if (!signal.proof) return false;
    const { hash, prevHash, detector, gateway } = signal.proof;
    const digest = await crypto.subtle.digest('SHA-256', bytes(canonical({ ...signal, proof: { prevHash, detector } })));
    if (hash !== `sha256:${Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')}`) return false;
    const key = await crypto.subtle.importKey('raw', fromBase64url(publicKey), { name: 'Ed25519' }, false, ['verify']);
    return await crypto.subtle.verify({ name: 'Ed25519' }, key, fromBase64url(gateway.sig), bytes(`tl-gateway/v0.2\n${signal.signalSeq}\n${hash}`));
  } catch {
    // not a key, not a signature, not a signal: not ours
    return false;
  }
}
