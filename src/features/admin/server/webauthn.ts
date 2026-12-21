import '../../../lib/assert-server';
import { createHash, createPublicKey, timingSafeEqual, verify, type KeyObject } from 'node:crypto';

/**
 * The server half of WebAuthn (passkeys, #138), limited to what the staff step-up needs. It is written against the
 * W3C Web Authentication Level 2 rules ("Registering a New Credential" §7.1 and "Verifying an Authentication
 * Assertion" §7.2) with `node:crypto` only, so the dashboard takes no new dependency:
 *
 * - Registration asks for `attestation: 'none'`. The attestation statement is therefore not checked (it proves the
 *   make of the authenticator, which the step-up does not care about). The credential is trusted because the member
 *   adding it has already passed the step-up with their authenticator code in the same session.
 * - Only the three algorithms every current platform and security key offers are accepted: ES256 (-7), EdDSA with
 *   Ed25519 (-8) and RS256 (-257). The public key is stored as SPKI DER so verification never parses CBOR again.
 * - User presence is required on every ceremony; user verification (fingerprint, face, PIN) is requested but not
 *   required, because a passkey here stands in for the authenticator code (something you have), not for the Discord
 *   sign-in. Security keys without a PIN therefore still work.
 *
 * Every function here is pure: challenges, storage and rate limits live in `passkeys.ts`.
 */

export const COSE_ALGORITHMS = [-7, -8, -257] as const;
export type CoseAlgorithm = (typeof COSE_ALGORITHMS)[number];

/** Thrown for any malformed or failing ceremony. `reason` is for the audit log only; members see one message. */
export class WebAuthnError extends Error {
  constructor(readonly reason: string) {
    super(`WebAuthn check failed: ${reason}`);
    this.name = 'WebAuthnError';
  }
}

const fail = (reason: string): never => {
  throw new WebAuthnError(reason);
};

export function base64urlEncode(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64url');
}

/** Strict base64url decoding: anything outside the alphabet is refused instead of being skipped as Node would. */
export function base64urlDecode(value: string, maxBytes = 4096): Buffer {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]*$/.test(value) || value.length > Math.ceil((maxBytes * 4) / 3))
    fail('encoding');
  return Buffer.from(value, 'base64url');
}

const sha256 = (data: Uint8Array | string) => createHash('sha256').update(data).digest();

// ---------------------------------------------------------------------------------------------------------------
// CBOR (RFC 8949), only the subset WebAuthn uses: unsigned and negative integers, byte and text strings, arrays,
// maps and the simple values false/true/null. Indefinite lengths, tags and floats are refused, and nesting is
// bounded, so a hostile attestation object cannot make the decoder loop or allocate without limit.
// ---------------------------------------------------------------------------------------------------------------
export type CborValue = number | Buffer | string | boolean | null | CborValue[] | Map<CborValue, CborValue>;

const MAX_DEPTH = 8;
const MAX_ITEMS = 64;

export function decodeCbor(bytes: Buffer, start = 0): { value: CborValue; end: number } {
  let offset = start;
  const need = (count: number) => {
    if (offset + count > bytes.length) fail('cbor-truncated');
  };
  const length = (info: number): number => {
    if (info < 24) return info;
    if (info === 24) return (need(1), bytes[offset++]!);
    if (info === 25) return (need(2), (offset += 2), bytes.readUInt16BE(offset - 2));
    if (info === 26) return (need(4), (offset += 4), bytes.readUInt32BE(offset - 4));
    if (info === 27) {
      need(8);
      const big = bytes.readBigUInt64BE(offset);
      offset += 8;
      if (big > BigInt(Number.MAX_SAFE_INTEGER)) fail('cbor-integer');
      return Number(big);
    }
    return fail('cbor-length');
  };
  const item = (depth: number): CborValue => {
    if (depth > MAX_DEPTH) fail('cbor-depth');
    need(1);
    const head = bytes[offset++]!;
    const major = head >> 5;
    const info = head & 0x1f;
    switch (major) {
      case 0:
        return length(info);
      case 1:
        return -1 - length(info);
      case 2:
      case 3: {
        const size = length(info);
        need(size);
        const slice = bytes.subarray(offset, offset + size);
        offset += size;
        return major === 2 ? Buffer.from(slice) : slice.toString('utf8');
      }
      case 4: {
        const size = length(info);
        if (size > MAX_ITEMS) fail('cbor-size');
        return Array.from({ length: size }, () => item(depth + 1));
      }
      case 5: {
        const size = length(info);
        if (size > MAX_ITEMS) fail('cbor-size');
        const map = new Map<CborValue, CborValue>();
        for (let i = 0; i < size; i++) {
          const key = item(depth + 1);
          if (typeof key !== 'number' && typeof key !== 'string') fail('cbor-key');
          if (map.has(key)) fail('cbor-duplicate-key');
          map.set(key, item(depth + 1));
        }
        return map;
      }
      case 7:
        if (info === 20) return false;
        if (info === 21) return true;
        if (info === 22) return null;
        return fail('cbor-simple');
      default:
        return fail('cbor-type');
    }
  };
  const value = item(0);
  return { value, end: offset };
}

// ---------------------------------------------------------------------------------------------------------------
// Authenticator data (§6.1): rpIdHash(32) flags(1) signCount(4) [attestedCredentialData] [extensions]
// ---------------------------------------------------------------------------------------------------------------
const FLAG_UP = 0x01;
const FLAG_UV = 0x04;
const FLAG_AT = 0x40;
const FLAG_ED = 0x80;

export type AuthenticatorData = {
  rpIdHash: Buffer;
  userPresent: boolean;
  userVerified: boolean;
  signCount: number;
  credential?: { id: Buffer; publicKey: Map<CborValue, CborValue> };
};

export function parseAuthenticatorData(data: Buffer): AuthenticatorData {
  if (data.length < 37) fail('authdata-short');
  const flags = data[32]!;
  const parsed: AuthenticatorData = {
    rpIdHash: data.subarray(0, 32),
    userPresent: (flags & FLAG_UP) !== 0,
    userVerified: (flags & FLAG_UV) !== 0,
    signCount: data.readUInt32BE(33),
  };
  let offset = 37;
  if (flags & FLAG_AT) {
    if (data.length < offset + 18) fail('authdata-short');
    offset += 16; // AAGUID: identifies the authenticator model; not used.
    const idLength = data.readUInt16BE(offset);
    offset += 2;
    if (idLength === 0 || idLength > 1023 || data.length < offset + idLength) fail('credential-id');
    const id = Buffer.from(data.subarray(offset, offset + idLength));
    offset += idLength;
    const { value, end } = decodeCbor(data, offset);
    if (!(value instanceof Map)) fail('credential-key');
    parsed.credential = { id, publicKey: value as Map<CborValue, CborValue> };
    offset = end;
  }
  if (flags & FLAG_ED) offset = decodeCbor(data, offset).end; // Extension outputs are ignored.
  if (offset !== data.length) fail('authdata-trailing');
  return parsed;
}

// ---------------------------------------------------------------------------------------------------------------
// COSE keys (RFC 9053) → Node KeyObject
// ---------------------------------------------------------------------------------------------------------------
function coseBytes(key: Map<CborValue, CborValue>, label: number, size?: number): Buffer {
  const value = key.get(label);
  if (!Buffer.isBuffer(value) || (size !== undefined && value.length !== size)) fail('cose-parameter');
  return value as Buffer;
}

/** Converts a COSE public key to a Node key, accepting only the algorithms the server asked for. */
export function coseToKey(key: Map<CborValue, CborValue>): { key: KeyObject; alg: CoseAlgorithm } {
  const kty = key.get(1);
  const alg = key.get(3);
  if (alg === -7 && kty === 2 && key.get(-1) === 1) {
    const jwk = {
      kty: 'EC',
      crv: 'P-256',
      x: coseBytes(key, -2, 32).toString('base64url'),
      y: coseBytes(key, -3, 32).toString('base64url'),
    };
    return { key: createPublicKey({ key: jwk, format: 'jwk' }), alg };
  }
  if (alg === -8 && kty === 1 && key.get(-1) === 6) {
    const jwk = { kty: 'OKP', crv: 'Ed25519', x: coseBytes(key, -2, 32).toString('base64url') };
    return { key: createPublicKey({ key: jwk, format: 'jwk' }), alg };
  }
  if (alg === -257 && kty === 3) {
    const n = coseBytes(key, -1);
    if (n.length < 256) fail('rsa-too-small'); // 2048-bit keys at least.
    const jwk = { kty: 'RSA', n: n.toString('base64url'), e: coseBytes(key, -2).toString('base64url') };
    return { key: createPublicKey({ key: jwk, format: 'jwk' }), alg };
  }
  return fail('algorithm');
}

/** Verifies a WebAuthn signature over `data` with a stored SPKI key. ES256 signatures arrive DER-encoded. */
export function verifySignature(alg: CoseAlgorithm, spki: Buffer, data: Buffer, signature: Buffer): boolean {
  try {
    const key = createPublicKey({ key: spki, format: 'der', type: 'spki' });
    return verify(alg === -8 ? null : 'sha256', data, key, signature);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Client data (§5.8.1) and the two ceremonies
// ---------------------------------------------------------------------------------------------------------------
export type Expected = { challenge: string; origin: string; rpId: string };

function checkClientData(raw: Buffer, type: 'webauthn.create' | 'webauthn.get', expected: Expected): void {
  let data: { type?: unknown; challenge?: unknown; origin?: unknown; crossOrigin?: unknown };
  try {
    data = JSON.parse(raw.toString('utf8'));
  } catch {
    return fail('client-data-json');
  }
  if (data.type !== type) fail('client-data-type');
  const challenge = typeof data.challenge === 'string' ? Buffer.from(data.challenge) : Buffer.alloc(0);
  const want = Buffer.from(expected.challenge);
  if (challenge.length !== want.length || !timingSafeEqual(challenge, want)) fail('challenge');
  if (data.origin !== expected.origin) fail('origin');
  // The dashboard is never framed by another site, so a cross-origin ceremony is refused outright.
  if (data.crossOrigin === true) fail('cross-origin');
}

function checkAuthData(auth: AuthenticatorData, rpId: string): void {
  if (!timingSafeEqual(auth.rpIdHash, sha256(rpId))) fail('rp-id');
  if (!auth.userPresent) fail('user-presence');
}

export type RegisteredCredential = {
  /** base64url credential id, as the browser reports it in `allowCredentials` and assertions. */
  id: string;
  /** base64url SPKI DER public key. */
  publicKey: string;
  alg: CoseAlgorithm;
  signCount: number;
};

/** Registration (§7.1, without attestation): returns the credential to store, or throws {@link WebAuthnError}. */
export function verifyRegistration(
  input: { clientDataJSON: string; attestationObject: string },
  expected: Expected,
): RegisteredCredential {
  checkClientData(base64urlDecode(input.clientDataJSON), 'webauthn.create', expected);
  const { value, end } = decodeCbor(base64urlDecode(input.attestationObject, 8192));
  if (!(value instanceof Map) || end === 0) fail('attestation-object');
  const authData = (value as Map<CborValue, CborValue>).get('authData');
  if (!Buffer.isBuffer(authData)) fail('attestation-object');
  const auth = parseAuthenticatorData(authData as Buffer);
  checkAuthData(auth, expected.rpId);
  if (!auth.credential) fail('no-credential');
  const { key, alg } = coseToKey(auth.credential!.publicKey);
  return {
    id: base64urlEncode(auth.credential!.id),
    publicKey: base64urlEncode(key.export({ format: 'der', type: 'spki' })),
    alg,
    signCount: auth.signCount,
  };
}

/**
 * Authentication (§7.2): checks the assertion against a stored credential and returns the new signature counter.
 * A counter that does not move forward (when either side is non-zero) means the key was probably cloned, so it is
 * refused; authenticators that never count (always 0, like most synced passkeys) are accepted.
 */
export function verifyAssertion(
  input: { clientDataJSON: string; authenticatorData: string; signature: string },
  credential: Pick<RegisteredCredential, 'publicKey' | 'alg' | 'signCount'>,
  expected: Expected,
): { signCount: number; userVerified: boolean } {
  const clientData = base64urlDecode(input.clientDataJSON);
  checkClientData(clientData, 'webauthn.get', expected);
  const authBytes = base64urlDecode(input.authenticatorData);
  const auth = parseAuthenticatorData(authBytes);
  checkAuthData(auth, expected.rpId);
  const signed = Buffer.concat([authBytes, sha256(clientData)]);
  if (!verifySignature(credential.alg, base64urlDecode(credential.publicKey), signed, base64urlDecode(input.signature)))
    fail('signature');
  if ((auth.signCount !== 0 || credential.signCount !== 0) && auth.signCount <= credential.signCount)
    fail('sign-count');
  return { signCount: auth.signCount, userVerified: auth.userVerified };
}
