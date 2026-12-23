import { describe, expect, it } from 'vitest';
import {
  isNavigationActive,
  NAVIGATION_ITEMS,
  navigationFor,
  staffNavigationFlags,
  navigationItemFor,
  needsDocumentNavigation,
  resolveNavigationItems,
  sidebarLinks,
  type NavigationItem,
} from '../../../src/components/navigation/nav-config';

/** Every real destination in the tree, in order and without duplicates. */
function navigationLinks(items: readonly NavigationItem[]): readonly NavigationItem[] {
  const links = new Map<string, NavigationItem>();
  for (const item of items) {
    if (item.href) links.set(item.href, item);
    if (item.children) for (const child of navigationLinks(item.children)) links.set(child.href!, child);
  }
  return [...links.values()];
}

describe('unified navigation configuration', () => {
  it('resolves feature shortcuts through nested destinations and existing permissions', () => {
    expect(navigationItemFor('storage')?.href).toBe('/storage');
    expect(navigationItemFor('holdings')?.href).toBe('/holdings');
    expect(navigationItemFor('my-guild')?.href).toBe('/guild');
    expect(navigationItemFor('administration')).toBeUndefined();
    expect(navigationItemFor('unknown-shortcut')).toBeUndefined();
  });
  it('reloads documents only when entering or leaving a route with a distinct document policy', () => {
    expect(needsDocumentNavigation('/portal', '/status')).toBe(true);
    expect(needsDocumentNavigation('/status', '/portal')).toBe(true);
    expect(needsDocumentNavigation('/status', '/')).toBe(true);
    expect(needsDocumentNavigation('/portal', '/character')).toBe(false);
  });
  it('has no Home entry: the Portal is the site root', () => {
    const [first] = navigationFor();
    expect(first).toMatchObject({ id: 'portal', href: '/' });
    expect(navigationLinks(navigationFor()).filter((item) => item.href === '/')).toHaveLength(1);
    expect(navigationLinks(navigationFor()).some((item) => item.label === 'Home')).toBe(false);
  });
  it('shows every map as one Live map entry that stays lit on each map', () => {
    const live = navigationLinks(navigationFor()).find((item) => item.id === 'map-live')!;
    expect(live).toMatchObject({ label: 'Live map', href: '/map/hagga-basin' });
    for (const route of [
      '/map/hagga-basin',
      '/map/deep-desert',
      '/map/polar-sink',
      '/map/arrakeen',
      '/map/harko-village',
    ])
      expect(isNavigationActive(route, live), route).toBe(true);
    expect(isNavigationActive('/market', live)).toBe(false);
  });
  it('keeps Service status and Server config inside the Server category rather than top-level destinations', () => {
    const items = navigationFor();
    const server = items.find((item) => item.id === 'server')!;
    expect(items.some((item) => item.href === '/status')).toBe(false);
    expect(items.some((item) => item.id === 'more')).toBe(false);
    expect(navigationLinks(server.children!).map((item) => item.href)).toEqual([
      '/server-config',
      '/changelog',
      '/roadmap',
      '/status',
    ]);
    expect(isNavigationActive('/status', server)).toBe(true);
  });
  it('gives the sidebar one link per group, with the group pages as tabs', () => {
    const links = (id: string) => sidebarLinks(navigationFor().find((item) => item.id === id)!);
    expect(links('assets').map((item) => [item.label, item.href])).toEqual([
      ['Base Info', '/holdings'],
      ['Fleet', '/vehicles'],
      ['Bank', '/bank'],
    ]);
    expect(links('assets')[0].children!.map((item) => item.label)).toEqual([
      'Holdings',
      'Base upkeep',
      'Base Storage',
      'Base backups',
    ]);
    expect(links('world').map((item) => item.label)).toEqual(['Live map', 'Market', 'Base Marketplace']);
    expect(links('leaderboards').map((item) => item.label)).toEqual(['Rankings']);
  });
  it('gives every dropdown the same titled-group structure', () => {
    for (const item of navigationFor().filter((entry) => entry.children)) {
      expect(item.children!.length, item.id).toBeGreaterThanOrEqual(1);
      for (const group of item.children!) {
        expect(group.href, `${item.id}/${group.id}`).toBeUndefined();
        expect(group.children?.length, `${item.id}/${group.id}`).toBeGreaterThan(0);
      }
    }
  });
  it('keeps every real destination in one ordered, deduplicated inventory', () => {
    const links = navigationLinks(navigationFor());
    expect(links.map((item) => item.href)).toEqual([
      '/',
      '/holdings',
      '/upkeep',
      '/storage',
      '/base-backups',
      '/vehicles',
      '/expeditions',
      '/bank',
      '/map/hagga-basin',
      '/market',
      '/bases',
      '/guilds',
      '/guild',
      '/chat',
      '/announcements',
      '/jobs',
      '/awards',
      '/help',
      '/reports',
      '/week',
      '/builds',
      '/loans',
      '/tournaments',
      '/clips',
      '/gallery',
      '/streaming',
      '/events',
      '/calendar',
      '/seasons',
      '/advent',
      '/unwrapped',
      '/server-config',
      '/changelog',
      '/roadmap',
      '/status',
      '/solaris',
      '/dungeons',
      '/pvp',
      '/playtime',
      '/processed-ice',
      '/builders',
      '/hall-of-fame',
      '/casino/games/emperors-hand',
      '/casino/games/spice-wheel',
      '/casino/games/fate-of-arrakis',
      '/casino/games/spice-harvest',
      '/casino/games/ornithopter-run',
      '/casino/games/great-houses',
      '/casino',
      '/casino/wallet',
      '/casino/history',
      '/casino/fairness',
      '/casino/rules',
      '/character',
      '/progression',
      '/achievements',
      '/tasks',
      '/activity-views',
      '/privacy',
      '/personal-data',
      '/sessions',
    ]);
    expect(new Set(links.map((item) => item.href)).size).toBe(links.length);
    expect(NAVIGATION_ITEMS.map((item) => item.order)).toEqual([10, 30, 40, 50, 55, 60, 70, 80, 90]);
  });

  it('shows the Staff section only for the matching staff tier', () => {
    const staff = (level: 'member' | 'moderator' | 'admin' | 'owner') =>
      navigationFor({ featureFlags: staffNavigationFlags(level) })
        .find((item) => item.id === 'staff')
        ?.children?.map((group) => group.id);
    expect(staff('member')).toBeUndefined();
    expect(staff('moderator')).toEqual(['staff-moderation']);
    expect(staff('admin')).toEqual(['staff-moderation', 'staff-administration']);
    expect(staff('owner')).toEqual(['staff-moderation', 'staff-administration', 'staff-owner']);
  });

  it('keeps the top row to a short list of grouped categories', () => {
    expect(navigationFor().map((item) => item.label)).toEqual([
      'Portal',
      'Assets',
      'World',
      'Community',
      'Server',
      'Leaderboards',
      'Casino',
      'Personal',
    ]);
  });

  it('has no administration destination at all', () => {
    expect(
      navigationLinks(navigationFor())
        .map((item) => item.href)
        .join(' '),
    ).not.toContain('admin');
  });

  it('supports nested feature flags and dynamic badges by stable ID', () => {
    const source = [
      {
        id: 'group',
        label: 'Group',
        order: 10,
        children: [{ id: 'flagged', label: 'Flagged', href: '/flagged', featureFlag: 'preview', order: 10 }],
      },
    ];
    expect(resolveNavigationItems(source, { featureFlags: { preview: false } })).toEqual([]);
    expect(
      resolveNavigationItems(source, { featureFlags: { preview: true }, badges: { flagged: 'New' } })[0].children?.[0]
        .badge,
    ).toBe('New');
    expect(navigationFor({ badges: { community: '2' } }).find((item) => item.id === 'community')?.badge).toBe('2');
  });

  it('marks parents and children active for nested and dynamic routes', () => {
    const world = NAVIGATION_ITEMS.find((item) => item.id === 'world')!;
    const assets = NAVIGATION_ITEMS.find((item) => item.id === 'assets')!;
    const leaderboards = NAVIGATION_ITEMS.find((item) => item.id === 'leaderboards')!;
    expect(isNavigationActive('/bases/community-base', world)).toBe(true);
    expect(isNavigationActive('/bases/upload', world)).toBe(true);
    expect(isNavigationActive('/map/polar-sink', world)).toBe(true);
    expect(isNavigationActive('/holdings', assets)).toBe(true);
    expect(isNavigationActive('/upkeep', assets)).toBe(true);
    expect(isNavigationActive('/upkeep', world)).toBe(false);
    expect(isNavigationActive('/pvp', leaderboards)).toBe(true);
    expect(isNavigationActive('/market', assets)).toBe(false);
  });
});
