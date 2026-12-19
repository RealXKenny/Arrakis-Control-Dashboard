import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../src/lib/errors';

/* #171: the staff watchlist store, the worker's login check, the member API actions and the inbox source. */
const mocks = vi.hoisted(() => ({
  access: vi.fn(),
  stepUp: vi.fn(),
  audit: vi.fn(),
  menuLevel: vi.fn(),
  freshLevel: vi.fn(),
}));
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
vi.mock('../../../src/features/staff/server/levels', async (original) => ({
  ...(await original<typeof import('../../../src/features/staff/server/levels')>()),
  staffMenuLevel: mocks.menuLevel,
  effectiveStaffLevel: mocks.freshLevel,
}));

const store = await import('../../../src/features/staff/server/watchlist');
const { postStaffMember } = await import('../../../src/features/staff/server/http');
const { watchlistInboxAlerts } = await import('../../../src/features/staff/server/watchlist-alerts');
const { resetStaffCaches, updateSiteSettings } = await import('../../../src/features/staff/server/store');
const { sameCharacter, WATCHLIST_LIMITS } = await import('../../../src/features/staff/watchlist');
const { inboxAlertSchema } = await import('../../../src/features/inbox/model');

const paul = '200000000000000002';
const chani = '100000000000000001';
const DAY = 24 * 60 * 60_000;
const T0 = Date.UTC(2027, 3, 1, 12);
const row = (id: string, name: string, status: string) => ({
  actor_id: id,
  character_name: name,
  online_status: status,
});
const moderator = { session: { user: { id: chani } }, sessionId: 's', level: 'moderator' };
const post = (body: unknown) =>
  new Request('https://dashboard.example.com/api/v2/staff/member', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://dashboard.example.com' },
    body: JSON.stringify(body),
  });

beforeEach(async () => {
  vi.clearAllMocks();
  store.resetWatchlistMemory();
  resetStaffCaches();
  await updateSiteSettings(() => ({}));
  mocks.access.mockResolvedValue(moderator);
});

describe('watchlist store', () => {
  it('matches character names the way players type them', () => {
    expect(sameCharacter('  Paul   Atreides ', 'paul atreides')).toBe(true);
    expect(sameCharacter('Paul', 'Paula')).toBe(false);
  });

  it('adds, replaces and removes entries, and hides expired ones', async () => {
    await store.addWatch({ id: paul, character: ' Paul ', note: 'alt account?', days: 2, by: chani, now: T0 });
    expect(await store.readWatchEntry(paul, T0)).toMatchObject({
      character: 'Paul',
      note: 'alt account?',
      expiresAt: T0 + 2 * DAY,
      online: false,
      lastLoginAt: null,
    });
    await store.addWatch({ id: paul, character: 'Paul', note: 'renewed', days: 5, by: chani, now: T0 });
    expect(await store.readWatchlist(T0)).toHaveLength(1);
    expect(await store.readWatchEntry(paul, T0 + 6 * DAY)).toBeNull();
    expect(await store.removeWatch(paul)).toBe(true);
    expect(await store.removeWatch(paul)).toBe(false);
  });

  it('refuses a new entry once the list is full but still lets an entry be replaced', async () => {
    for (let index = 0; index < WATCHLIST_LIMITS.entries; index++)
      await store.addWatch({
        id: String(300000000000000000n + BigInt(index)),
        character: `C${index}`,
        note: '',
        days: 1,
        by: chani,
        now: T0,
      });
    await expect(
      store.addWatch({ id: paul, character: 'Paul', note: '', days: 1, by: chani, now: T0 }),
    ).rejects.toThrow('full');
    await expect(
      store.addWatch({ id: '300000000000000000', character: 'Again', note: '', days: 1, by: chani, now: T0 }),
    ).resolves.toMatchObject({ character: 'Again' });
  });
});

describe('watchlist login check', () => {
  it('records a login only on the change from offline to online', async () => {
    await store.addWatch({ id: paul, character: 'Paul', note: '', days: 7, by: chani, now: T0 });
    expect(await store.tickWatchlist([row('11', 'Paul', 'Offline')], T0 + 1)).toMatchObject({
      logins: 0,
      supported: true,
    });
    expect(await store.tickWatchlist([row('11', 'paul', 'Online')], T0 + 2)).toMatchObject({ logins: 1 });
    expect(await store.tickWatchlist([row('11', 'Paul', 'Online')], T0 + 3)).toMatchObject({ logins: 0 });
    expect((await store.readWatchEntry(paul, T0 + 3))?.lastLoginAt).toBe(T0 + 2);
    await store.tickWatchlist([row('11', 'Paul', 'Offline')], T0 + 4);
    expect(await store.tickWatchlist([row('11', 'Paul', 'Online')], T0 + 5)).toMatchObject({ logins: 1 });
    expect((await store.readWatchEntry(paul, T0 + 5))?.lastLoginAt).toBe(T0 + 5);
  });

  it('counts a character already online at the first check as a login', async () => {
    await store.addWatch({ id: paul, character: 'Paul', note: '', days: 7, by: chani, now: T0 });
    expect(await store.tickWatchlist([row('11', 'Paul', 'Online')], T0 + 1)).toMatchObject({ logins: 1 });
  });

  it('changes nothing when the directory reports no connection status', async () => {
    await store.addWatch({ id: paul, character: 'Paul', note: '', days: 7, by: chani, now: T0 });
    await store.tickWatchlist([row('11', 'Paul', 'Online')], T0 + 1);
    expect(await store.tickWatchlist([{ actor_id: '11', character_name: 'Paul' }], T0 + 2)).toMatchObject({
      supported: false,
      logins: 0,
    });
    expect((await store.readWatchEntry(paul, T0 + 2))?.online).toBe(true);
  });

  it('removes expired entries and audits each one', async () => {
    await store.addWatch({ id: paul, character: 'Paul', note: '', days: 1, by: chani, now: T0 });
    expect(await store.tickWatchlist([], T0 + 2 * DAY)).toMatchObject({ expired: 1, watched: 0 });
    expect(mocks.audit).toHaveBeenCalledWith({
      event: 'staff.watchlist_expired',
      outcome: 'success',
      data: { target: paul },
    });
    expect(await store.readWatchlist(T0)).toEqual([]);
  });

  it('putting a member back on the list reports their next login again', async () => {
    await store.addWatch({ id: paul, character: 'Paul', note: '', days: 7, by: chani, now: T0 });
    await store.tickWatchlist([row('11', 'Paul', 'Online')], T0 + 1);
    await store.addWatch({ id: paul, character: 'Paul', note: 'again', days: 7, by: chani, now: T0 + 2 });
    expect(await store.tickWatchlist([row('11', 'Paul', 'Online')], T0 + 3)).toMatchObject({ logins: 1 });
  });
});

describe('member API watchlist actions', () => {
  it('adds without a step-up or tier check and audits the add', async () => {
    const response = await postStaffMember(post({ action: 'watch', id: paul, character: 'Paul', note: 'x', days: 3 }));
    expect(response.status).toBe(200);
    expect(mocks.access).toHaveBeenCalledWith('mod-members', expect.any(Request), 30);
    expect(mocks.stepUp).not.toHaveBeenCalled();
    expect((await store.readWatchEntry(paul))?.by).toBe(chani);
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'staff.watchlist_add',
        actor: chani,
        data: expect.objectContaining({ target: paul, days: 3 }),
      }),
    );
  });

  it('removes and audits the removal', async () => {
    await store.addWatch({ id: paul, character: 'Paul', note: '', days: 3, by: chani });
    const response = await postStaffMember(post({ action: 'unwatch', id: paul }));
    expect(await response.json()).toEqual({ watch: null });
    expect(await store.readWatchEntry(paul)).toBeNull();
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'staff.watchlist_remove', data: expect.objectContaining({ removed: true }) }),
    );
  });

  it('rejects days outside 1 to 90 and unknown fields', async () => {
    for (const body of [
      { action: 'watch', id: paul, character: 'Paul', note: '', days: 0 },
      { action: 'watch', id: paul, character: 'Paul', note: '', days: 91 },
      { action: 'watch', id: paul, character: '', note: '', days: 3 },
      { action: 'watch', id: paul, character: 'Paul', note: '', days: 3, by: 'someone' },
    ])
      await expect(postStaffMember(post(body))).rejects.toBeInstanceOf(AppError);
    expect(await store.readWatchlist()).toEqual([]);
  });

  it('answers 409 when the list is full', async () => {
    for (let index = 0; index < WATCHLIST_LIMITS.entries; index++)
      await store.addWatch({
        id: String(300000000000000000n + BigInt(index)),
        character: `C${index}`,
        note: '',
        days: 1,
        by: chani,
      });
    await expect(
      postStaffMember(post({ action: 'watch', id: paul, character: 'Paul', note: '', days: 3 })),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: 'WATCHLIST_FULL',
    });
  });
});

describe('watchlist inbox source', () => {
  const session = { user: { id: chani } } as never;

  it('shows nothing to members, without a fresh Discord check', async () => {
    mocks.menuLevel.mockResolvedValue('member');
    expect(await watchlistInboxAlerts(session)).toMatchObject({ status: 'not-applicable', alerts: [] });
    expect(mocks.freshLevel).not.toHaveBeenCalled();
  });

  it('shows nothing when the fresh tier is below the Members page tier', async () => {
    mocks.menuLevel.mockResolvedValue('moderator');
    mocks.freshLevel.mockResolvedValue('member');
    expect((await watchlistInboxAlerts(session)).status).toBe('not-applicable');
    await updateSiteSettings(() => ({ pageTiers: { 'mod-members': 'admin' } }));
    mocks.freshLevel.mockResolvedValue('moderator');
    expect((await watchlistInboxAlerts(session)).status).toBe('not-applicable');
  });

  it('alerts staff about logins in the last 24 hours with a link to the member', async () => {
    mocks.menuLevel.mockResolvedValue('moderator');
    mocks.freshLevel.mockResolvedValue('moderator');
    await store.addWatch({ id: paul, character: 'Paul', note: 'check trades', days: 7, by: chani, now: T0 });
    await store.tickWatchlist([row('11', 'Paul', 'Online')], T0 + 1);
    const source = await watchlistInboxAlerts(session, T0 + 60_000);
    expect(source.status).toBe('checked');
    expect(source.alerts).toHaveLength(1);
    expect(inboxAlertSchema.parse(source.alerts[0])).toMatchObject({
      id: `watchlist:${paul}:${T0 + 1}`,
      category: 'watchlist',
      title: 'Paul logged into the game',
      href: `/mod/members?id=${paul}`,
    });
    expect(source.alerts[0]!.detail).toContain('check trades');
    expect((await watchlistInboxAlerts(session, T0 + 1 + DAY)).alerts).toEqual([]);
  });
});
