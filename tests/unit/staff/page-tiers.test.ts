import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

/*
 * #173 owner-chosen staff page tiers: the catalog, its storage in site settings, the page/API gates and the menu.
 * Discord roles come from a stubbed fetch, as in staff.test.ts; the store runs on its in-memory fallback.
 */
const mocks = vi.hoisted(() => ({
  env: vi.fn(() => ({ LOG_LEVEL: 'INFO' }) as Record<string, string>),
  session: vi.fn(),
  limit: vi.fn(async () => ({ allowed: true, storageUnavailable: false })),
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: mocks.env }));
vi.mock('../../../src/server/http', async (original) => ({
  ...(await original<typeof import('../../../src/server/http')>()),
  requireApiSession: mocks.session,
}));
vi.mock('../../../src/features/auth/server/session', () => ({
  currentSessionId: async () => 'session-1',
  requireSession: mocks.session,
}));
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.limit }));

import { staffNavigationFlags, navigationFor } from '../../../src/components/navigation/nav-config';
import { canOpenPage, cleanPageTiers, isStaffPageId, pageTier, STAFF_PAGES } from '../../../src/features/staff/pages';
import { requireStaffPageApi } from '../../../src/features/staff/server/access';
import { staffMenuPages } from '../../../src/features/staff/server/levels';
import { staffPageGate, staffPageGateFor } from '../../../src/features/staff/server/page-gate';
import { readSiteSettings, resetStaffCaches, updateSiteSettings } from '../../../src/features/staff/server/store';

const guild = '123456789012345678';
const modRole = '234567890123456781';
const adminRole = '234567890123456782';
const ownerRole = '234567890123456783';
const user = '345678901234567890';
const session: DashboardSession = { user: { id: user }, guildId: guild, roleIds: [], expiresAt: Date.now() + 60_000 };
// A new Response per call: the gates below read Discord more than once per test.
const roles = (list: string[]) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ roles: list })),
  );

beforeEach(() => {
  mocks.env.mockReturnValue({
    DISCORD_GUILD_ID: guild,
    DISCORD_BOT_TOKEN: 'fixture-token',
    MODERATOR_DISCORD_ROLE_IDS: modRole,
    ADMINISTRATOR_DISCORD_ROLE_IDS: adminRole,
    OWNER_DISCORD_ROLE_IDS: ownerRole,
  });
  mocks.session.mockResolvedValue(session);
  resetStaffCaches();
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await updateSiteSettings(() => ({}));
});

function pageFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? pageFiles(full) : name === 'page.tsx' ? [full] : [];
  });
}

describe('staff page catalog', () => {
  it('lists every /mod and /admin page, each gated by its own id, and never an owner page', () => {
    const root = 'src/app/(workspace)';
    const routes = [...pageFiles(path.join(root, 'mod')), ...pageFiles(path.join(root, 'admin'))];
    const paths = routes.map((file) => '/' + path.relative(root, path.dirname(file)).split(path.sep).join('/'));
    expect(STAFF_PAGES.map((page) => page.path).sort()).toEqual(paths.sort());
    for (const page of STAFF_PAGES) {
      const file = path.join(root, page.path.slice(1), 'page.tsx');
      expect(existsSync(file), page.path).toBe(true);
      expect(readFileSync(file, 'utf8'), page.path).toContain(`'${page.id}')`);
      expect(page.path.startsWith('/owner')).toBe(false);
    }
    expect(new Set(STAFF_PAGES.map((page) => page.id)).size).toBe(STAFF_PAGES.length);
  });

  it('keeps the tiers the pages had before when nothing is chosen', () => {
    expect(pageTier('mod-members', undefined)).toBe('moderator');
    expect(pageTier('admin-events', {})).toBe('admin');
    expect(canOpenPage('moderator', 'admin-events', {})).toBe(false);
    expect(canOpenPage('moderator', 'admin-events', { 'admin-events': 'moderator' })).toBe(true);
    expect(canOpenPage('admin', 'mod-members', { 'mod-members': 'owner' })).toBe(false);
    // Owners pass every page whatever is chosen.
    for (const page of STAFF_PAGES) expect(canOpenPage('owner', page.id, { [page.id]: 'owner' })).toBe(true);
    expect(canOpenPage('member', 'mod', { mod: 'moderator' })).toBe(false);
  });

  it('cleans stored choices: unknown pages, bad tiers, member and defaults are dropped', () => {
    expect(
      cleanPageTiers({
        'admin-events': 'moderator',
        'mod-members': 'admin',
        'admin-site': 'admin',
        owner: 'moderator',
        'admin-bot': 'member',
        'admin-rules': 'root',
        mod: 7,
      }),
    ).toEqual({ 'admin-events': 'moderator', 'mod-members': 'admin' });
    expect(cleanPageTiers(null)).toEqual({});
    expect(cleanPageTiers(['moderator'])).toEqual({});
    expect(isStaffPageId('owner-staff')).toBe(false);
    expect(isStaffPageId('admin-bot')).toBe(true);
  });
});

describe('page tier storage', () => {
  it('keeps the choices in site settings next to the other switches', async () => {
    await updateSiteSettings(() => ({
      requireTwoStep: true,
      pageTiers: { 'admin-events': 'moderator', 'admin-site': 'admin', nope: 'owner' } as never,
    }));
    resetStaffCaches();
    expect(await readSiteSettings({ fresh: true })).toEqual({
      requireTwoStep: true,
      pageTiers: { 'admin-events': 'moderator' },
    });
    await updateSiteSettings((current) => ({ ...current, pageTiers: { 'admin-site': 'admin' } }));
    expect((await readSiteSettings({ fresh: true })).pageTiers).toBeUndefined();
  });
});

describe('page and API gates', () => {
  it('opens a lowered page and its API to moderators, without a restart', async () => {
    roles([modRole]);
    expect(await staffPageGateFor('admin-events')).toHaveProperty('denied');
    await expect(requireStaffPageApi('admin-events')).rejects.toMatchObject({
      statusCode: 403,
      code: 'ADMIN_REQUIRED',
    });
    await updateSiteSettings(() => ({ pageTiers: { 'admin-events': 'moderator' } }));
    expect(await staffPageGateFor('admin-events')).toMatchObject({ level: 'moderator' });
    await expect(requireStaffPageApi('admin-events')).resolves.toMatchObject({ level: 'moderator' });
  });

  it('closes a raised page and its API to the tiers below', async () => {
    await updateSiteSettings(() => ({ pageTiers: { 'mod-members': 'owner' } }));
    roles([adminRole]);
    expect(await staffPageGateFor('mod-members')).toHaveProperty('denied');
    await expect(requireStaffPageApi('mod-members')).rejects.toMatchObject({ code: 'OWNER_REQUIRED' });
    roles([ownerRole]);
    expect(await staffPageGateFor('mod-members')).toMatchObject({ level: 'owner' });
    await expect(requireStaffPageApi('mod-members')).resolves.toMatchObject({ level: 'owner' });
  });

  it('never lets a choice lock owners out of the owner pages', async () => {
    await updateSiteSettings(() => ({
      pageTiers: Object.fromEntries(STAFF_PAGES.map((page) => [page.id, 'owner'])),
    }));
    roles([ownerRole]);
    expect(await staffPageGate('owner')).toMatchObject({ level: 'owner' });
    for (const page of STAFF_PAGES) expect(await staffPageGateFor(page.id)).toMatchObject({ level: 'owner' });
  });

  it('still applies the lockdown to a lowered page', async () => {
    await updateSiteSettings(() => ({
      pageTiers: { 'admin-events': 'moderator' },
      lockdown: { reason: 'test', by: user, at: Date.now() },
    }));
    roles([modRole]);
    expect(await staffPageGateFor('admin-events')).toHaveProperty('denied');
    await expect(requireStaffPageApi('admin-events')).rejects.toMatchObject({ code: 'STAFF_LOCKDOWN' });
  });
});

describe('Staff menu', () => {
  it('shows exactly the pages the tier opens', async () => {
    await updateSiteSettings(() => ({ pageTiers: { 'admin-events': 'moderator', 'mod-members': 'admin' } }));
    expect(await staffMenuPages('member')).toBeUndefined();
    const pages = await staffMenuPages('moderator');
    expect(pages).toMatchObject({ '/mod': true, '/mod/members': false, '/admin/events': true, '/admin': false });

    const hrefs = (items: ReturnType<typeof navigationFor>): string[] =>
      items.flatMap((item) => [...(item.href ? [item.href] : []), ...hrefs(item.children ?? [])]);
    const shown = hrefs(navigationFor({ featureFlags: staffNavigationFlags('moderator', pages) }));
    expect(shown).toContain('/admin/events');
    expect(shown).toContain('/mod');
    expect(shown).toContain('/moderation');
    expect(shown).not.toContain('/mod/members');
    expect(shown).not.toContain('/admin');
    expect(shown).not.toContain('/owner');
  });

  it('keeps the old menu when no choices are passed', () => {
    const hrefs = (items: ReturnType<typeof navigationFor>): string[] =>
      items.flatMap((item) => [...(item.href ? [item.href] : []), ...hrefs(item.children ?? [])]);
    const moderator = hrefs(navigationFor({ featureFlags: staffNavigationFlags('moderator') }));
    expect(moderator).toContain('/mod/members');
    expect(moderator.some((href) => href.startsWith('/admin'))).toBe(false);
    const admin = hrefs(navigationFor({ featureFlags: staffNavigationFlags('admin') }));
    for (const page of STAFF_PAGES) expect(admin).toContain(page.path);
    expect(
      hrefs(navigationFor({ featureFlags: staffNavigationFlags('member') })).some((h) => /^\/(mod|admin)/.test(h)),
    ).toBe(false);
  });
});
