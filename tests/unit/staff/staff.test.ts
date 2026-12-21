import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

const mocks = vi.hoisted(() => ({ env: vi.fn(() => ({ LOG_LEVEL: 'INFO' }) as Record<string, string>) }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: mocks.env }));

import {
  atLeast,
  canActOn,
  liveAnnouncement,
  moderatorMayRead,
  restrictionActive,
} from '../../../src/features/staff/model';
import { effectiveStaffLevel, staffLevel, staffMenuLevel } from '../../../src/features/staff/server/levels';
import {
  clearRestriction,
  isRestricted,
  readRestrictions,
  removeGrant,
  resetStaffCaches,
  setGrant,
  setRestriction,
  updateSiteSettings,
} from '../../../src/features/staff/server/store';

const guild = '123456789012345678';
const modRole = '234567890123456781';
const adminRole = '234567890123456782';
const ownerRole = '234567890123456783';
const user = '345678901234567890';
const session: DashboardSession = { user: { id: user }, guildId: guild, roleIds: [], expiresAt: Date.now() + 60_000 };
const roles = (list: string[]) => vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ roles: list })));

beforeEach(() => {
  mocks.env.mockReturnValue({
    DISCORD_GUILD_ID: guild,
    DISCORD_BOT_TOKEN: 'fixture-token',
    MODERATOR_DISCORD_ROLE_IDS: modRole,
    ADMINISTRATOR_DISCORD_ROLE_IDS: adminRole,
    OWNER_DISCORD_ROLE_IDS: ownerRole,
  });
  resetStaffCaches();
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await removeGrant(user);
  await clearRestriction(user);
  await updateSiteSettings(() => ({}));
});

describe('staff tiers', () => {
  it('ranks owner > admin > moderator > member', () => {
    expect(atLeast('owner', 'admin')).toBe(true);
    expect(atLeast('admin', 'moderator')).toBe(true);
    expect(atLeast('moderator', 'admin')).toBe(false);
    expect(atLeast('member', 'moderator')).toBe(false);
  });

  it('lets staff act only on lower tiers and never on owners', () => {
    expect(canActOn('moderator', 'member')).toBe(true);
    expect(canActOn('moderator', 'moderator')).toBe(false);
    expect(canActOn('admin', 'moderator')).toBe(true);
    expect(canActOn('owner', 'admin')).toBe(true);
    expect(canActOn('owner', 'owner')).toBe(false);
    expect(canActOn('member', 'member')).toBe(false);
  });

  it('reads each tier from fresh Discord roles, highest first', async () => {
    roles([modRole]);
    expect(await staffLevel(session)).toBe('moderator');
    roles([modRole, adminRole]);
    expect(await staffLevel(session)).toBe('admin');
    roles([ownerRole]);
    expect(await staffLevel(session)).toBe('owner');
    roles([]);
    expect(await staffLevel({ ...session, roleIds: [adminRole] })).toBe('member');
  });

  it('makes configured owner user ids owners without a role, but only for the configured guild', async () => {
    mocks.env.mockReturnValue({
      DISCORD_GUILD_ID: guild,
      DISCORD_BOT_TOKEN: 'fixture-token',
      OWNER_DISCORD_USER_IDS: user,
    });
    roles([]);
    expect(await staffLevel(session)).toBe('owner');
    expect(await staffLevel({ ...session, guildId: '999999999999999999' })).toBe('member');
  });

  it('honours a dashboard grant only while Discord confirms membership', async () => {
    await setGrant(user, 'admin', '111111111111111111');
    roles([]);
    expect(await staffLevel(session)).toBe('admin');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 404 })));
    expect(await staffLevel(session)).toBe('member');
    await removeGrant(user);
    roles([]);
    expect(await staffLevel(session)).toBe('member');
  });

  it('takes staff tools from everyone below owner during a lockdown', async () => {
    await updateSiteSettings(() => ({ lockdown: { reason: 'test', by: user, at: Date.now() } }));
    roles([adminRole]);
    expect(await staffLevel(session)).toBe('admin');
    expect(await effectiveStaffLevel(session)).toBe('member');
    expect(await staffMenuLevel({ ...session, roleIds: [adminRole] })).toBe('member');
    roles([ownerRole]);
    expect(await effectiveStaffLevel(session)).toBe('owner');
  });

  it('shows the menu from session roles without calling Discord', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await staffMenuLevel({ ...session, roleIds: [modRole] })).toBe('moderator');
    expect(await staffMenuLevel(null)).toBe('member');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('restrictions', () => {
  it('keeps a member out until a timeout ends, and bans until lifted', async () => {
    await setRestriction(user, {
      kind: 'timeout',
      reason: 'spam',
      by: '1',
      at: Date.now(),
      until: Date.now() + 60_000,
    });
    expect(await isRestricted(user)).toBe(true);
    await setRestriction(user, { kind: 'timeout', reason: 'spam', by: '1', at: Date.now(), until: Date.now() - 1 });
    expect(await isRestricted(user)).toBe(false);
    expect(await readRestrictions()).toEqual({});
    await setRestriction(user, { kind: 'ban', reason: 'cheating', by: '1', at: Date.now() });
    expect(await isRestricted(user)).toBe(true);
    await clearRestriction(user);
    expect(await isRestricted(user)).toBe(false);
  });

  it('treats only live restrictions and announcements as active', () => {
    expect(restrictionActive({ kind: 'ban', reason: 'x', by: '1', at: 0 })).toBe(true);
    expect(restrictionActive({ kind: 'timeout', reason: 'x', by: '1', at: 0, until: 1 })).toBe(false);
    expect(liveAnnouncement({ announcement: { text: 'Hi', tone: 'info', by: '1', at: 0, until: 1 } })).toBeNull();
    expect(liveAnnouncement({ announcement: { text: 'Hi', tone: 'info', by: '1', at: 0 } })?.text).toBe('Hi');
  });

  it('limits moderators to moderation and member-action audit events', () => {
    expect(moderatorMayRead('staff.member_timeout')).toBe(true);
    expect(moderatorMayRead('moderation.case_closed')).toBe(true);
    expect(moderatorMayRead('auth.login')).toBe(false);
    expect(moderatorMayRead('staff.grant')).toBe(false);
  });
});
