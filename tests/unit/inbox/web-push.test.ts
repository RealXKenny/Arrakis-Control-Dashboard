import { createDecipheriv, createECDH, createPublicKey, hkdfSync, verify } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/assert-server', () => ({}));

import {
  allowedPushEndpoint,
  b64url,
  encryptPushPayload,
  fromB64url,
  generateVapidKeys,
  validVapidKeys,
  vapidAuthorization,
} from '../../../src/features/inbox/server/web-push';

describe('web push encryption (RFC 8291)', () => {
  it('matches the RFC 8291 appendix A test vector', () => {
    const out = encryptPushPayload(
      Buffer.from('When I grow up, I want to be a watermelon'),
      {
        p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
        auth: 'BTBZMqHH6r4Tts7J_aSIgg',
      },
      {
        serverPrivateKey: fromB64url('yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw'),
        salt: fromB64url('DGv6ra1nlYgDCS1FRnbzlw'),
      },
    );
    expect(b64url(out)).toBe(
      'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
    );
  });

  it('round-trips with a fresh key and salt', () => {
    const browser = createECDH('prime256v1');
    browser.generateKeys();
    const auth = Buffer.alloc(16, 7);
    const out = encryptPushPayload(Buffer.from('{"hello":1}'), {
      p256dh: b64url(browser.getPublicKey()),
      auth: b64url(auth),
    });
    const salt = out.subarray(0, 16);
    const asPublic = out.subarray(21, 86);
    const shared = browser.computeSecret(asPublic);
    const info = Buffer.concat([Buffer.from('WebPush: info\0'), browser.getPublicKey(), asPublic]);
    const ikm = Buffer.from(hkdfSync('sha256', shared, auth, info, 32));
    const cek = Buffer.from(hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
    const nonce = Buffer.from(hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
    const decipher = createDecipheriv('aes-128-gcm', cek, nonce);
    decipher.setAuthTag(out.subarray(out.length - 16));
    const plain = Buffer.concat([decipher.update(out.subarray(86, out.length - 16)), decipher.final()]);
    expect(plain.toString()).toBe('{"hello":1}\u0002');
  });

  it('refuses malformed subscription keys', () => {
    expect(() => encryptPushPayload(Buffer.from('x'), { p256dh: 'AAAA', auth: 'BTBZMqHH6r4Tts7J_aSIgg' })).toThrow();
  });
});

describe('VAPID', () => {
  it('signs a JWT for the push service origin with the configured key', () => {
    const keys = { ...generateVapidKeys(), subject: 'mailto:ops@example.invalid' };
    expect(validVapidKeys(keys.publicKey, keys.privateKey)).toBe(true);
    expect(validVapidKeys(generateVapidKeys().publicKey, keys.privateKey)).toBe(false);
    const header = vapidAuthorization('https://fcm.googleapis.com/fcm/send/abc', keys, 1_000_000_000_000);
    const match = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(header);
    expect(match).not.toBeNull();
    const claims = JSON.parse(fromB64url(match![2]).toString());
    expect(claims).toEqual({ aud: 'https://fcm.googleapis.com', exp: 1_000_000_000 + 43_200, sub: keys.subject });
    const raw = fromB64url(keys.publicKey);
    const publicKey = createPublicKey({
      format: 'jwk',
      key: { kty: 'EC', crv: 'P-256', x: b64url(raw.subarray(1, 33)), y: b64url(raw.subarray(33)) },
    });
    expect(
      verify(
        'sha256',
        Buffer.from(`${match![1]}.${match![2]}`),
        { key: publicKey, dsaEncoding: 'ieee-p1363' },
        fromB64url(match![3]),
      ),
    ).toBe(true);
    expect(match![4]).toBe(keys.publicKey);
  });
});

describe('push endpoint allowlist', () => {
  it.each([
    ['https://fcm.googleapis.com/fcm/send/abc', true],
    ['https://updates.push.services.mozilla.com/wpush/v2/abc', true],
    ['https://web.push.apple.com/abc', true],
    ['https://wns2-par02p.notify.windows.com/w/?token=abc', true],
    ['http://fcm.googleapis.com/fcm/send/abc', false],
    ['https://fcm.googleapis.com:8443/x', false],
    ['https://evil.example/fcm.googleapis.com', false],
    ['https://push.apple.com.evil.example/x', false],
    ['https://127.0.0.1/x', false],
    ['not a url', false],
  ])('%s -> %s', (endpoint, allowed) => {
    expect(allowedPushEndpoint(endpoint)).toBe(allowed);
  });
});
