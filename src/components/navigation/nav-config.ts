export type NavigationIcon =
  | 'assets'
  | 'bank'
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
  | 'map'
  | 'market'
  | 'more'
  | 'home'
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
  /** Title-only pages: the top-level menu section the page belongs to. */
  readonly sectionId?: string;
  readonly children?: readonly NavigationItem[];
  readonly featureFlag?: string;
  /**
   * Feature switch (#211, `features/staff/feature-switches.ts`) that hides this entry while an administrator has the
   * feature switched off. Unlike `featureFlag`, an entry is shown unless its switch is listed as off.
   */
  readonly switch?: string;
  readonly badge?: string;
  readonly order: number;
  readonly align?: 'left' | 'right';
  readonly tabletOverflow?: boolean;
  /** Use a document load when crossing routes with a distinct document security policy. */
  readonly documentNavigation?: boolean;
  /** A group whose pages the sidebar lists one by one, instead of one link with the pages as tabs. */
  readonly flat?: boolean;
  /** Other routes that light this link up, such as the live maps the Live map page switches between. */
  readonly activeFor?: readonly string[];
}

export type NavigationVisibility = {
  readonly featureFlags?: Readonly<Record<string, boolean>>;
  /** Feature switches that are off right now (#211); entries with one of them as `switch` are hidden. */
  readonly featuresOff?: readonly string[];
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
  { id: 'portal', label: 'Portal', href: '/', icon: 'portal', order: 10 },
  {
    id: 'assets',
    label: 'Assets',
    icon: 'assets',
    description: 'Your bases, vehicles, storage and expeditions.',
    order: 30,
    children: [
      {
        id: 'assets-holdings',
        // One sidebar entry, "Base Info", with Holdings, Base upkeep and Base Storage as tabs (Kenny, 2026-12-08).
        label: 'Base Info',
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
            id: 'base-backups',
            label: 'Base backups',
            href: '/base-backups',
            icon: 'holdings',
            description: "Turn a base download into a base backup for the game's base backup tool.",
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
      {
        id: 'assets-bank',
        label: 'Bank',
        icon: 'bank',
        order: 30,
        switch: 'bank',
        children: [
          {
            id: 'bank',
            label: 'Bank',
            href: '/bank',
            icon: 'bank',
            description: 'Store Solaris and items from your character, and take them back later.',
            order: 10,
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
            // One entry, like the Console: the page's own Map view buttons switch between every map.
            id: 'map-live',
            label: 'Live map',
            href: '/map/hagga-basin',
            activeFor: ['/map/deep-desert', '/map/polar-sink', '/map/arrakeen', '/map/harko-village'],
            icon: 'map',
            description:
              'Hagga Basin, the Deep Desert, Polar Sink, Arrakeen and Harko Village: players, bases, vehicles and points of interest.',
            order: 10,
          },
        ],
      },
      {
        id: 'world-trade',
        label: 'Trade & blueprints',
        icon: 'market',
        // The sidebar lists these two separately: each is its own page with its own tabs.
        flat: true,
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
            id: 'announcements',
            label: 'Announcements',
            href: '/announcements',
            icon: 'chat',
            description: 'News from the people who run this community.',
            order: 12,
          },
          {
            id: 'awards',
            label: 'Community awards',
            href: '/awards',
            icon: 'report',
            description: 'Vote for community awards and see the winners.',
            order: 17,
          },
          {
            id: 'jobs',
            label: 'Jobs board',
            href: '/jobs',
            icon: 'help',
            description: 'Post contracts and crafting orders, or take one on.',
            order: 15,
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
          {
            id: 'builds',
            label: 'Builds',
            href: '/builds',
            icon: 'character',
            description: 'Plan and share gear, skill and vehicle builds.',
            order: 50,
          },
          {
            id: 'loans',
            label: 'Member loans',
            href: '/loans',
            icon: 'report',
            description: 'Record loans between members.',
            order: 51,
          },
          {
            id: 'tournaments',
            label: 'Tournaments',
            href: '/tournaments',
            icon: 'calendar',
            description: 'Sign up and follow the brackets.',
            order: 52,
          },
          {
            id: 'clips',
            label: 'Clips',
            href: '/clips',
            icon: 'chat',
            description: 'Share gameplay clips and vote.',
            order: 53,
          },
          {
            id: 'week',
            label: 'Your week',
            href: '/week',
            icon: 'calendar',
            description: 'What you finished and what is coming up.',
            order: 49,
          },
          {
            id: 'gallery',
            label: 'Event gallery',
            href: '/gallery',
            icon: 'calendar',
            description: 'Pictures from community events.',
            order: 54,
          },
          {
            id: 'streaming',
            label: 'Streaming now',
            href: '/streaming',
            icon: 'chat',
            description: 'Community members who are live on Twitch.',
            order: 55,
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
    ],
  },
  {
    id: 'server',
    label: 'Server',
    icon: 'status',
    description: 'How the server is set up, what changed and whether it is up.',
    order: 55,
    children: [
      {
        id: 'server-settings',
        label: 'Server config',
        icon: 'status',
        order: 10,
        children: [
          {
            id: 'server-config',
            label: 'Server config',
            href: '/server-config',
            icon: 'status',
            description: "The server's live settings and the lines your own game files need.",
            order: 10,
          },
        ],
      },
      {
        id: 'community-updates',
        label: 'News & status',
        icon: 'changelog',
        order: 20,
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
    switch: 'casino',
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
            id: 'personal-achievements',
            label: 'Achievements',
            href: '/achievements',
            icon: 'trophy',
            description: 'PvP, playtime and Discord milestones that pay Solaris into your bank.',
            order: 25,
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
  {
    // Staff backends: shown only to members whose session roles or dashboard grant suggest the tier (a menu hint);
    // every staff page and API call re-checks the tier with Discord. See features/staff.
    id: 'staff',
    label: 'Staff',
    icon: 'report',
    description: 'Moderation, administration and owner tools.',
    order: 90,
    align: 'right',
    featureFlag: 'staff-moderator',
    children: [
      {
        id: 'staff-moderation',
        label: 'Moderation',
        icon: 'report',
        order: 10,
        featureFlag: 'staff-moderator',
        children: [
          {
            id: 'staff-mod-overview',
            label: 'Dashboard',
            href: '/mod',
            featureFlag: 'staff-page:/mod',
            icon: 'report',
            order: 10,
            exact: true,
            description: 'Case queue, restricted members and recent staff actions.',
          },
          {
            id: 'staff-mod-cases',
            label: 'Cases',
            href: '/moderation',
            icon: 'report',
            order: 20,
            exact: true,
            description: 'Player reports: review evidence, assign, decide and close.',
          },
          {
            id: 'staff-mod-marketplace',
            label: 'Marketplace',
            href: '/moderation/marketplace',
            icon: 'bases',
            order: 30,
            description: 'Hide, remove or restore base listings that break the rules.',
          },
          {
            id: 'staff-mod-tickets',
            label: 'Tickets',
            href: '/mod/tickets',
            featureFlag: 'staff-page:/mod/tickets',
            icon: 'chat',
            order: 35,
            description: 'Read and answer support tickets, claim them and close them.',
          },
          {
            id: 'staff-mod-members',
            label: 'Members',
            href: '/mod/members',
            featureFlag: 'staff-page:/mod/members',
            icon: 'guilds',
            order: 40,
            description: 'Look up a member, keep notes, time them out of the dashboard.',
          },
        ],
      },
      {
        id: 'staff-administration',
        label: 'Administration',
        icon: 'status',
        order: 20,
        featureFlag: 'staff-admin',
        children: [
          {
            id: 'staff-admin-overview',
            label: 'Dashboard',
            href: '/admin',
            featureFlag: 'staff-page:/admin',
            icon: 'status',
            order: 10,
            exact: true,
            description: 'Players online, sign-ins, service status and dashboard health.',
          },
          {
            id: 'staff-admin-site',
            label: 'Site controls',
            href: '/admin/site',
            featureFlag: 'staff-page:/admin/site',
            icon: 'status',
            order: 20,
            description: 'A banner on every page, or maintenance mode for the member pages.',
          },
          {
            id: 'staff-admin-audit',
            label: 'Audit log',
            href: '/admin/audit',
            featureFlag: 'staff-page:/admin/audit',
            icon: 'privacy',
            order: 30,
            description: 'Sign-ins, refusals and every staff action, newest first.',
          },
          {
            id: 'staff-admin-health',
            label: 'Health',
            href: '/admin/health',
            featureFlag: 'staff-page:/admin/health',
            icon: 'status',
            order: 40,
            description: 'Live numbers from this dashboard process since it started.',
          },
          {
            id: 'staff-admin-bot',
            label: 'Discord bot',
            href: '/admin/bot',
            featureFlag: 'staff-page:/admin/bot',
            icon: 'status',
            order: 45,
            description: 'Bot status, module switches, panels, announcements and channel settings.',
          },
          {
            id: 'staff-admin-transfers',
            label: 'Transfers',
            href: '/admin/transfers',
            featureFlag: 'staff-page:/admin/transfers',
            icon: 'casino',
            order: 50,
            description: 'Solaris deposits and withdrawals that have not finished.',
          },
          {
            id: 'staff-admin-events',
            label: 'Events',
            href: '/admin/events',
            featureFlag: 'staff-page:/admin/events',
            icon: 'events',
            order: 55,
            description: 'Create community events, record attendance and pay attendance rewards.',
          },
          {
            id: 'staff-admin-rules',
            label: 'Rule book',
            href: '/admin/rules',
            featureFlag: 'staff-page:/admin/rules',
            icon: 'privacy',
            order: 57,
            description: 'Edit the community rules the Discord bot posts, with history and change notices.',
          },
          {
            id: 'staff-admin-prizes',
            label: 'Prizes',
            href: '/admin/prizes',
            featureFlag: 'staff-page:/admin/prizes',
            icon: 'trophy',
            order: 60,
            description: 'Weekly leaderboard prizes the game server did not confirm.',
          },
          {
            id: 'staff-admin-economy',
            label: 'Economy',
            href: '/admin/economy',
            featureFlag: 'staff-page:/admin/economy',
            icon: 'bank',
            order: 62,
            description: 'Solari in circulation and where it comes from and goes, day by day.',
          },
          {
            id: 'staff-admin-base-backups',
            label: 'Base converter',
            href: '/admin/base-backups',
            featureFlag: 'staff-page:/admin/base-backups',
            icon: 'bases',
            order: 70,
            description: 'What the base backup converter knows and where it learns new pieces.',
          },
          {
            id: 'staff-admin-backups',
            label: 'Backups',
            href: '/admin/backups',
            featureFlag: 'staff-page:/admin/backups',
            icon: 'storage',
            order: 80,
            description: 'Scheduled Redis copies of guild, season and marketplace data.',
          },
        ],
      },
      {
        id: 'staff-owner',
        label: 'Owner',
        icon: 'privacy',
        order: 30,
        featureFlag: 'staff-owner',
        children: [
          {
            id: 'staff-owner-overview',
            label: 'Dashboard',
            href: '/owner',
            icon: 'privacy',
            order: 10,
            exact: true,
            description: 'Security checklist, staff roster and integrations.',
          },
          {
            id: 'staff-owner-staff',
            label: 'Staff',
            href: '/owner/staff',
            icon: 'guilds',
            order: 20,
            description: 'Give or take dashboard moderator and administrator access.',
          },
          {
            id: 'staff-owner-security',
            label: 'Security',
            href: '/owner/security',
            icon: 'privacy',
            order: 30,
            description: 'Mandatory two-step for staff, emergency lockdown and audit export.',
          },
          {
            id: 'staff-owner-database',
            label: 'Database',
            href: '/owner/database',
            icon: 'storage',
            order: 40,
            description: "Browse the dashboard's Redis and the bot's PostgreSQL, read-only.",
          },
        ],
      },
    ],
  },
] as const;

/**
 * Pages reached from inside other pages (not from the menu) still get a proper top-bar title: their own name, the
 * menu section they belong to and a one-line description. Never shown as links.
 */
export const TITLE_ONLY_PAGES: readonly NavigationItem[] = [
  {
    id: 'page-landsraad',
    label: 'Landsraad history',
    href: '/landsraad',
    icon: 'roadmap',
    description: 'Past Landsraad terms, the decrees they passed and which house won.',
    order: 0,
    sectionId: 'community',
  },
  {
    id: 'page-casino-game',
    label: 'Game table',
    href: '/casino/games',
    icon: 'casino',
    description: 'Play with your casino balance; every round is provably fair.',
    order: 0,
    sectionId: 'casino',
  },
];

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

/** Staff links whose tier an owner can choose (#173); the same paths as `STAFF_PAGES` in `features/staff/pages.ts`. */
const STAFF_PAGE_LINKS = [
  '/mod',
  '/mod/members',
  '/mod/tickets',
  '/admin',
  '/admin/site',
  '/admin/audit',
  '/admin/health',
  '/admin/bot',
  '/admin/transfers',
  '/admin/events',
  '/admin/rules',
  '/admin/prizes',
  '/admin/economy',
  '/admin/base-backups',
  '/admin/backups',
] as const;

function permitted(item: NavigationItem, visibility: NavigationVisibility): boolean {
  if (item.featureFlag && !visibility.featureFlags?.[item.featureFlag]) return false;
  if (item.switch && visibility.featuresOff?.includes(item.switch)) return false;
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

/** Menu flag of one staff page whose tier an owner can choose (#173). */
const staffPageFlag = (href: string) => `staff-page:${href}`;

/**
 * Menu flags for a staff tier (a hint for which links to show; pages re-check access). `pages` maps each staff page
 * path to whether this viewer's tier opens it under the owner's page-tier choices (#173), computed on the server from
 * the browser-safe catalog in `features/staff/pages.ts`. Without it the built-in defaults apply: moderator pages from
 * moderator up, admin pages from administrator up. The Administration heading shows whenever any of its pages does.
 */
export function staffNavigationFlags(
  level: 'member' | 'moderator' | 'admin' | 'owner',
  pages: Readonly<Record<string, boolean>> = {},
): Record<string, boolean> {
  const rank = ['member', 'moderator', 'admin', 'owner'].indexOf(level);
  const flags: Record<string, boolean> = { 'staff-moderator': rank >= 1, 'staff-owner': rank >= 3 };
  let anyAdmin = false;
  for (const href of STAFF_PAGE_LINKS) {
    const open = rank >= 1 && (pages[href] ?? rank >= (href.startsWith('/admin') ? 2 : 1));
    flags[staffPageFlag(href)] = open;
    if (open && href.startsWith('/admin')) anyAdmin = true;
  }
  flags['staff-admin'] = anyAdmin;
  return flags;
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
  if (item.activeFor?.some((route) => pathname === route || pathname.startsWith(`${route}/`))) return true;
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

/** Every link under an item, in order. */
export function leaves(item: NavigationItem): NavigationItem[] {
  if (item.href) return [item];
  return (item.children ?? []).flatMap(leaves);
}

/**
 * The sidebar's links for one category: one link per group, pointing at the group's first page and lit on any of
 * them (the page then shows the group's pages as tabs, see section-tabs.tsx). A single-page group, or one marked
 * `flat`, lists its pages one by one.
 */
export function sidebarLinks(category: NavigationItem): NavigationItem[] {
  return (category.children ?? []).flatMap((group) => {
    if (group.href) return [group];
    const pages = leaves(group);
    if (group.flat || pages.length <= 1) return pages;
    return [
      {
        id: group.id,
        label: group.label,
        icon: group.icon ?? pages[0].icon,
        href: pages[0].href,
        order: group.order,
        children: pages,
      },
    ];
  });
}
