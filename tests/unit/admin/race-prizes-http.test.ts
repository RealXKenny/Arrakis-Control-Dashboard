import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ gate: vi.fn(), stepUp: vi.fn(), audit: vi.fn() }));
vi.mock('../../../src/features/admin/server/authorization', () => ({
  requireAdminApi: mocks.gate,
  requireAdminPageApi: (_page: string, ...args: unknown[]) => mocks.gate(...args),
}));
vi.mock('../../../src/features/admin/server/step-up', () => ({ requireStepUp: mocks.stepUp }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', SOLARIS_WEEKLY_PRIZES: '500000' }),
}));
import { getAdminRacePrizes, postAdminRacePrizes } from '../../../src/features/admin/server/race-prizes-http';
import { resetPrizeAmountsForTests } from '../../../src/features/race-prizes/server/store';

const session = { user: { id: '100000000000000009', username: 'kenny', global_name: 'Kenny' } };
const post = (body: unknown) =>
  new Request('https://dashboard.test/api/v2/admin/race-prizes', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  vi.clearAllMocks();
  resetPrizeAmountsForTests();
  mocks.gate.mockResolvedValue({ session, sessionId: 'session-1', level: 'admin' });
  mocks.stepUp.mockResolvedValue(undefined);
});

describe('admin weekly race prizes', () => {
  it('shows the saved amounts and the server settings they fall back to', async () => {
    const body = await (await getAdminRacePrizes()).json();
    expect(body).toMatchObject({
      ok: true,
      settings: { revision: 0, holidayBonus: true },
      serverSettings: { solaris: ['500000'], pvp: [] },
    });
  });

  it('saves after the step-up and audits which boards changed', async () => {
    const response = await postAdminRacePrizes(
      post({ revision: 0, boards: { pvp: ['200000', '100000'] }, holidayBonus: true }),
    );
    expect(response.status).toBe(200);
    expect(mocks.stepUp).toHaveBeenCalledWith(session, 'session-1');
    expect((await response.json()).settings).toMatchObject({
      revision: 1,
      boards: { pvp: ['200000', '100000'] },
      updatedBy: { name: 'Kenny' },
    });
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'admin.race_prizes_saved',
        data: expect.objectContaining({ changed: ['pvp'] }),
      }),
    );
  });

  it('refuses amounts that are not whole Solaris and saves nothing without the step-up', async () => {
    await expect(
      postAdminRacePrizes(post({ revision: 0, boards: { pvp: ['1.5'] }, holidayBonus: true })),
    ).rejects.toMatchObject({ statusCode: 400 });
    mocks.stepUp.mockRejectedValueOnce(new Error('step up'));
    await expect(postAdminRacePrizes(post({ revision: 0, boards: {}, holidayBonus: false }))).rejects.toThrow(
      'step up',
    );
    expect(mocks.audit).not.toHaveBeenCalled();
  });
});
