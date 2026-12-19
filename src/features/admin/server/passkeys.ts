import '../../../lib/assert-server';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { adminKeys } from '../../../lib/redis/keys';
import { sessionDigest } from '../../auth/server/session-store';
import { kv } from './two-step';
import {
  COSE_ALGORITHMS,
  WebAuthnError,
  base64urlEncode,
  verifyAssertion,
  verifyRegistration,
  type CoseAlgorithm,
  type Expected,
} from './webauthn';

/**
 * Staff passkeys (#138): a fingerprint, face or security key that opens the same 15-minute step-up window as an
 * authenticator code. Rules:
 *
 * - A passkey can only be added while two-step verification is on and the session has a live step-up, so the
 *   authenticator code always stays as the fallback and nobody can add a key with only a stolen session.
 * - Turning two-step verification off removes every passkey (`removeTwoStep`).
 * - Each session holds at most one open challenge (five minutes). A challenge is spent the first time it is checked,
 *   right or wrong, so an assertion can never be replayed and a failed try needs a fresh prompt.
 * - Passkeys are bound to the dashboard's host name (the WebAuthn relying party id). Moving the dashboard to another
 *   domain makes them unusable there; staff then confirm with their code and add new ones.
 *
 * The record is one JSON value per member under `adminKeys.passkeys` (no expiry). Changes take a short per-member lock
 * so two tabs cannot overwrite each other's edit.
 */
export const MAX_PASSKEYS = 10;
const CHALLENGE_SECONDS = 5 * 60;
const LOCK_SECONDS = 5;
const NAME_MAX = 40;

type StoredPasskey = {
  /** base64url credential id (the browser's `rawId`). */
  id: string;
  publicKey: string;
  alg: CoseAlgorithm;
  signCount: number;
  name: string;
  createdAt: number;
  lastUsedAt: number | null;
};
type StoredPasskeys = { v: 1; keys: StoredPasskey[] };

/** What the member sees on their Sessions page. Keys and counters never leave the server. */
export type PasskeySummary = { id: string; name: string; createdAt: number; lastUsedAt: number | null };

export type PasskeyPurpose = 'register' | 'verify';
type StoredChallenge = { challenge: string; purpose: PasskeyPurpose; origin: string; userId: string };

const ID_PATTERN = /^[A-Za-z0-9_-]{16,1366}$/;

function validKey(value: unknown): value is StoredPasskey {
  const key = value as Partial<StoredPasskey> | null;
  return Boolean(
    key &&
    typeof key.id === 'string' &&
    ID_PATTERN.test(key.id) &&
    typeof key.publicKey === 'string' &&
    key.publicKey.length < 2048 &&
    COSE_ALGORITHMS.includes(key.alg as CoseAlgorithm) &&
    Number.isSafeInteger(key.signCount) &&
    typeof key.name === 'string' &&
    key.name.length <= NAME_MAX &&
    typeof key.createdAt === 'number' &&
    (key.lastUsedAt === null || typeof key.lastUsedAt === 'number'),
  );
}

async function readStored(userId: string): Promise<StoredPasskey[]> {
  const value = (await kv().get(adminKeys.passkeys(userId))) as Partial<StoredPasskeys> | null;
  if (!value || value.v !== 1 || !Array.isArray(value.keys)) return [];
  // A damaged entry is dropped rather than trusted; the rest of the member's passkeys keep working.
  return value.keys.filter(validKey).slice(0, MAX_PASSKEYS);
}

async function writeStored(userId: string, keys: StoredPasskey[]): Promise<void> {
  if (keys.length === 0) await kv().del(adminKeys.passkeys(userId));
  else await kv().set(adminKeys.passkeys(userId), { v: 1, keys } satisfies StoredPasskeys);
}

/** Runs one read-modify-write of a member's passkeys under a short lock; a busy lock answers `busy`. */
async function withLock<T>(userId: string, work: () => Promise<T>): Promise<T | 'busy'> {
  const token = randomUUID();
  const lock = adminKeys.passkeysLock(userId);
  if (!(await kv().set(lock, token, { nx: true, ex: LOCK_SECONDS }))) return 'busy';
  try {
    return await work();
  } finally {
    // Only release our own lock: if the work outlived the lock, another request may hold it now.
    if ((await kv().get(lock)) === token) await kv().del(lock);
  }
}

const summary = (key: StoredPasskey): PasskeySummary => ({
  id: key.id,
  name: key.name,
  createdAt: key.createdAt,
  lastUsedAt: key.lastUsedAt,
});

export async function listPasskeys(userId: string): Promise<PasskeySummary[]> {
  return (await readStored(userId)).map(summary);
}

/** Cleans a member-chosen label: printable text only, trimmed, at most 40 characters. */
export function passkeyName(input: string | undefined, fallbackNumber: number): string {
  const clean = (input ?? '')
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NAME_MAX);
  return clean || `Passkey ${fallbackNumber}`;
}

/**
 * The relying party for a request: the page's own origin (already checked by `assertSameOrigin`) and its host name.
 * In production that is `APP_URL`; in development it is whatever address the developer browses.
 */
export function relyingParty(origin: string): { origin: string; rpId: string } {
  const url = new URL(origin);
  return { origin: url.origin, rpId: url.hostname };
}

/** WebAuthn user handle: an opaque hash, so the authenticator never stores the Discord id. */
function userHandle(userId: string): string {
  return base64urlEncode(createHash('sha256').update(`arrakis-passkey\0${userId}`).digest().subarray(0, 32));
}

async function newChallenge(sessionId: string, userId: string, purpose: PasskeyPurpose, origin: string) {
  const challenge = base64urlEncode(randomBytes(32));
  const record: StoredChallenge = { challenge, purpose, origin, userId };
  await kv().set(adminKeys.passkeyChallenge(sessionDigest(sessionId)), record, { ex: CHALLENGE_SECONDS });
  return challenge;
}

/**
 * Takes the session's open challenge for `purpose`, at most once. Spending is a SET NX marker on the challenge
 * itself, so two concurrent requests with the same challenge cannot both pass.
 */
async function takeChallenge(
  sessionId: string,
  userId: string,
  purpose: PasskeyPurpose,
): Promise<StoredChallenge | null> {
  const key = adminKeys.passkeyChallenge(sessionDigest(sessionId));
  const stored = (await kv().get(key)) as Partial<StoredChallenge> | null;
  await kv().del(key);
  if (
    !stored ||
    typeof stored.challenge !== 'string' ||
    stored.purpose !== purpose ||
    stored.userId !== userId ||
    typeof stored.origin !== 'string'
  )
    return null;
  const fresh = await kv().set(adminKeys.usedCode(userId, `p${stored.challenge}`), 1, {
    nx: true,
    ex: CHALLENGE_SECONDS,
  });
  return fresh ? (stored as StoredChallenge) : null;
}

/** Options for `navigator.credentials.create()`, as JSON with base64url byte fields (the client converts them). */
export async function registrationOptions(input: {
  sessionId: string;
  userId: string;
  displayName: string;
  origin: string;
  siteName: string;
}) {
  const { origin, rpId } = relyingParty(input.origin);
  const keys = await readStored(input.userId);
  const challenge = await newChallenge(input.sessionId, input.userId, 'register', origin);
  return {
    challenge,
    rp: { id: rpId, name: input.siteName },
    user: { id: userHandle(input.userId), name: input.displayName, displayName: input.displayName },
    pubKeyCredParams: COSE_ALGORITHMS.map((alg) => ({ type: 'public-key' as const, alg })),
    timeout: CHALLENGE_SECONDS * 1000,
    attestation: 'none' as const,
    authenticatorSelection: { residentKey: 'preferred' as const, userVerification: 'preferred' as const },
    excludeCredentials: keys.map((key) => ({ type: 'public-key' as const, id: key.id })),
  };
}

/** Options for `navigator.credentials.get()`; null when the member has no passkey. */
export async function verificationOptions(input: { sessionId: string; userId: string; origin: string }) {
  const { origin, rpId } = relyingParty(input.origin);
  const keys = await readStored(input.userId);
  if (keys.length === 0) return null;
  const challenge = await newChallenge(input.sessionId, input.userId, 'verify', origin);
  return {
    challenge,
    rpId,
    timeout: CHALLENGE_SECONDS * 1000,
    userVerification: 'preferred' as const,
    allowCredentials: keys.map((key) => ({ type: 'public-key' as const, id: key.id })),
  };
}

export type PasskeyResult<T> = { ok: true; value: T } | { ok: false; reason: string };

const expectedFor = (challenge: StoredChallenge): Expected => ({
  challenge: challenge.challenge,
  ...relyingParty(challenge.origin),
});

/** Checks a new credential against the session's open challenge and stores it. */
export async function registerPasskey(input: {
  sessionId: string;
  userId: string;
  name?: string;
  credential: { id: string; clientDataJSON: string; attestationObject: string };
  now?: number;
}): Promise<PasskeyResult<PasskeySummary>> {
  const challenge = await takeChallenge(input.sessionId, input.userId, 'register');
  if (!challenge) return { ok: false, reason: 'challenge' };
  let registered;
  try {
    registered = verifyRegistration(input.credential, expectedFor(challenge));
  } catch (error) {
    return { ok: false, reason: error instanceof WebAuthnError ? error.reason : 'invalid' };
  }
  // The id the browser reports must be the one inside the signed authenticator data.
  if (registered.id !== input.credential.id) return { ok: false, reason: 'credential-id-mismatch' };
  const result = await withLock(input.userId, async (): Promise<PasskeyResult<PasskeySummary>> => {
    const keys = await readStored(input.userId);
    if (keys.length >= MAX_PASSKEYS) return { ok: false, reason: 'limit' };
    if (keys.some((key) => key.id === registered.id)) return { ok: false, reason: 'duplicate' };
    const stored: StoredPasskey = {
      ...registered,
      name: passkeyName(input.name, keys.length + 1),
      createdAt: input.now ?? Date.now(),
      lastUsedAt: null,
    };
    await writeStored(input.userId, [...keys, stored]);
    return { ok: true, value: summary(stored) };
  });
  return result === 'busy' ? { ok: false, reason: 'busy' } : result;
}

/** Checks an assertion from one of the member's passkeys; on success the caller grants the step-up. */
export async function verifyPasskey(input: {
  sessionId: string;
  userId: string;
  credential: { id: string; clientDataJSON: string; authenticatorData: string; signature: string };
  now?: number;
}): Promise<PasskeyResult<PasskeySummary>> {
  const challenge = await takeChallenge(input.sessionId, input.userId, 'verify');
  if (!challenge) return { ok: false, reason: 'challenge' };
  const result = await withLock(input.userId, async (): Promise<PasskeyResult<PasskeySummary>> => {
    const keys = await readStored(input.userId);
    const key = keys.find((entry) => entry.id === input.credential.id);
    if (!key) return { ok: false, reason: 'unknown-credential' };
    let checked;
    try {
      checked = verifyAssertion(input.credential, key, expectedFor(challenge));
    } catch (error) {
      return { ok: false, reason: error instanceof WebAuthnError ? error.reason : 'invalid' };
    }
    const updated = { ...key, signCount: checked.signCount, lastUsedAt: input.now ?? Date.now() };
    await writeStored(
      input.userId,
      keys.map((entry) => (entry.id === key.id ? updated : entry)),
    );
    return { ok: true, value: summary(updated) };
  });
  return result === 'busy' ? { ok: false, reason: 'busy' } : result;
}

export async function removePasskey(userId: string, id: string): Promise<PasskeyResult<null>> {
  const result = await withLock(userId, async (): Promise<PasskeyResult<null>> => {
    const keys = await readStored(userId);
    if (!keys.some((key) => key.id === id)) return { ok: false, reason: 'unknown-credential' };
    await writeStored(
      userId,
      keys.filter((key) => key.id !== id),
    );
    return { ok: true, value: null };
  });
  return result === 'busy' ? { ok: false, reason: 'busy' } : result;
}
