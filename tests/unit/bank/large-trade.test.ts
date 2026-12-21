import { beforeEach, describe, expect, it, vi } from 'vitest';

/* #168: the administrator's large-trade setting and what members and the bot see of a large trade. */
const mocks = vi.hoisted(() => ({ access: vi.fn(), stepUp: vi.fn(), audit: vi.fn() }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/features/staff/server/access', async (original) => ({
  ...(await original<typeof import('../../../src/features/staff/server/access')>()),
  requireStaffPageApi: mocks.access,
}));
vi.mock('../../../src/features/admin/server/step-up', () => ({
  requireStepUp: mocks.stepUp,
  twoStepRequired: async () => false,
}));
vi.mock('../../../src/lib/security/audit', async (original) => ({
  ...(await original<typeof import('../../../src/lib/security/audit')>()),
  recordAudit: mocks.audit,
}));

const { postStaffSite } = await import('../../../src/features/staff/server/http');
const { readSiteSettings, resetStaffCaches, updateSiteSettings } =
  await import('../../../src/features/staff/server/store');
const { pageTrade, publicTrade, tradeDeps } = await import('../../../src/features/bank/server/trade-service');
type Trade = import('../../../src/features/bank/trades/types').Trade;

const admin = { session: { user: { id: '100000000000000001' } }, sessionId: 's', level: 'admin' };
const post = (body: unknown) =>
  new Request('https://dashboard.example.com/api/v2/staff/site', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://dashboard.example.com' },
    body: JSON.stringify(body),
  });

beforeEach(async () => {
  vi.clearAllMocks();
  mocks.access.mockResolvedValue(admin);
  mocks.stepUp.mockResolvedValue(undefined);
  resetStaffCaches();
  await updateSiteSettings(() => ({}));
});

describe('large-trade setting', () => {
  it('is saved by administrators after the step-up, audited, and read by trades', async () => {
    const response = await postStaffSite(post({ action: 'large-trade', solaris: '250000' }));
    expect(response.status).toBe(200);
    expect(mocks.access).toHaveBeenCalledWith('admin-site', expect.any(Request), 20);
    expect(mocks.stepUp).toHaveBeenCalledTimes(1);
    expect((await readSiteSettings({ fresh: true })).largeTradeSolaris).toBe('250000');
    expect(await tradeDeps().largeTradeThreshold?.()).toBe('250000');
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'staff.site_large_trade',
        data: expect.objectContaining({ solaris: '250000' }),
      }),
    );
    await postStaffSite(post({ action: 'large-trade', solaris: null }));
    expect((await readSiteSettings({ fresh: true })).largeTradeSolaris).toBeUndefined();
    expect(await tradeDeps().largeTradeThreshold?.()).toBeNull();
  });

  it('refuses amounts that are not a whole number of Solaris from 1', async () => {
    for (const solaris of ['0', '-5', '1.5', '012', '123456789012345', 5])
      await expect(postStaffSite(post({ action: 'large-trade', solaris }))).rejects.toBeTruthy();
    expect((await readSiteSettings({ fresh: true })).largeTradeSolaris).toBeUndefined();
  });

  it('drops a damaged stored value instead of using it', async () => {
    await updateSiteSettings(() => ({ largeTradeSolaris: 'lots' }));
    expect((await readSiteSettings({ fresh: true })).largeTradeSolaris).toBeUndefined();
  });
});

describe('large trade views', () => {
  const trade = (large?: Trade['large']): Trade => ({
    id: `tr_${'a'.repeat(32)}`,
    code: 'ABCDEFGH',
    rev: 4,
    proposer: { owner: 'alice', name: 'Alice' },
    give: { solaris: '500', items: [] },
    partner: { owner: 'bob', name: 'Bob' },
    take: { solaris: '300', items: [] },
    attempt: 1,
    state: 'answered',
    createdAt: 1,
    updatedAt: 2,
    expiresAt: 3,
    ...(large ? { large } : {}),
  });

  it('shows both members the total and who still has to confirm', () => {
    const waiting = trade({ threshold: '800' });
    expect(pageTrade(waiting, 'alice')).toMatchObject({
      canAccept: false,
      canConfirm: false,
      large: { solaris: '800', threshold: '800', partnerConfirmed: false },
    });
    expect(pageTrade(waiting, 'bob')).toMatchObject({ canConfirm: true, canAccept: false });
    const confirmed = trade({ threshold: '800', partnerConfirmedAt: 10 });
    expect(pageTrade(confirmed, 'alice')).toMatchObject({ canAccept: true, large: { partnerConfirmed: true } });
    expect(pageTrade(confirmed, 'bob').canConfirm).toBe(false);
  });

  it('keeps the bot’s view unchanged in shape: no large-trade fields', () => {
    const view = publicTrade(trade({ threshold: '800' }), 'alice');
    expect(view).not.toHaveProperty('large');
    expect(view).not.toHaveProperty('canConfirm');
    expect(view.canAccept).toBe(false);
    expect(publicTrade(trade(), 'alice').canAccept).toBe(true);
    expect(pageTrade(trade(), 'alice')).toMatchObject({ large: null, canConfirm: false, canAccept: true });
  });
});
