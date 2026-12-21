import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  audits: [] as Array<{ event: string; outcome: string; data?: unknown }>,
  authenticatedAt: 0,
  user: '456789012345678901',
}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ ADMIN_REQUIRE_TWO_STEP: false, LOG_LEVEL: 'INFO' }),
  requireServerEnv: () => ({ AUTH_SECRET: 'x'.repeat(40) }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/lib/security/audit', () => ({
  recordAudit: async (event: { event: string; outcome: string; data?: unknown }) => void mocks.audits.push(event),
}));
vi.mock('../../../src/lib/security/rate-limit', () => ({
  checkRateLimit: async () => ({ allowed: true, storageUnavailable: false }),
}));
vi.mock('../../../src/features/staff/server/store', () => ({ readSiteSettings: async () => ({}) }));
vi.mock('../../../src/features/staff/server/access', () => ({
  requireStaffApi: async () => ({
    session: {
      user: { id: mocks.user, username: 'navigator' },
      guildId: '1',
      roleIds: [],
      authenticatedAt: mocks.authenticatedAt,
      expiresAt: Date.now() + 60_000,
    },
    sessionId: 'http-session',
    level: 'moderator',
  }),
}));

import { SoftAuthenticator } from '../../helpers/soft-authenticator';
import { getAdminSecurity, postAdminSecurity } from '../../../src/features/admin/server/http';
import { base32Decode, totpCode, totpCounter } from '../../../src/features/admin/server/totp';
import {
  beginEnrolment,
  clearStepUp,
  confirmEnrolment,
  removeTwoStep,
} from '../../../src/features/admin/server/two-step';

const ORIGIN = 'https://dash.example.org';
const post = (body: unknown) =>
  postAdminSecurity(
    new Request(`${ORIGIN}/api/v2/admin/security`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: ORIGIN },
      body: JSON.stringify(body),
    }),
  ).then(
    async (response) => ({ status: response.status, body: await response.json() }),
    (error: { statusCode?: number; code?: string }) => ({ status: error.statusCode, body: { code: error.code } }),
  );

let members = 0;
const user = () => mocks.user;

describe('passkey actions on /api/v2/admin/security (#138)', () => {
  beforeEach(async () => {
    mocks.audits.length = 0;
    mocks.authenticatedAt = 0;
    // A fresh member per test: spent TOTP time steps are remembered per member for two minutes.
    mocks.user = `4567890123456789${String(++members).padStart(2, '0')}`;
    await removeTwoStep(user());
    await clearStepUp('http-session');
  });

  it('needs two-step verification on before a passkey can be added', async () => {
    mocks.authenticatedAt = Date.now(); // a fresh sign-in is not enough
    expect(await post({ action: 'passkey-options', purpose: 'register' })).toMatchObject({
      status: 409,
      body: { code: 'TWO_STEP_REQUIRED' },
    });
  });

  it('adds after a code step-up, then a passkey alone opens the step-up and the code still works', async () => {
    const secret = await beginEnrolment(user());
    const code = (offset: number) => totpCode(base32Decode(secret)!, totpCounter() + offset);
    await confirmEnrolment(user(), code(-1)); // also grants nothing to this session (no grantStepUp here)

    expect(await post({ action: 'passkey-options', purpose: 'register' })).toMatchObject({
      status: 403,
      body: { code: 'STEP_UP_VERIFY_CODE' },
    });
    expect((await post({ action: 'verify', code: code(0) })).status).toBe(200);

    const authenticator = new SoftAuthenticator();
    const options = await post({ action: 'passkey-options', purpose: 'register' });
    expect(options.body.options.rp).toEqual({ id: 'dash.example.org', name: 'Arrakis Control' });
    expect(options.body.options.user.id).not.toContain(user());
    const added = await post({
      action: 'passkey-add',
      name: 'Laptop',
      credential: authenticator.create(options.body.options, ORIGIN),
    });
    expect(added.status).toBe(200);
    expect(added.body.passkeys).toEqual([expect.objectContaining({ name: 'Laptop', id: authenticator.id })]);
    expect(JSON.stringify(added.body)).not.toContain('publicKey');

    // Lock the session again: the passkey alone unlocks it.
    await post({ action: 'lock' });
    expect((await getAdminSecurity().then((r) => r.json())).stepUp).toEqual({ ok: false, reason: 'verify-code' });
    const verify = await post({ action: 'passkey-options', purpose: 'verify' });
    const unlocked = await post({
      action: 'passkey-verify',
      credential: authenticator.get(verify.body.options, ORIGIN),
    });
    expect(unlocked.status).toBe(200);
    expect(unlocked.body.stepUp).toMatchObject({ ok: true, method: 'two-step' });

    // The authenticator code keeps working as the fallback.
    await post({ action: 'lock' });
    expect((await post({ action: 'verify', code: code(1) })).body.stepUp).toMatchObject({ ok: true });

    expect(mocks.audits.map((a) => `${a.event}:${a.outcome}`)).toEqual(
      expect.arrayContaining(['admin.two_step_passkey_added:success', 'admin.two_step_passkey_verified:success']),
    );
  });

  it('refuses a replayed or forged answer without opening the step-up, and removal needs a step-up', async () => {
    const secret = await beginEnrolment(user());
    const code = (offset: number) => totpCode(base32Decode(secret)!, totpCounter() + offset);
    await confirmEnrolment(user(), code(-1));
    await post({ action: 'verify', code: code(0) });
    const authenticator = new SoftAuthenticator();
    const options = await post({ action: 'passkey-options', purpose: 'register' });
    await post({ action: 'passkey-add', credential: authenticator.create(options.body.options, ORIGIN) });
    await post({ action: 'lock' });

    const verify = await post({ action: 'passkey-options', purpose: 'verify' });
    const answer = authenticator.get(verify.body.options, 'https://evil.example');
    expect(await post({ action: 'passkey-verify', credential: answer })).toMatchObject({
      status: 400,
      body: { code: 'PASSKEY_INVALID' },
    });
    expect(await post({ action: 'passkey-verify', credential: answer })).toMatchObject({
      status: 400,
      body: { code: 'PASSKEY_EXPIRED' },
    });
    expect(mocks.audits).toContainEqual(
      expect.objectContaining({
        event: 'admin.two_step_passkey_verified',
        outcome: 'failure',
        data: { reason: 'origin' },
      }),
    );
    expect((await getAdminSecurity().then((r) => r.json())).stepUp.ok).toBe(false);
    expect(await post({ action: 'passkey-remove', id: authenticator.id })).toMatchObject({ status: 403 });
    await post({ action: 'verify', code: code(1) });
    expect((await post({ action: 'passkey-remove', id: authenticator.id })).body.passkeys).toEqual([]);
  });

  it('refuses malformed credential fields before any check', async () => {
    expect(
      await post({
        action: 'passkey-verify',
        credential: { id: 'a b', clientDataJSON: 'x', authenticatorData: 'x', signature: 'x' },
      }),
    ).toMatchObject({ status: 400, body: { code: 'INVALID_REQUEST' } });
  });
});
