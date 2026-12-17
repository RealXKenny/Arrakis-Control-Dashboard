/**
 * Player watchlist (#171). Browser-safe: limits and the entry shape shared by the member page and the server.
 *
 * Staff put a member on the watchlist with a note and a number of days. While the entry lasts, the `weekly-races`
 * worker's directory crawl (every five minutes) notices when the watched character logs into the game, and every
 * staff member who can open the Members page gets an alert in their inbox. Entries end by themselves after their
 * days; every add, remove and expiry is written to the audit log.
 */
export const WATCHLIST_LIMITS = {
  entries: 200,
  note: 500,
  character: 60,
  minDays: 1,
  maxDays: 90,
  defaultDays: 14,
} as const;

/** How long a login stays in staff inboxes. */
export const WATCHLIST_ALERT_MS = 24 * 60 * 60_000;

export type WatchEntry = {
  /** Discord user id of the watched member. */
  id: string;
  /** In-game character name the directory is matched against (case-insensitive). */
  character: string;
  note: string;
  by: string;
  at: number;
  expiresAt: number;
};

/** What the worker last saw for one entry. */
export type WatchSeen = { online: boolean; lastLoginAt: number | null };

export type WatchView = WatchEntry & { lastLoginAt: number | null; online: boolean };

/** Compare character names the way players type them: trimmed, case-insensitive, single spaces. */
export function sameCharacter(a: string, b: string): boolean {
  const clean = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();
  return clean(a) === clean(b);
}
