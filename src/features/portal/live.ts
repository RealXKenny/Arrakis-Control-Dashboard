import { shouldLiveRefresh } from '../../lib/ui/live-refresh';

/**
 * Browser-safe timing rules for the live Portal. The page re-reads its server-rendered panels on an interval while
 * it is visible; the readings behind them are already cached on the server (world summary 30 s, member profile 30 s
 * fresh), so a refresh never reaches the Console more often than those caches allow.
 */

/** How often an open, visible Portal re-reads its panels. Matches the population recorder's one-minute sample. */
export const PORTAL_REFRESH_MS = 60_000;

/** A world reading older than this is labelled stale instead of live. */
export const PORTAL_STALE_MS = 3 * 60_000;

/** Whether a visible page whose last refresh started at `last` should refresh at `now`. Hidden pages never do. */
export function shouldRefreshPortal(state: { hidden: boolean; offline: boolean; last: number; now: number }): boolean {
  return shouldLiveRefresh(state, PORTAL_REFRESH_MS);
}

/** `live` while the world reading is recent, `stale` when it is old or missing, `ahead` when the device clock lags. */
export function portalReadingState(observedAt: string | null | undefined, now: number): 'live' | 'stale' | 'ahead' {
  const at = observedAt ? Date.parse(observedAt) : NaN;
  if (!Number.isFinite(at)) return 'stale';
  const age = now - at;
  if (age < -60_000) return 'ahead';
  return age > PORTAL_STALE_MS ? 'stale' : 'live';
}
