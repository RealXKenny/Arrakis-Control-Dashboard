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

/** How long a snoozed DM kind stays quiet. */
export const DM_SNOOZE_DAYS = 7;

/** Kinds snoozed until a later time (roadmap b227): `{ kind: ISO time }`. Past and malformed entries are dropped. */
export type DmSnoozes = Partial<Record<DiscordDmKind, string>>;

export function activeSnoozes(value: unknown, now = Date.now()): DmSnoozes {
  const out: DmSnoozes = {};
  if (!value || typeof value !== 'object') return out;
  for (const kind of DISCORD_DM_KINDS) {
    const until = (value as Record<string, unknown>)[kind];
    if (typeof until === 'string' && Date.parse(until) > now) out[kind] = until;
  }
  return out;
}

/**
 * Daily digest (#114): instead of one DM per alert, a member can get one DM a day at an hour they pick, in their own
 * time zone, that sums up every optional DM held back since the last one. `null` means instant DMs (the default).
 * Muting a kind still wins: a muted kind is neither sent nor collected.
 */
export interface DmDigest {
  /** Local hour of the day the digest goes out, 0–23. */
  hour: number;
  /** IANA time zone the hour is in, such as `Europe/Berlin`. */
  timeZone: string;
}

/** True when the runtime knows this IANA time zone (the same check the inbox quiet hours use). */
export function isTimeZone(zone: unknown): zone is string {
  if (typeof zone !== 'string' || zone.length < 1 || zone.length > 64 || !/^[A-Za-z0-9_+\-/]+$/.test(zone))
    return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone }).format();
    return true;
  } catch {
    return false;
  }
}

/**
 * A digest setting from stored or sent JSON: the setting, `null` for instant DMs, or `undefined` when the value is
 * neither (so the caller can refuse it instead of quietly switching the member back to instant DMs).
 */
export function normalizeDigest(value: unknown): DmDigest | null | undefined {
  if (value === null) return null;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const { hour, timeZone } = value as Record<string, unknown>;
  if (!Number.isInteger(hour) || (hour as number) < 0 || (hour as number) > 23 || !isTimeZone(timeZone))
    return undefined;
  return { hour: hour as number, timeZone };
}

/**
 * The member's calendar day (`YYYY-MM-DD`) and hour (0–23) at `now` in their time zone. The digest for a day goes out
 * on the first feed poll at or after the chosen hour, so a day whose hour is skipped by a daylight-saving change still
 * gets its digest an hour later.
 */
export function localDayAndHour(now: number, timeZone: string): { day: string; hour: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(now))
      .map((part) => [part.type, part.value]),
  );
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) % 24 };
}

/**
 * Items that still go out at once for a member on the digest: a critical upkeep alert means a base is about to stop
 * running, and waiting until tomorrow could cost the member their base.
 */
export function bypassesDigest(item: { kind: string; upkeep?: { urgent?: unknown } | null }): boolean {
  return item.kind === 'upkeep-low' && item.upkeep?.urgent === true;
}
