import '../../../lib/assert-server';
import { createECDH, createPrivateKey, createCipheriv, hkdfSync, randomBytes, sign, type ECDH } from 'node:crypto';

/**
 * Web Push without a third-party library (#28): RFC 8291 message encryption (aes128gcm, RFC 8188) and RFC 8292
 * VAPID application server identification (ES256 JWT). The push service only ever sees ciphertext.
 */
export const b64url = (bytes: Uint8Array) => Buffer.from(bytes).toString('base64url');
export const fromB64url = (text: string) => Buffer.from(text, 'base64url');

const RECORD_SIZE = 4096;

function hkdf(ikm: Uint8Array, salt: Uint8Array, info: Uint8Array, length: number): Buffer {
  return Buffer.from(hkdfSync('sha256', ikm, salt, info, length));
}

/**
 * Encrypts one push message for a subscription. `keys.p256dh` is the browser's uncompressed P-256 public key and
 * `keys.auth` its 16-byte secret. `fixed` exists for the RFC 8291 test vector only.
 */
export function encryptPushPayload(
  plaintext: Uint8Array,
  keys: { p256dh: string; auth: string },
  fixed?: { serverPrivateKey: Buffer; salt: Buffer },
): Buffer {
  const uaPublic = fromB64url(keys.p256dh);
  const authSecret = fromB64url(keys.auth);
  if (uaPublic.length !== 65 || uaPublic[0] !== 4) throw new Error('Invalid subscription key.');
  if (authSecret.length !== 16) throw new Error('Invalid subscription secret.');
  if (plaintext.length > RECORD_SIZE - 17 - 86) throw new Error('Push message is too large.');
  const ecdh: ECDH = createECDH('prime256v1');
  if (fixed) ecdh.setPrivateKey(fixed.serverPrivateKey);
  else ecdh.generateKeys();
  const asPublic = ecdh.getPublicKey();
  const shared = ecdh.computeSecret(uaPublic);
  const salt = fixed?.salt ?? randomBytes(16);
  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\0'), uaPublic, asPublic]);
  const ikm = hkdf(shared, authSecret, keyInfo, 32);
  const cek = hkdf(ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16);
  const nonce = hkdf(ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12);
  const cipher = createCipheriv('aes-128-gcm', cek, nonce);
  // A single record: the plaintext followed by the 0x02 last-record delimiter and no padding.
  const body = Buffer.concat([cipher.update(Buffer.concat([plaintext, Buffer.from([2])])), cipher.final()]);
  const header = Buffer.alloc(21);
  salt.copy(header, 0);
  header.writeUInt32BE(RECORD_SIZE, 16);
  header[20] = asPublic.length;
  return Buffer.concat([header, asPublic, body, cipher.getAuthTag()]);
}

export type VapidKeys = { publicKey: string; privateKey: string; subject: string };

/** Checks a configured key pair: a 65-byte uncompressed public key and the 32-byte private key that produces it. */
export function validVapidKeys(publicKey: string, privateKey: string): boolean {
  try {
    const ecdh = createECDH('prime256v1');
    ecdh.setPrivateKey(fromB64url(privateKey));
    return ecdh.getPublicKey().equals(fromB64url(publicKey));
  } catch {
    return false;
  }
}

export function generateVapidKeys(): { publicKey: string; privateKey: string } {
  const ecdh = createECDH('prime256v1');
  ecdh.generateKeys();
  return { publicKey: b64url(ecdh.getPublicKey()), privateKey: b64url(ecdh.getPrivateKey()) };
}

/** `Authorization: vapid t=<jwt>, k=<public key>` for one push service origin, valid for 12 hours. */
export function vapidAuthorization(endpoint: string, keys: VapidKeys, now = Date.now()): string {
  const publicKey = fromB64url(keys.publicKey);
  const key = createPrivateKey({
    format: 'jwk',
    key: {
      kty: 'EC',
      crv: 'P-256',
      d: keys.privateKey,
      x: b64url(publicKey.subarray(1, 33)),
      y: b64url(publicKey.subarray(33, 65)),
    },
  });
  const header = b64url(Buffer.from(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64url(
    Buffer.from(
      JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: keys.subject }),
    ),
  );
  const signature = sign('sha256', Buffer.from(`${header}.${claims}`), { key, dsaEncoding: 'ieee-p1363' });
  return `vapid t=${header}.${claims}.${b64url(signature)}, k=${keys.publicKey}`;
}

/** Push services browsers actually use. Anything else is refused so a subscription cannot aim requests elsewhere. */
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^(?:[a-z0-9-]+\.)*push\.apple\.com$/,
  /^(?:[a-z0-9-]+\.)*notify\.windows\.com$/,
];

export function allowedPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    return (
      url.protocol === 'https:' &&
      !url.port &&
      !url.username &&
      !url.password &&
      endpoint.length <= 1024 &&
      PUSH_HOSTS.some((pattern) => pattern.test(url.hostname))
    );
  } catch {
    return false;
  }
}

export type PushSubscriptionRecord = { endpoint: string; p256dh: string; auth: string };
export type PushResult = 'sent' | 'gone' | 'failed';

/** Sends one encrypted message. 404 and 410 mean the browser dropped the subscription. */
export async function sendPush(
  subscription: PushSubscriptionRecord,
  payload: unknown,
  keys: VapidKeys,
  options: { ttlSeconds?: number; urgency?: 'normal' | 'high'; topic?: string } = {},
): Promise<PushResult> {
  if (!allowedPushEndpoint(subscription.endpoint)) return 'gone';
  const body = encryptPushPayload(Buffer.from(JSON.stringify(payload)), subscription);
  const headers: Record<string, string> = {
    Authorization: vapidAuthorization(subscription.endpoint, keys),
    'Content-Encoding': 'aes128gcm',
    'Content-Type': 'application/octet-stream',
    TTL: String(options.ttlSeconds ?? 3600),
    Urgency: options.urgency ?? 'normal',
  };
  if (options.topic) headers.Topic = options.topic.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
  try {
    const response = await fetch(subscription.endpoint, {
      method: 'POST',
      headers,
      body: new Uint8Array(body),
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
    await response.body?.cancel().catch(() => undefined);
    if (response.status === 404 || response.status === 410) return 'gone';
    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
