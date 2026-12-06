export type NavigationIcon =
  | 'assets'
  | 'bases'
  | 'calendar'
  | 'casino'
  | 'character'
  | 'chat'
  | 'changelog'
  | 'events'
  | 'gift'
  | 'guilds'
  | 'help'
  | 'holdings'
  | 'home'
  | 'map'
  | 'market'
  | 'more'
  | 'portal'
  | 'preview'
  | 'privacy'
  | 'report'
  | 'roadmap'
  | 'storage'
  | 'status'
  | 'trophy'
  | 'upload'
  | 'vehicles';

export interface NavigationItem {
  readonly id: string;
  readonly label: string;
  readonly href?: string;
  readonly exact?: boolean;
  readonly icon?: NavigationIcon;
  readonly description?: string;
  readonly children?: readonly NavigationItem[];
  readonly featureFlag?: string;
  readonly badge?: string;
  readonly order: number;
  readonly align?: 'left' | 'right';
  readonly tabletOverflow?: boolean;
  /** Use a document load when crossing routes with a distinct document security policy. */
  readonly documentNavigation?: boolean;
}

export type NavigationVisibility = {
  readonly featureFlags?: Readonly<Record<string, boolean>>;
  readonly badges?: Readonly<Record<string, string>>;
};

export const SIGN_IN_HREF = '/login';

/** The casino keeps its own two-column layout: games on one side, the account on the other. */
const CASINO_GROUPS: readonly NavigationItem[] = [
  {
    id: 'casino-games',
    label: 'Games',
    icon: 'casino',
    order: 10,
    children: [
      {
        id: 'casino-game-emperors-hand',
        label: "The Emperor's Hand",
        href: '/casino/games/emperors-hand',
        icon: 'casino',
        description: 'Blackjack with real Solaris.',
        order: 10,
      },
      {
        id: 'casino-game-spice-wheel',
        label: 'The Spice Wheel',
        href: '/casino/games/spice-wheel',
        icon: 'casino',
        description: 'Roulette with real Solaris.',
        order: 20,
      },
      {
        id: 'casino-game-fate-of-arrakis',
        label: 'Fate of Arrakis',
        href: '/casino/games/fate-of-arrakis',
        icon: 'casino',
        description: 'Dice with real Solaris.',
        order: 30,
      },
      {
        id: 'casino-game-spice-harvest',
        label: 'Spice Harvest',
        href: '/casino/games/spice-harvest',
        icon: 'casino',
        description: 'Mines with real Solaris.',
        order: 40,
      },
      {
        id: 'casino-game-ornithopter-run',
        label: 'Ornithopter Run',
        href: '/casino/games/ornithopter-run',
        icon: 'casino',
        description: 'Crash with real Solaris.',
        order: 50,
      },
      {
        id: 'casino-game-great-houses',
        label: 'The Great Houses',
        href: '/casino/games/great-houses',
        icon: 'casino',
        description: 'Coin flip with real Solaris.',
        order: 60,
      },
    ],
  },
  {
    id: 'casino-account',
    label: 'Your account',
    icon: 'holdings',
    order: 20,
    children: [
      {
        id: 'casino-overview',
        label: 'Overview',
        href: '/casino',
        exact: true,
        icon: 'casino',
        description: 'Lobby, wallet summary, and recent play.',
        order: 10,
      },
      {
        id: 'casino-wallet',
        label: 'Wallet',
        href: '/casino/wallet',
        icon: 'holdings',
        description: 'Deposits, withdrawals, ledger history, and breaks.',
        order: 20,
      },
      {
        id: 'casino-history',
        label: 'Game history',
        href: '/casino/history',
        icon: 'changelog',
        description: 'Your recent rounds and results.',
        order: 30,
      },
      {
        id: 'casino-fairness',
        label: 'Fairness',
        href: '/casino/fairness',
        icon: 'preview',
        description: 'Seeds, commitments, and round verification.',
        order: 40,
      },
      {
        id: 'casino-rules',
        label: 'Rules & help',
        href: '/casino/rules',
        icon: 'portal',
        description: 'How each game works and what the odds are.',
        order: 50,
      },
    ],
  },
];

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  // Every dropdown uses the same layout: an intro panel plus titled groups of destinations.
  // Keep the top row short: a new page joins the group it belongs to instead of adding another top-level entry.
  // Home is the public landing page (`src/app/page.tsx`). `exact` keeps it from lighting up on every route.
  {
    id: 'home',
    label: 'Home',
    href: '/',
    exact: true,
    icon: 'home',
    description: 'The Arrakis Control landing page.',
    order: 5,
  },
  { id: 'portal', label: 'Portal', href: '/portal', icon: 'portal', order: 10 },
  {
    id: 'assets',
    label: 'Assets',
    icon: 'assets',
    description: 'Your bases, vehicles, storage and expeditions.',
    order: 30,
    children: [
      {
        id: 'assets-holdings',
        label: 'Bases',
        icon: 'holdings',
        order: 10,
        children: [
          {
            id: 'holdings',
            label: 'Holdings',
            href: '/holdings',
            exact: true,
            icon: 'holdings',
            description: 'Owned and shared bases, access, and details.',
            order: 10,
          },
          {
            id: 'upkeep',
            label: 'Base upkeep',
            href: '/upkeep',
            icon: 'holdings',
            description: 'Water, power and supply alerts, checklists and reminders.',
            order: 20,
          },
          {
            id: 'storage',
            label: 'Base Storage',
            href: '/storage',
            icon: 'storage',
            description: 'Browse containers and their contents.',
            order: 30,
          },
          {
            id: 'holdings-preview',
            label: '3D preview',
            href: '/holdings/preview',
            icon: 'preview',
            description: 'Inspect your owned bases in the interactive renderer.',
            order: 40,
          },
        ],
      },
      {
        id: 'assets-fleet',
        label: 'Fleet',
        icon: 'vehicles',
        order: 20,
        children: [
          {
            id: 'vehicles',
            label: 'Vehicles',
            href: '/vehicles',
            icon: 'vehicles',
            description: 'Owned and shared vehicles, fuel, and cargo.',
            order: 10,
          },
          {
            id: 'expeditions',
            label: 'Expeditions',
            href: '/expeditions',
            icon: 'map',
            description: 'Bookmarks, routes, scouting notes, departure checks and rescue cards.',
            order: 20,
          },
        ],
      },
    ],
  },
  {
    id: 'world',
    label: 'World',
    icon: 'map',
    description: 'Live maps, the market and shared base layouts.',
    order: 40,
    children: [
      {
        id: 'maps-worlds',
        label: 'Maps',
        icon: 'map',
        order: 10,
        children: [
          {
            id: 'map-hagga-basin',
            label: 'Hagga Basin',
            href: '/map/hagga-basin',
            icon: 'map',
            description: 'The home basin: players, bases, vehicles and points of interest.',
            order: 10,
          },
          {
            id: 'map-deep-desert',
            label: 'Deep Desert',
            href: '/map/deep-desert',
            icon: 'map',
            description: 'The shifting expanse beyond the Shield Wall, with its sector grid.',
            order: 20,
          },
          {
            id: 'map-polar-sink',
            label: 'Polar Sink',
            href: '/map/polar-sink',
            icon: 'map',
            description: 'The frozen south from game update 1.6.0, with its ice shelf and regions.',
            order: 25,
          },
          {
            id: 'map-arrakeen',
            label: 'Arrakeen',
            href: '/map/arrakeen',
            icon: 'map',
            description: 'Your position in Arrakeen.',
            order: 30,
          },
          {
            id: 'map-harko-village',
            label: 'Harko Village',
            href: '/map/harko-village',
            icon: 'map',
            description: 'Your position in Harko Village.',
            order: 40,
          },
        ],
      },
      {
        id: 'world-trade',
        label: 'Trade & blueprints',
        icon: 'market',
        order: 20,
        children: [
          {
            id: 'market',
            label: 'Market',
            href: '/market',
            icon: 'market',
            description: 'Buy and sell orders, prices and trade planning.',
            order: 10,
          },
          {
            id: 'base-marketplace',
            label: 'Base Marketplace',
            href: '/bases',
            icon: 'bases',
            description: 'Browse, inspect, and import community layouts.',
            order: 20,
          },
          {
            id: 'base-upload',
            label: 'Share a base',
            href: '/bases/upload',
            icon: 'upload',
            description: 'Upload a blueprint and choose its front view.',
            order: 30,
          },
        ],
      },
    ],
  },
  {
    id: 'community',
    label: 'Community',
    icon: 'guilds',
    description: 'Guilds, events, live chat and server news.',
    order: 50,
    children: [
      {
        id: 'community-guilds',
        label: 'Guilds',
        icon: 'guilds',
        order: 10,
        children: [
          {
            id: 'guild-directory',
            label: 'Guild Directory',
            href: '/guilds',
            icon: 'guilds',
            description: 'Browse recruitment listings and application status.',
            order: 10,
          },
          {
            id: 'my-guild',
            label: 'My Guild',
            href: '/guild',
            icon: 'character',
            description: 'View your roster, applications, settings, and support.',
            order: 20,
          },
        ],
      },
      {
        id: 'community-social',
        label: 'Chat & help',
        icon: 'chat',
        order: 20,
        children: [
          {
            id: 'chat',
            label: 'Live Chat',
            href: '/chat',
            icon: 'chat',
            description: 'Talk with players in the game server chat.',
            order: 10,
          },
          {
            id: 'community-assistance',
            label: 'Player assistance',
            href: '/help',
            icon: 'help',
            description: 'Request guidance or volunteer to help another player.',
            order: 20,
          },
          {
            id: 'personal-reports',
            label: 'My reports',
            href: '/reports',
            icon: 'report',
            description: 'Submit a player report and review its status.',
            order: 30,
          },
        ],
      },
      {
        id: 'community-play',
        label: 'Events & seasons',
        icon: 'calendar',
        order: 30,
        children: [
          {
            id: 'community-events',
            label: 'Community events',
            href: '/events',
            icon: 'events',
            description: 'Community competitions, event details, and prizes.',
            order: 10,
          },
          {
            id: 'community-calendar',
            label: 'Community calendar',
            href: '/calendar',
            icon: 'calendar',
            description: 'Events, your commitments, and queued restarts.',
            order: 20,
          },
          {
            id: 'community-seasons',
            label: 'Community season',
            href: '/seasons',
            icon: 'events',
            description: 'Free challenges, seasonal recognition and your reward track.',
            order: 30,
          },
          {
            id: 'community-advent',
            label: 'Advent calendar',
            href: '/advent',
            icon: 'gift',
            description: 'A free in-game gift behind every door, December 1 to 25.',
            order: 40,
          },
          {
            id: 'community-unwrapped',
            label: 'Unwrapped',
            href: '/unwrapped',
            icon: 'gift',
            description: 'The year in review: what the server built and ran, and your own highlights.',
            order: 50,
          },
        ],
      },
      {
        id: 'community-updates',
        label: 'News & status',
        icon: 'changelog',
        order: 40,
        children: [
          {
            id: 'changelog',
            label: 'Changelog',
            href: '/changelog',
            icon: 'changelog',
            description: 'Release notes and dashboard improvements.',
            order: 10,
          },
          {
            id: 'roadmap',
            label: 'Roadmap',
            href: '/roadmap',
            icon: 'roadmap',
            description: 'Planned, in-progress and released dashboard and bot features.',
            order: 20,
          },
          {
            id: 'service-status',
            label: 'Service status',
            href: '/status',
            icon: 'status',
            documentNavigation: true,
            description: 'Hosting uptime, incidents, and service availability.',
            order: 30,
          },
        ],
      },
    ],
  },
  {
    id: 'leaderboards',
    label: 'Leaderboards',
    icon: 'trophy',
    description: 'Server rankings and past weekly race winners.',
    order: 60,
    children: [
      {
        id: 'leaderboards-rankings',
        label: 'Rankings',
        icon: 'trophy',
        order: 10,
        children: [
          {
            id: 'community-solaris',
            label: 'Solaris',
            href: '/solaris',
            icon: 'trophy',
            description: 'The wealthiest characters by Solaris on hand, plus where you rank.',
            order: 10,
          },
          {
            id: 'community-dungeons',
            label: 'Dungeon runs',
            href: '/dungeons',
            icon: 'trophy',
            description: 'Fastest dungeon runs by dungeon and difficulty, plus your own records.',
            order: 20,
          },
          {
            id: 'community-pvp',
            label: 'PvP',
            href: '/pvp',
            icon: 'trophy',
            description: 'Players ranked by PvP kills, with deaths and K/D ratio.',
            order: 30,
          },
          {
            id: 'community-playtime',
            label: 'Playtime',
            href: '/playtime',
            icon: 'trophy',
            description: 'Characters ranked by total time played on this server.',
            order: 40,
          },
          {
            id: 'community-ice',
            label: 'Processed Ice',
            href: '/processed-ice',
            icon: 'trophy',
            description: 'Characters ranked by Processed Ice, carried and stored in their bases.',
            order: 42,
          },
          {
            id: 'community-builders',
            label: 'Base builders',
            href: '/builders',
            icon: 'trophy',
            description: 'Top base builders by building pieces across the bases they own.',
            order: 44,
          },
          {
            id: 'community-hall-of-fame',
            label: 'Hall of fame',
            href: '/hall-of-fame',
            icon: 'trophy',
            description: 'Past weekly race winners and the most weekly wins.',
            order: 50,
          },
        ],
      },
    ],
  },
  {
    id: 'casino',
    label: 'Casino',
    icon: 'casino',
    description: 'The Solaris Exchange: six games played with real Solaris.',
    order: 70,
    children: CASINO_GROUPS,
  },
  {
    id: 'personal',
    label: 'Personal',
    icon: 'character',
    description: 'Your character, plans, saved views and privacy controls.',
    order: 80,
    align: 'right',
    children: [
      {
        id: 'personal-profile',
        label: 'Profile',
        icon: 'character',
        order: 10,
        children: [
          {
            id: 'character',
            label: 'Character',
            href: '/character',
            icon: 'character',
            description: 'Stats, gear, survival and PvP records for your character.',
            order: 10,
          },
          {
            id: 'personal-progression',
            label: 'Progression',
            href: '/progression',
            icon: 'character',
            description: 'Goals, skill builds, journey pins, journal and notebook for your character.',
            order: 20,
          },
          {
            id: 'personal-tasks',
            label: 'Personal tasks',
            href: '/tasks',
            icon: 'portal',
            description: 'Your private task list, projects and goals.',
            order: 30,
          },
          {
            id: 'activity-views',
            label: 'Activity views',
            href: '/activity-views',
            icon: 'portal',
            description: 'Saved widgets, filters and planning context for your activities.',
            order: 40,
          },
        ],
      },
      {
        id: 'personal-privacy',
        label: 'Privacy',
        icon: 'privacy',
        order: 20,
        children: [
          {
            id: 'privacy-center',
            label: 'Privacy center',
            href: '/privacy',
            icon: 'privacy',
            description: 'Control voluntary member sharing and revoke your links.',
            order: 10,
          },
          {
            id: 'personal-data',
            label: 'Personal data',
            href: '/personal-data',
            icon: 'storage',
            description: 'Export or erase your notes, plans, sharing snapshots and progression records.',
            order: 20,
          },
          {
            id: 'personal-sessions',
            label: 'Signed-in devices',
            href: '/sessions',
            icon: 'privacy',
            description: 'See where you are signed in, sign out a device or sign out everywhere.',
            order: 30,
          },
        ],
      },
    ],
  },
] as const;

export const NOTIFICATION_ITEMS: readonly NavigationItem[] = [
  {
    id: 'notification-inbox',
    label: 'Actionable inbox',
    href: '/inbox',
    icon: 'portal',
    description: 'Asset needs, supply follow-ups and operation briefings.',
    order: 0,
  },
  {
    id: 'notification-applications',
    label: 'Guild applications',
    href: '/guilds',
    icon: 'guilds',
    description: 'Check recruitment listings and your application status.',
    order: 10,
  },
] as const;

function permitted(item: NavigationItem, visibility: NavigationVisibility): boolean {
  if (item.featureFlag && !visibility.featureFlags?.[item.featureFlag]) return false;
  return true;
}

/** Resolve visibility, dynamic badges, nested groups, and stable ordering without changing the source configuration. */
export function resolveNavigationItems(
  items: readonly NavigationItem[],
  visibility: NavigationVisibility = {},
): readonly NavigationItem[] {
  return items
    .filter((item) => permitted(item, visibility))
    .map((item) => ({
      ...item,
      badge: visibility.badges?.[item.id] ?? item.badge,
      children: item.children ? resolveNavigationItems(item.children, visibility) : undefined,
    }))
    .filter((item) => item.href || item.children?.length)
    .sort((a, b) => a.order - b.order);
}

export function navigationFor(visibility: NavigationVisibility = {}): readonly NavigationItem[] {
  return resolveNavigationItems(NAVIGATION_ITEMS, visibility);
}

/** Feature shortcuts resolve the same permission-filtered inventory as the topbar. */
export function navigationItemFor(id: string, visibility: NavigationVisibility = {}): NavigationItem | undefined {
  const find = (items: readonly NavigationItem[]): NavigationItem | undefined => {
    for (const item of items) {
      if (item.id === id) return item;
      const child = item.children && find(item.children);
      if (child) return child;
    }
  };
  return find(navigationFor(visibility));
}

export function isNavigationActive(pathname: string, item: NavigationItem): boolean {
  if (item.href && (pathname === item.href || (!item.exact && pathname.startsWith(`${item.href}/`)))) return true;
  return Boolean(item.children?.some((child) => isNavigationActive(pathname, child)));
}

/** A client transition cannot replace the document CSP. Keep those boundaries in the route inventory. */
export function needsDocumentNavigation(pathname: string, href: string): boolean {
  const visit = (items: readonly NavigationItem[]): boolean =>
    items.some(
      (item) =>
        (item.documentNavigation && (isNavigationActive(pathname, item) || isNavigationActive(href, item))) ||
        (item.children && visit(item.children)),
    );
  return visit(NAVIGATION_ITEMS);
}
