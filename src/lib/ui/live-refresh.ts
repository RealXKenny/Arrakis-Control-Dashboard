/**
 * Browser-safe timing rule for pages that re-read their server-rendered data while open (`LiveRefresh`). The data
 * behind those pages is already cached on the server, so a refresh never reaches the Console more often than those
 * caches allow; a hidden or offline tab never refreshes.
 */
export const LIVE_REFRESH_MS = 60_000;

/** Whether a visible page whose last refresh started at `last` should refresh at `now`. */
export function shouldLiveRefresh(
  state: { hidden: boolean; offline: boolean; last: number; now: number },
  intervalMs: number = LIVE_REFRESH_MS,
): boolean {
  if (state.hidden || state.offline) return false;
  return state.now - state.last >= intervalMs;
}
