import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ env: vi.fn(() => ({ ADMIN_REQUIRE_TWO_STEP: false, LOG_LEVEL: 'INFO' })) }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: mocks.env,
  requireServerEnv: () => ({ AUTH_SECRET: 'x'.repeat(40) }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));

import { base32Decode, totpCode, totpCounter } from '../../../src/features/admin/server/totp';
import {
  beginEnrolment,
  checkCode,
  confirmEnrolment,
  grantStepUp,
  removeTwoStep,
  twoStepStatus,
} from '../../../src/features/admin/server/two-step';
import { stepUpState } from '../../../src/features/admin/server/step-up';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

const user = '456789012345678901';
const session = (authenticatedAt?: number): DashboardSession => ({
  user: { id: user },
  guildId: '123456789012345678',
  roleIds: [],
  authenticatedAt,
  expiresAt: Date.now() + 60_000,
});
const current = (secret: string, offset = 0) => totpCode(base32Decode(secret)!, totpCounter() + offset);

describe('administrator two-step verification', () => {
  beforeEach(async () => {
    mocks.env.mockReturnValue({ ADMIN_REQUIRE_TWO_STEP: false, LOG_LEVEL: 'INFO' });
    await removeTwoStep(user);
  });

  it('enrols with a confirmed code, rejects replays and spends recovery codes once', async () => {
    const secret = await beginEnrolment(user);
    expect(await confirmEnrolment(user, '000000')).toBeNull();
    const codes = await confirmEnrolment(user, current(secret));
    expect(codes).toHaveLength(10);
    expect((await twoStepStatus(user)).enrolled).toBe(true);
    // The confirmation step was consumed; a different step still works once.
    expect(await checkCode(user, current(secret))).toBeNull();
    expect(await checkCode(user, current(secret, 1))).toBe('totp');
    expect(await checkCode(user, current(secret, 1))).toBeNull();
    expect(await checkCode(user, codes![0].toLowerCase())).toBe('recovery');
    expect(await checkCode(user, codes![0])).toBeNull();
    expect((await twoStepStatus(user)).recoveryCodesLeft).toBe(9);
  });

  it('step-up needs a code when enrolled, else a recent sign-in, else enrolment when required', async () => {
    expect(await stepUpState(session(Date.now() - 60_000), 'session-a')).toMatchObject({
      ok: true,
      method: 'recent-sign-in',
    });
    expect(await stepUpState(session(Date.now() - 20 * 60_000), 'session-a')).toEqual({
      ok: false,
      reason: 'sign-in-again',
    });
    mocks.env.mockReturnValue({ ADMIN_REQUIRE_TWO_STEP: true, LOG_LEVEL: 'INFO' });
    expect(await stepUpState(session(Date.now()), 'session-a')).toEqual({ ok: false, reason: 'enrol' });

    const secret = await beginEnrolment(user);
    // The current step was already spent by the previous test for this member; the previous one is still valid.
    expect(await confirmEnrolment(user, current(secret, -1))).toHaveLength(10);
    expect(await stepUpState(session(Date.now()), 'session-a')).toEqual({ ok: false, reason: 'verify-code' });
    await grantStepUp('session-a');
    expect(await stepUpState(session(), 'session-a')).toMatchObject({ ok: true, method: 'two-step' });
    // The window belongs to one session only.
    expect(await stepUpState(session(), 'session-b')).toEqual({ ok: false, reason: 'verify-code' });
  });
});
