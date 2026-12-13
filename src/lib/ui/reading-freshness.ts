/**
 * Browser-safe wording for a shared cached reading (leaderboards and other boards served from the server's shared
 * cache). A stale reading stays on screen while one background refresh runs; these helpers decide how to describe
 * it so out-of-date numbers never pass for current ones.
 */
export type CachedFreshness = { fetchedAt: number; state: 'fresh' | 'stale'; refreshFailed: boolean };

/**
 * `current`: inside its freshness window. `refreshing`: stale, a refresh should land shortly. `delayed`: stale for
 * much longer than one refresh should take, so "on the way" would no longer be honest. `cached`: the last refresh
 * failed and this is the last good reading.
 */
export type FreshnessPhase = 'current' | 'refreshing' | 'delayed' | 'cached';

/** Grace on top of two refresh intervals before a pending refresh counts as delayed. */
const DELAY_GRACE_MS = 5 * 60_000;

export function freshnessPhase(freshness: CachedFreshness, now: number, refreshMs: number): FreshnessPhase {
  if (freshness.refreshFailed) return 'cached';
  if (freshness.state !== 'stale') return 'current';
  return now - freshness.fetchedAt > 2 * Math.max(60_000, refreshMs) + DELAY_GRACE_MS ? 'delayed' : 'refreshing';
}

/** Every phase but `current` is out of date: shown as a flashing warning. */
export const isOutOfDate = (phase: FreshnessPhase) => phase !== 'current';

/** "5 minutes ago", "3 hours 12 minutes ago", "2 days 4 hours ago". */
export function readingAge(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000));
  if (minutes < 1) return 'less than a minute ago';
  if (minutes < 90) return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) {
    const rest = minutes % 60;
    return `${hours} hours${rest ? ` ${rest} minute${rest === 1 ? '' : 's'}` : ''} ago`;
  }
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  return `${days} days${rest ? ` ${rest} hour${rest === 1 ? '' : 's'}` : ''} ago`;
}

/** The sentence beside the badge. */
export function cachedFreshnessLabel(freshness: CachedFreshness, now: number, refreshMs: number): string {
  const age = readingAge(now - freshness.fetchedAt);
  switch (freshnessPhase(freshness, now, refreshMs)) {
    case 'cached':
      return `Showing the last good reading from ${age}. Live data is temporarily unavailable.`;
    case 'delayed':
      return `Updated ${age}. The refresh is taking longer than usual; new numbers appear here on their own.`;
    case 'refreshing':
      return `Updated ${age}. A refresh is on the way.`;
    default:
      return `Updated ${age}.`;
  }
}
