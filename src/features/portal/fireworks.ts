/**
 * New Year's Eve fireworks over the Portal banner, at midnight in the member's own time zone (the browser's clock).
 * Pure timing here; the canvas lives in components/new-year-fireworks.tsx.
 */

/** How long the show runs once it starts. */
export const FIREWORKS_SHOW_MS = 30_000;
/** Opening the Portal this long after midnight still starts a show. */
export const FIREWORKS_LATE_MS = 10 * 60_000;
/** From this long before midnight a page left open waits for it. */
const FIREWORKS_WAIT_MS = 60 * 60_000;

/** Local midnight that starts the next (or current) January 1 for `now`. */
export function newYearMidnight(now: Date): Date {
  const year = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(year, 0, 1, 0, 0, 0, 0);
}

/**
 * When the show starts, as milliseconds from `now` (0 means now), or null outside the window: from 11 PM on
 * December 31 to ten minutes past midnight, local time. `midnight` names the show, so it plays once per year.
 */
export function fireworksPlan(now: Date): { startInMs: number; midnight: number } | null {
  const midnight = newYearMidnight(now).getTime();
  const at = now.getTime();
  if (at < midnight - FIREWORKS_WAIT_MS || at >= midnight + FIREWORKS_LATE_MS) return null;
  return { startInMs: Math.max(0, midnight - at), midnight };
}
