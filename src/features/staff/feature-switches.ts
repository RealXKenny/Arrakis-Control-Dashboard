/**
 * Feature switches (#211). Browser-safe and zod-free: the Site page, the menu and the server all read this list.
 *
 * Administrators switch a whole member feature off (and back on) on **Admin > Site** without a restart. A switched
 * off feature:
 * - disappears from the menus (sidebar, top bar, mobile drawer, phone tab bar and command palette, through the
 *   `switch` field of the navigation inventory) and from the tabs that open it (`/pvp?tab=bounties`,
 *   `/guild?tab=bank`);
 * - shows a "turned off" notice instead of its pages (the casino and bank layouts) or answers not found (the poker
 *   Activity);
 * - refuses every member and bot API call under its paths (`featureForApiPath`) with 503 `FEATURE_OFF`, checked
 *   centrally in `route()` and `runPagesApiHandler`.
 *
 * Background workers keep running on purpose: bank transfers, auctions, recurring payments, bounty refunds and casino
 * rounds still settle, so no Solaris is stuck while a feature is off. Staff tools (for example `/admin/transfers`)
 * stay available. A switch can only turn a feature off; it never turns on a feature that its environment setting
 * (`BANK_ENABLED`, `POKER_ACTIVITY_ENABLED`) keeps closed.
 */

export const FEATURE_SWITCHES = ['casino', 'bank', 'bounties', 'poker'] as const;
export type FeatureSwitchId = (typeof FEATURE_SWITCHES)[number];

export const FEATURE_SWITCH_INFO: Record<FeatureSwitchId, { label: string; description: string }> = {
  casino: { label: 'Casino', description: 'The Solaris Exchange games, casino wallet, history, fairness and rules.' },
  bank: {
    label: 'Player bank',
    description: 'The player bank, trades, auctions, recurring transfers, guild banks and the bot’s /bank and /trade.',
  },
  bounties: { label: 'Bounties', description: 'The bounty board on the PvP page and the bot’s bounty commands.' },
  poker: { label: 'Poker Activity', description: 'The Texas Hold’em Discord Activity.' },
};

export function isFeatureSwitchId(value: unknown): value is FeatureSwitchId {
  return typeof value === 'string' && (FEATURE_SWITCHES as readonly string[]).includes(value);
}

/** API paths each switch closes. `/api/v1/bot/bounty-claims` (past claims for the bot's posts) stays open. */
const API_PATHS: Record<FeatureSwitchId, readonly string[]> = {
  casino: ['/api/v2/casino', '/api/v1/bot/duel'],
  bank: ['/api/v2/bank', '/api/v1/bot/bank', '/api/v1/bot/bank-trades'],
  bounties: ['/api/v2/bounties', '/api/v1/bot/bounties'],
  poker: ['/api/v2/poker'],
};
const GUILD_BANK_API = /^\/api\/v2\/guilds\/[^/]+\/bank(?:\/|$)/;

/** The switch that closes an API path, or null. Exact path or a sub-path; `/api/v2/bankers` would not match. */
export function featureForApiPath(pathname: string): FeatureSwitchId | null {
  for (const id of FEATURE_SWITCHES)
    if (API_PATHS[id].some((path) => pathname === path || pathname.startsWith(`${path}/`))) return id;
  return GUILD_BANK_API.test(pathname) ? 'bank' : null;
}
