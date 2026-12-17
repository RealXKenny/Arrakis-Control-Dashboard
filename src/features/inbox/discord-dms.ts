/**
 * Discord DM settings (#85): which kinds of bot DM a member gets. Shared by the dashboard's notification settings
 * (`/api/v2/inbox/discord-dms`), the bot's `/notify` panel (`POST /api/v1/bot/dm-settings`) and the reminders feed,
 * which leaves out recipients who turned a kind off. Browser-safe and zod-free so the settings card stays light.
 *
 * The kinds are a mute layer: they never start DMs a member did not ask for. Upkeep DMs still need `/base alerts on`
 * (or the Upkeep page), and market DMs still need a price alert on the watchlist.
 */
export const DISCORD_DM_KINDS = ['upkeep', 'market', 'reminders', 'storm', 'events', 'friends', 'weekly'] as const;
export type DiscordDmKind = (typeof DISCORD_DM_KINDS)[number];

export const discordDmLabels: Record<DiscordDmKind, string> = {
  upkeep: 'Base upkeep',
  market: 'Market and bounties',
  reminders: 'Reminders',
  storm: 'Storms',
  events: 'Events and guild operations',
  friends: 'Friends',
  weekly: 'Weekly summaries',
};

export const discordDmDescriptions: Record<DiscordDmKind, string> = {
  upkeep: 'Low water or fuel at your bases.',
  market: 'Market price alerts and news about bounties you posted.',
  reminders: 'Calendar reminders, such as the last advent door.',
  storm: 'Coriolis storm warnings sent to you directly.',
  events: 'Event and guild operation reminders, changes and reward payouts.',
  friends: 'When friends come online or invite you.',
  weekly: 'Your weekly recap.',
};

/** The DM kind of a reminders feed item, or null for items that are not optional DMs. */
export function discordDmKindOf(itemKind: string): DiscordDmKind | null {
  switch (itemKind) {
    case 'upkeep-low':
      return 'upkeep';
    case 'market-price':
    case 'bounty':
      return 'market';
    case 'advent-last-door':
      return 'reminders';
    case 'event-reminder':
    case 'event-payout':
    case 'operation-reminder':
    case 'operation-changed':
    case 'operation-cancelled':
    case 'poll-opened':
    case 'poll-closed':
      return 'events';
    default:
      return null;
  }
}

const isKind = (value: unknown): value is DiscordDmKind =>
  typeof value === 'string' && (DISCORD_DM_KINDS as readonly string[]).includes(value);

/**
 * The kinds a member turned off, from stored or sent JSON. Unknown kinds are dropped (a newer bot or dashboard may know
 * more), duplicates removed and the order fixed, so the same choice always stores the same text. Null when the value
 * is not a list at all.
 */
export function normalizeDmOff(value: unknown): DiscordDmKind[] | null {
  if (!Array.isArray(value) || value.length > 32) return null;
  const off = new Set(value.filter(isKind));
  return DISCORD_DM_KINDS.filter((kind) => off.has(kind));
}
