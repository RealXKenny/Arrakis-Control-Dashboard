/**
 * First-visit tour (#121): the guided walk through the dashboard's main areas that every signed-in member sees once.
 *
 * Browser-safe and zod-free on purpose: the layout-level launcher (`components/tour-launcher.tsx`) sits in every
 * page's first-load JavaScript (#137, `tests/architecture/first-load.test.ts`), so this module carries only plain
 * data. The dialog itself (`components/tour-dialog.tsx`) is loaded on demand.
 *
 * All text is English and translated through the page phrase catalog (`usePhrase`), so every title and body below
 * must also appear in `src/lib/i18n/page-phrases.ts` (German, French) and `catalogs/<code>.json` (every other
 * language). `tests/unit/tour/steps.test.ts` fails when one is missing.
 */

/**
 * Bump to show the tour once more to everyone who has already finished or skipped it, for example after the
 * dashboard's main areas are reorganised. A member's stored record counts as "seen" only for this version or later.
 * The separate "What's new" tour after an update (#285) is a different feature and should not reuse this number.
 */
export const TOUR_VERSION = 1;

/** How a member left the tour; both mean "seen", the difference is only recorded for the audit log and stats. */
export const TOUR_OUTCOMES = ['completed', 'skipped'] as const;
export type TourOutcome = (typeof TOUR_OUTCOMES)[number];

/** Window event that opens the tour from anywhere on the page (the account menu, the mobile drawer, tests). */
export const OPEN_TOUR_EVENT = 'arrakis:open-tour';

export interface TourStep {
  /** Stable id, used for `data-tour-step` in tests and as the React key. */
  readonly id: string;
  /** English title (a page phrase). */
  readonly title: string;
  /** English body (a page phrase). */
  readonly body: string;
  /**
   * What to highlight, in order of preference: `href:<path>` is the sidebar link for that page
   * (`[data-console-sidebar] .console-sidebar-link[data-href="<path>"]`, desktop only; not the brand link, which also
   * points at `/`), anything else is a `data-tour-target` value set on
   * a top bar control. The first one that is on screen wins; with none (phones, a page hidden by permissions or a
   * feature switch) the step is shown in the middle of the screen, so a step never depends on what a member can see.
   */
  readonly targets?: readonly string[];
  /** Optional page the step can open while the tour stays open (navigation is client-side, the tour survives it). */
  readonly href?: string;
}

/**
 * The main areas, in the sidebar's order, so the highlight walks down the page. Casino and staff areas are left out:
 * the casino can be switched off per server and staff tools are only for a few members.
 */
export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Arrakis Control',
    body: 'This short tour shows the main areas of the dashboard. Use Next and Back or the arrow keys, skip it at any time, and replay it later from your account menu.',
  },
  {
    id: 'portal',
    title: 'Portal',
    body: 'Your home page: your character at a glance, the server, quick actions and widgets you can rearrange or hide.',
    targets: ['href:/'],
    href: '/',
  },
  {
    id: 'character',
    title: 'Your character',
    body: 'Link your in-game character to unlock your bases, vehicles, bank and progression. Your profile, achievements and personal tasks live here too.',
    targets: ['href:/character'],
    href: '/character',
  },
  {
    id: 'assets',
    title: 'Bases, storage and vehicles',
    body: 'See your holdings and base upkeep, search every storage container, back up your bases and manage your vehicles and expeditions.',
    targets: ['href:/holdings', 'href:/vehicles'],
    href: '/holdings',
  },
  {
    id: 'bank',
    title: 'Bank',
    body: 'Your player bank keeps Solaris and items outside the game: deposit, withdraw, trade with other players and bid in the auction house.',
    targets: ['href:/bank'],
    href: '/bank',
  },
  {
    id: 'map',
    title: 'Live map',
    body: 'Watch Hagga Basin and the Deep Desert live: players, spice fields, sandworms and bases. Switch layers, save layer sets and find guild-mates who share their position.',
    targets: ['href:/map/hagga-basin'],
    href: '/map/hagga-basin',
  },
  {
    id: 'trade',
    title: 'Market and Base Marketplace',
    body: 'Check item prices and plan what to buy on the market, or buy and sell whole bases on the Base Marketplace.',
    targets: ['href:/market', 'href:/bases'],
    href: '/market',
  },
  {
    id: 'guilds',
    title: 'Guilds',
    body: 'Browse the guild directory, apply to a guild or run your own: roster, guild bank, projects, operations, recruits and rank permissions.',
    targets: ['href:/guilds'],
    href: '/guilds',
  },
  {
    id: 'community',
    title: 'Chat and community',
    body: 'Talk with players in the game chat from your browser, ask for or offer help, report a player, and join community events, seasons and the calendar.',
    targets: ['href:/chat', 'href:/events'],
    href: '/chat',
  },
  {
    id: 'leaderboards',
    title: 'Leaderboards',
    body: 'Compare Solaris, dungeon runs, PvP and playtime with everyone on the server, and see who made the Hall of Fame.',
    targets: ['href:/solaris'],
    href: '/solaris',
  },
  {
    id: 'server',
    title: 'Server status and news',
    body: 'Check whether the server is up and when it restarts, read the server settings, the changelog and what is coming next on the roadmap.',
    targets: ['href:/changelog', 'href:/server-config'],
    href: '/status',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    body: 'The bell collects what needs you, such as low base upkeep, trades and events. Choose what you are told about and which alerts also come as Discord messages.',
    targets: ['notifications'],
  },
  {
    id: 'search',
    title: 'Search everything',
    body: 'Press Ctrl or Command + K to jump to any page, or find one of your bases or vehicles by name.',
    targets: ['commands'],
  },
  {
    id: 'appearance',
    title: 'Make it yours',
    body: 'Pick a theme or your own colors here, and change the language at the bottom of every page.',
    targets: ['appearance'],
  },
  {
    id: 'done',
    title: 'You are all set',
    body: 'Replay this tour at any time from your account menu, or from the menu on a phone. Good hunting on Arrakis.',
  },
];

/** Interface text of the tour itself (also page phrases). Back, Next and Close already exist in the catalog. */
export const TOUR_UI_PHRASES = [
  'Dashboard tour',
  'Take the tour',
  'Skip tour',
  'Finish',
  'Open this page',
  'Step',
  'of',
] as const;

/** Every phrase the tour shows, for the translation test. */
export function tourPhrases(): string[] {
  return [...TOUR_STEPS.flatMap((step) => [step.title, step.body]), ...TOUR_UI_PHRASES, 'Back', 'Next', 'Close'];
}

/**
 * The CSS selector for one target from {@link TourStep.targets}. Paths and target names come only from the constant
 * list above, never from the page or the member, so they are safe to put in a selector without escaping; the
 * character check is a guard against a future edit that would break that.
 */
export function targetSelector(target: string): string | null {
  if (target.startsWith('href:')) {
    const path = target.slice(5);
    if (!/^\/[a-z0-9/-]*$/.test(path)) return null;
    return `[data-console-sidebar] .console-sidebar-link[data-href="${path}"]`;
  }
  if (!/^[a-z-]+$/.test(target)) return null;
  return `[data-tour-target="${target}"]`;
}
