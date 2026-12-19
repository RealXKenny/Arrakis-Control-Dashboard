import { beforeEach, describe, expect, it, vi } from 'vitest';

/* #211: administrators switch member features off and on from the Site page without a restart. */
const mocks = vi.hoisted(() => ({ access: vi.fn(), stepUp: vi.fn(), audit: vi.fn() }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test', BANK_ENABLED: true }),
}));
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

const { getStaffSite, postStaffSite } = await import('../../../src/features/staff/server/http');
const { readSiteSettings, resetStaffCaches, updateSiteSettings } =
  await import('../../../src/features/staff/server/store');
const { featureForApiPath } = await import('../../../src/features/staff/feature-switches');
const { featuresOff } = await import('../../../src/features/staff/server/feature-switches');
const { route, json } = await import('../../../src/server/http');
const { navigationFor, navigationItemFor } = await import('../../../src/components/navigation/nav-config');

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

describe('feature switch paths', () => {
  it('maps each feature to its member and bot API paths only', () => {
    expect(featureForApiPath('/api/v2/casino/rounds/abc/action')).toBe('casino');
    expect(featureForApiPath('/api/v2/casino')).toBe('casino');
    expect(featureForApiPath('/api/v2/bank')).toBe('bank');
    expect(featureForApiPath('/api/v2/bank/trades')).toBe('bank');
    expect(featureForApiPath('/api/v2/guilds/guild-1/bank')).toBe('bank');
    expect(featureForApiPath('/api/v2/guilds/guild-1/bank/history')).toBe('bank');
    expect(featureForApiPath('/api/v1/bot/bank')).toBe('bank');
    expect(featureForApiPath('/api/v1/bot/bank-trades')).toBe('bank');
    expect(featureForApiPath('/api/v2/bounties')).toBe('bounties');
    expect(featureForApiPath('/api/v1/bot/bounties')).toBe('bounties');
    expect(featureForApiPath('/api/v2/poker/table')).toBe('poker');
    // Past claims for the bot's posts, staff tools and look-alike paths stay open.
    expect(featureForApiPath('/api/v1/bot/bounty-claims')).toBeNull();
    expect(featureForApiPath('/api/v2/admin/bank-transfers')).toBeNull();
    expect(featureForApiPath('/api/v2/bankers')).toBeNull();
    expect(featureForApiPath('/api/v2/guilds/guild-1/polls')).toBeNull();
    expect(featureForApiPath('/api/v2/casinos')).toBeNull();
  });
});

describe('feature switches on the Site page', () => {
  it('switches a feature off and on after the step-up, audits both and keeps who switched it off first', async () => {
    expect((await postStaffSite(post({ action: 'feature', feature: 'casino', on: false }))).status).toBe(200);
    expect(mocks.access).toHaveBeenCalledWith('admin-site', expect.any(Request), 20);
    expect(mocks.stepUp).toHaveBeenCalledTimes(1);
    const first = (await readSiteSettings({ fresh: true })).featuresOff?.casino;
    expect(first?.by).toBe('100000000000000001');
    expect([...(await featuresOff())]).toEqual(['casino']);
    mocks.access.mockResolvedValue({ ...admin, session: { user: { id: '100000000000000002' } } });
    await postStaffSite(post({ action: 'feature', feature: 'casino', on: false }));
    expect((await readSiteSettings({ fresh: true })).featuresOff?.casino).toEqual(first);
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'staff.site_feature',
        data: expect.objectContaining({ feature: 'casino', on: false }),
      }),
    );
    await postStaffSite(post({ action: 'feature', feature: 'casino', on: true }));
    expect((await readSiteSettings({ fresh: true })).featuresOff).toBeUndefined();
    expect([...(await featuresOff())]).toEqual([]);
  });

  it('refuses unknown features and drops damaged stored entries', async () => {
    await expect(postStaffSite(post({ action: 'feature', feature: 'market', on: false }))).rejects.toBeTruthy();
    await updateSiteSettings(
      () =>
        ({
          featuresOff: { bank: { by: '1', at: 5 }, market: { by: '1', at: 5 }, casino: { by: 1, at: 'x' } },
        }) as never,
    );
    expect((await readSiteSettings({ fresh: true })).featuresOff).toEqual({ bank: { by: '1', at: 5 } });
  });

  it('tells the page which features their server setting keeps closed', async () => {
    const body = await (await getStaffSite()).json();
    expect(body.closedByServer).toEqual({ bank: false, poker: true });
  });
});

describe('switched-off features', () => {
  it('refuse their API routes with 503 FEATURE_OFF before the handler runs, and leave other routes alone', async () => {
    const handler = vi.fn(async () => json({ ok: true }));
    const wrapped = route(handler);
    await updateSiteSettings(() => ({ featuresOff: { casino: { by: '1', at: 1 } } }));
    const refused = await wrapped(new Request('https://dashboard.example.com/api/v2/casino/wallet'));
    expect(refused.status).toBe(503);
    expect(await refused.json()).toMatchObject({ ok: false, code: 'FEATURE_OFF' });
    expect(handler).not.toHaveBeenCalled();
    expect((await wrapped(new Request('https://dashboard.example.com/api/v2/bank'))).status).toBe(200);
    expect((await wrapped(new Request('https://dashboard.example.com/api/v2/market/compare'))).status).toBe(200);
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('leave every menu, including the phone tab bar destinations', () => {
    expect(navigationFor().some((item) => item.id === 'casino')).toBe(true);
    expect(navigationItemFor('bank')).toBeDefined();
    const visibility = { featuresOff: ['casino', 'bank'] };
    expect(navigationFor(visibility).some((item) => item.id === 'casino')).toBe(false);
    expect(navigationItemFor('bank', visibility)).toBeUndefined();
    expect(navigationItemFor('casino-wallet', visibility)).toBeUndefined();
  });
});
