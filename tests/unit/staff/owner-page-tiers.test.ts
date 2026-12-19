import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../src/lib/errors';

/* #173: the owner action that saves the page-tier table, and the audit API following the Audit log page. */
const mocks = vi.hoisted(() => ({
  access: vi.fn(),
  stepUp: vi.fn(),
  audit: vi.fn(),
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/features/staff/server/access', async (original) => ({
  ...(await original<typeof import('../../../src/features/staff/server/access')>()),
  requireStaffApi: mocks.access,
}));
vi.mock('../../../src/features/admin/server/step-up', () => ({
  requireStepUp: mocks.stepUp,
  twoStepRequired: async () => false,
}));
vi.mock('../../../src/features/admin/server/two-step', () => ({ twoStepStatus: async () => ({ enrolled: true }) }));
vi.mock('../../../src/lib/security/audit', async (original) => ({
  ...(await original<typeof import('../../../src/lib/security/audit')>()),
  recordAudit: mocks.audit,
  readAuditBetween: async () => [],
}));

const { postStaffOwner, getStaffAudit, exportStaffAudit } = await import('../../../src/features/staff/server/http');
const { readSiteSettings, resetStaffCaches, updateSiteSettings } =
  await import('../../../src/features/staff/server/store');

const owner = { session: { user: { id: '100000000000000001' } }, sessionId: 's', level: 'owner' };
const post = (body: unknown) =>
  new Request('https://dashboard.example.com/api/v2/staff/owner', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://dashboard.example.com' },
    body: JSON.stringify(body),
  });

beforeEach(async () => {
  vi.clearAllMocks();
  mocks.access.mockResolvedValue(owner);
  mocks.stepUp.mockResolvedValue(undefined);
  resetStaffCaches();
  await updateSiteSettings(() => ({ requireTwoStep: true }));
});

describe('owner page access', () => {
  it('saves the table after the step-up, keeps other settings and audits only what changed', async () => {
    const response = await postStaffOwner(
      post({
        action: 'page-tiers',
        tiers: { 'admin-events': 'moderator', 'admin-site': 'admin', 'mod-members': 'owner' },
      }),
    );
    expect(response.status).toBe(200);
    expect(mocks.access).toHaveBeenCalledWith('owner', expect.any(Request), 20);
    expect(mocks.stepUp).toHaveBeenCalledTimes(1);
    expect(await readSiteSettings({ fresh: true })).toEqual({
      requireTwoStep: true,
      pageTiers: { 'mod-members': 'owner', 'admin-events': 'moderator' },
    });
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'staff.page_tiers',
        data: expect.objectContaining({ changed: 'mod-members:moderator>owner,admin-events:admin>moderator' }),
      }),
    );
    const body = (await response.json()) as { settings: { pageTiers?: Record<string, string> } };
    expect(body.settings.pageTiers).toEqual({ 'mod-members': 'owner', 'admin-events': 'moderator' });

    // An empty table puts every page back to its default.
    await postStaffOwner(post({ action: 'page-tiers', tiers: {} }));
    expect((await readSiteSettings({ fresh: true })).pageTiers).toBeUndefined();
  });

  it('refuses unknown pages, owner pages and the member tier, and saves nothing', async () => {
    for (const tiers of [{ owner: 'moderator' }, { 'owner-staff': 'admin' }, { 'admin-bot': 'member' }, { mod: 1 }]) {
      await expect(postStaffOwner(post({ action: 'page-tiers', tiers }))).rejects.toMatchObject({
        code: 'INVALID_REQUEST',
      });
    }
    expect((await readSiteSettings({ fresh: true })).pageTiers).toBeUndefined();
    expect(mocks.audit).not.toHaveBeenCalled();
  });

  it('changes nothing without the step-up', async () => {
    mocks.stepUp.mockRejectedValueOnce(new AppError('Verify', 403, 'STEP_UP_VERIFY_CODE', true));
    await expect(
      postStaffOwner(post({ action: 'page-tiers', tiers: { 'admin-events': 'moderator' } })),
    ).rejects.toMatchObject({ code: 'STEP_UP_VERIFY_CODE' });
    expect((await readSiteSettings({ fresh: true })).pageTiers).toBeUndefined();
  });
});

describe('audit API tier', () => {
  const url = 'https://dashboard.example.com/api/v2/staff/audit';
  it('keeps the moderator read and the administrator export by default', async () => {
    await getStaffAudit(new Request(url));
    expect(mocks.access).toHaveBeenLastCalledWith('moderator', undefined, 30);
    await exportStaffAudit(new Request(`${url}-export?format=csv`));
    expect(mocks.access).toHaveBeenLastCalledWith('admin', undefined, 10);
  });

  it('follows the Audit log page when an owner makes it owners only', async () => {
    await updateSiteSettings((current) => ({ ...current, pageTiers: { 'admin-audit': 'owner' } }));
    await getStaffAudit(new Request(url));
    expect(mocks.access).toHaveBeenLastCalledWith('owner', undefined, 30);
    await exportStaffAudit(new Request(`${url}-export?format=csv`));
    expect(mocks.access).toHaveBeenLastCalledWith('owner', undefined, 10);
  });
});
