import { beforeEach, describe, expect, it, vi } from 'vitest';
import { generateKeyPairSync } from 'node:crypto';

vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ ADMIN_REQUIRE_TWO_STEP: false, LOG_LEVEL: 'INFO' }),
  requireServerEnv: () => ({ AUTH_SECRET: 'x'.repeat(40) }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));

import { SoftAuthenticator, encodeCbor } from '../../helpers/soft-authenticator';
import {
  MAX_PASSKEYS,
  listPasskeys,
  passkeyName,
  registerPasskey,
  registrationOptions,
  removePasskey,
  verificationOptions,
  verifyPasskey,
} from '../../../src/features/admin/server/passkeys';
import { removeTwoStep } from '../../../src/features/admin/server/two-step';
import {
  WebAuthnError,
  decodeCbor,
  parseAuthenticatorData,
  verifyAssertion,
  verifyRegistration,
} from '../../../src/features/admin/server/webauthn';

const ORIGIN = 'https://dash.example.org';
const RP = 'dash.example.org';
const user = '456789012345678901';
let session = 0;
const nextSession = () => `session-${++session}`;

async function enrol(sessionId: string, authenticator: SoftAuthenticator, name?: string) {
  const options = await registrationOptions({
    sessionId,
    userId: user,
    displayName: 'navigator',
    origin: ORIGIN,
    siteName: 'Arrakis Control',
  });
  return registerPasskey({ sessionId, userId: user, name, credential: authenticator.create(options, ORIGIN) });
}

async function prove(sessionId: string, authenticator: SoftAuthenticator, origin = ORIGIN) {
  const options = await verificationOptions({ sessionId, userId: user, origin: ORIGIN });
  return verifyPasskey({ sessionId, userId: user, credential: authenticator.get(options!, origin) });
}

const reason = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    return error instanceof WebAuthnError ? error.reason : 'other';
  }
  return 'passed';
};

describe('WebAuthn verification (#138)', () => {
  const expected = { challenge: 'Y2hhbGxlbmdlLWNoYWxsZW5nZQ', origin: ORIGIN, rpId: RP };
  const createOptions = { challenge: expected.challenge, rp: { id: RP } };
  const getOptions = { challenge: expected.challenge, rpId: RP };

  it.each([-7, -8, -257] as const)('registers and verifies algorithm %i', (alg) => {
    const authenticator = new SoftAuthenticator(alg);
    const stored = verifyRegistration(authenticator.create(createOptions, ORIGIN), expected);
    expect(stored).toMatchObject({ id: authenticator.id, alg, signCount: 0 });
    expect(verifyAssertion(authenticator.get(getOptions, ORIGIN), stored, expected)).toEqual({
      signCount: 0,
      userVerified: true,
    });
  });

  it('refuses the wrong challenge, origin, ceremony type, relying party and missing user presence', () => {
    const authenticator = new SoftAuthenticator();
    const stored = verifyRegistration(authenticator.create(createOptions, ORIGIN), expected);
    expect(
      reason(() => verifyRegistration(authenticator.create(createOptions, 'https://evil.example'), expected)),
    ).toBe('origin');
    expect(
      reason(() =>
        verifyRegistration(authenticator.create({ ...createOptions, challenge: 'other' }, ORIGIN), expected),
      ),
    ).toBe('challenge');
    expect(
      reason(() => verifyRegistration(authenticator.create(createOptions, ORIGIN, { type: 'webauthn.get' }), expected)),
    ).toBe('client-data-type');
    expect(
      reason(() => verifyRegistration(authenticator.create(createOptions, ORIGIN, { rpId: 'evil.example' }), expected)),
    ).toBe('rp-id');
    expect(
      reason(() => verifyRegistration(authenticator.create(createOptions, ORIGIN, { flags: 0x44 }), expected)),
    ).toBe('user-presence');
    expect(
      reason(() => verifyAssertion(authenticator.get(getOptions, ORIGIN, { flags: 0x04 }), stored, expected)),
    ).toBe('user-presence');
    expect(
      reason(() =>
        verifyAssertion(authenticator.get(getOptions, ORIGIN, { type: 'webauthn.create' }), stored, expected),
      ),
    ).toBe('client-data-type');
  });

  it('refuses a signature from another key and a counter that went backwards', () => {
    const authenticator = new SoftAuthenticator(-7, true);
    const stored = verifyRegistration(authenticator.create(createOptions, ORIGIN), expected);
    const stranger = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey;
    expect(
      reason(() => verifyAssertion(authenticator.get(getOptions, ORIGIN, { key: stranger }), stored, expected)),
    ).toBe('signature');
    const first = verifyAssertion(authenticator.get(getOptions, ORIGIN), stored, expected);
    expect(first.signCount).toBe(3);
    // A clone replaying an older counter value is refused.
    authenticator.counter = 1;
    expect(
      reason(() => verifyAssertion(authenticator.get(getOptions, ORIGIN), { ...stored, signCount: 3 }, expected)),
    ).toBe('sign-count');
  });

  it('decodes only bounded, well-formed CBOR and authenticator data', () => {
    expect(decodeCbor(encodeCbor(new Map([['a', [1, -2, Buffer.from([7])]]]))).value).toEqual(
      new Map([['a', [1, -2, Buffer.from([7])]]]),
    );
    expect(() => decodeCbor(Buffer.from([0x9f]))).toThrow(WebAuthnError); // indefinite array
    expect(() => decodeCbor(Buffer.from([0x5a, 0xff, 0xff, 0xff, 0xff]))).toThrow(WebAuthnError); // truncated bytes
    expect(() => decodeCbor(Buffer.from([0xa2, 0x01, 0x01, 0x01, 0x02]))).toThrow(WebAuthnError); // duplicate key
    let deep = Buffer.from([0x80]);
    for (let i = 0; i < 12; i++) deep = Buffer.concat([Buffer.from([0x81]), deep]);
    expect(() => decodeCbor(deep)).toThrow(WebAuthnError);
    expect(() => parseAuthenticatorData(Buffer.alloc(20))).toThrow(WebAuthnError);
    expect(() => parseAuthenticatorData(Buffer.concat([Buffer.alloc(37), Buffer.from([0])]))).toThrow(WebAuthnError);
  });

  it('refuses an RSA key under 2048 bits and an algorithm it did not offer', () => {
    const small = new Map<number, unknown>([
      [1, 3],
      [3, -257],
      [-1, Buffer.alloc(128, 1)],
      [-2, Buffer.from([1, 0, 1])],
    ]);
    const authenticator = new SoftAuthenticator();
    const valid = authenticator.create(createOptions, ORIGIN);
    const att = decodeCbor(Buffer.from(valid.attestationObject, 'base64url')).value as Map<string, Buffer>;
    const authData = att.get('authData')!;
    const keyStart = 37 + 16 + 2 + 32;
    for (const [cose, why] of [
      [small, 'rsa-too-small'],
      [
        new Map<number, unknown>([
          [1, 2],
          [3, -35],
          [-1, 2],
          [-2, Buffer.alloc(48)],
          [-3, Buffer.alloc(48)],
        ]),
        'algorithm',
      ],
    ] as const) {
      const swapped = Buffer.concat([authData.subarray(0, keyStart), encodeCbor(cose as never)]);
      const object = encodeCbor(
        new Map<never, never>([
          ['fmt', 'none'],
          ['attStmt', new Map()],
          ['authData', swapped],
        ] as never),
      );
      expect(
        reason(() => verifyRegistration({ ...valid, attestationObject: object.toString('base64url') }, expected)),
      ).toBe(why);
    }
  });
});

describe('staff passkeys (#138)', () => {
  beforeEach(async () => {
    await removeTwoStep(user);
  });

  it('adds, lists, verifies and removes a passkey, never exposing the key', async () => {
    const sessionId = nextSession();
    const authenticator = new SoftAuthenticator();
    const added = await enrol(sessionId, authenticator, '  Phone\u0000 Face ID  ');
    expect(added).toMatchObject({ ok: true, value: { id: authenticator.id, name: 'Phone Face ID', lastUsedAt: null } });
    const listed = await listPasskeys(user);
    expect(listed).toHaveLength(1);
    expect(Object.keys(listed[0]!).sort()).toEqual(['createdAt', 'id', 'lastUsedAt', 'name']);

    const verified = await prove(sessionId, authenticator);
    expect(verified.ok).toBe(true);
    expect((await listPasskeys(user))[0]!.lastUsedAt).toEqual(expect.any(Number));

    expect(await removePasskey(user, authenticator.id)).toEqual({ ok: true, value: null });
    expect(await listPasskeys(user)).toEqual([]);
    expect(await verificationOptions({ sessionId, userId: user, origin: ORIGIN })).toBeNull();
  });

  it('spends each challenge once, even when the answer was wrong', async () => {
    const sessionId = nextSession();
    const authenticator = new SoftAuthenticator();
    await enrol(sessionId, authenticator);
    const options = await verificationOptions({ sessionId, userId: user, origin: ORIGIN });
    const answer = authenticator.get(options!, ORIGIN);
    expect((await verifyPasskey({ sessionId, userId: user, credential: answer })).ok).toBe(true);
    expect(await verifyPasskey({ sessionId, userId: user, credential: answer })).toEqual({
      ok: false,
      reason: 'challenge',
    });

    const again = await verificationOptions({ sessionId, userId: user, origin: ORIGIN });
    const wrong = authenticator.get(again!, 'https://evil.example');
    expect(await verifyPasskey({ sessionId, userId: user, credential: wrong })).toEqual({
      ok: false,
      reason: 'origin',
    });
    // The failed answer used up the challenge, so the right answer to the same prompt no longer works.
    expect(await verifyPasskey({ sessionId, userId: user, credential: authenticator.get(again!, ORIGIN) })).toEqual({
      ok: false,
      reason: 'challenge',
    });
  });

  it('keeps challenges per session and per purpose', async () => {
    const a = nextSession();
    const b = nextSession();
    const authenticator = new SoftAuthenticator();
    await enrol(a, authenticator);
    const options = await verificationOptions({ sessionId: a, userId: user, origin: ORIGIN });
    expect(
      await verifyPasskey({ sessionId: b, userId: user, credential: authenticator.get(options!, ORIGIN) }),
    ).toEqual({ ok: false, reason: 'challenge' });
    // A registration challenge cannot be answered as a sign-in check.
    const register = await registrationOptions({
      sessionId: a,
      userId: user,
      displayName: 'n',
      origin: ORIGIN,
      siteName: 'A',
    });
    expect(
      await verifyPasskey({
        sessionId: a,
        userId: user,
        credential: authenticator.get({ challenge: register.challenge, rpId: RP }, ORIGIN),
      }),
    ).toEqual({ ok: false, reason: 'challenge' });
  });

  it('refuses another member’s passkey, duplicates, a mismatched id and more than ten keys', async () => {
    const sessionId = nextSession();
    const mine = new SoftAuthenticator(-8);
    await enrol(sessionId, mine);
    expect(await enrol(sessionId, mine)).toEqual({ ok: false, reason: 'duplicate' });
    expect(await prove(sessionId, new SoftAuthenticator())).toEqual({ ok: false, reason: 'unknown-credential' });

    const options = await registrationOptions({
      sessionId,
      userId: user,
      displayName: 'n',
      origin: ORIGIN,
      siteName: 'A',
    });
    expect(options.excludeCredentials).toEqual([{ type: 'public-key', id: mine.id }]);
    const other = new SoftAuthenticator();
    const answer = { ...other.create(options, ORIGIN), id: mine.id };
    expect(await registerPasskey({ sessionId, userId: user, credential: answer })).toEqual({
      ok: false,
      reason: 'credential-id-mismatch',
    });

    for (let i = 1; i < MAX_PASSKEYS; i++) expect((await enrol(sessionId, new SoftAuthenticator())).ok).toBe(true);
    expect(await listPasskeys(user)).toHaveLength(MAX_PASSKEYS);
    expect(await enrol(sessionId, new SoftAuthenticator())).toEqual({ ok: false, reason: 'limit' });
  });

  it('goes away with two-step verification and names unnamed keys', async () => {
    const sessionId = nextSession();
    await enrol(sessionId, new SoftAuthenticator());
    expect((await listPasskeys(user))[0]!.name).toBe('Passkey 1');
    await removeTwoStep(user);
    expect(await listPasskeys(user)).toEqual([]);
    expect(passkeyName('x'.repeat(60), 2)).toHaveLength(40);
    expect(passkeyName('\u200b ', 3)).toBe('Passkey 3');
  });
});
