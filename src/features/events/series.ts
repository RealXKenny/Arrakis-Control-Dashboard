import { z } from 'zod';
import { easternMidnight } from '../../lib/time/eastern';
/**
 * Repeating events (#205, June 2027 roadmap). Browser-safe rules shared by the admin form and the server.
 *
 * A repeating event is a series of ordinary events, one per date. Each date is its own event record with its own id,
 * so everything that already works per event keeps working per date: sign-ups and the waiting list, attendance and
 * payouts, results, the Discord post and the Discord Events tab entry. Only a few dates exist ahead of time
 * (`SERIES_AHEAD_DAYS`); the minute scan creates the next one as time passes, so a weekly event never fills the
 * 50-event limit or the Discord channel.
 *
 * Dates follow an anchor: occurrence `k` starts `k - anchorIndex` steps after `anchor`. Weekly steps are 7 days.
 * Monthly steps keep the anchor's day of the month and clamp it to shorter months (31 January, 28 February, 31 March),
 * always in UTC like every other event time. Changing "this and all later dates" moves the anchor to the edited date.
 */

export const SERIES_EVERY = ['week', 'month'] as const;
export type SeriesEvery = (typeof SERIES_EVERY)[number];

/** How far ahead dates are created: two or three weekly dates, one or two monthly dates. */
export const SERIES_AHEAD_DAYS: Record<SeriesEvery, number> = { week: 15, month: 32 };
/** A series stops after this many dates, so a forgotten series cannot run forever. */
export const SERIES_MAX_INDEX = 520;
/** Longest id a series can start from, leaving room for `-520`. */
export const SERIES_BASE_ID_MAX = 76;

export const SERIES_EVERY_LABELS: Record<SeriesEvery, string> = { week: 'Every week', month: 'Every month' };

/** The repeat choice on the admin form: how often, and an optional last day (inclusive, UTC). */
export const repeatSchema = z
  .object({
    every: z.enum(SERIES_EVERY),
    until: z.string().datetime().nullable().default(null),
  })
  .strict();
export type RepeatRule = z.infer<typeof repeatSchema>;

/** Stored on every date of a series. */
export const seriesInfoSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/),
    index: z.number().int().min(1).max(SERIES_MAX_INDEX),
    every: z.enum(SERIES_EVERY),
    until: z.string().datetime().nullable(),
    /** Changed with "this date only": later "all dates" changes leave it as it is. */
    detached: z.boolean(),
  })
  .strict();
export type SeriesInfo = z.infer<typeof seriesInfoSchema>;

/** Which dates an edit or delete of one date applies to. */
export const seriesScopeSchema = z.enum(['one', 'following']);
export type SeriesScope = z.infer<typeof seriesScopeSchema>;

/** The id of date `index`: the first date keeps the series id, later ones add `-<index>`. */
export function occurrenceId(seriesId: string, index: number): string {
  return index === 1 ? seriesId : `${seriesId}-${index}`;
}

const DAY_MS = 86_400_000;

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/**
 * The start of the date `steps` steps after `anchor` (negative steps go back). Monthly steps keep the anchor's day of
 * the month, clamped to the month's length, and its time of day.
 */
export function stepFrom(anchor: string, every: SeriesEvery, steps: number): string {
  const start = new Date(anchor);
  if (every === 'week') return new Date(start.getTime() + steps * 7 * DAY_MS).toISOString();
  const month = start.getUTCMonth() + steps;
  const year = start.getUTCFullYear() + Math.floor(month / 12);
  const monthOfYear = ((month % 12) + 12) % 12;
  const day = Math.min(start.getUTCDate(), daysInMonth(year, monthOfYear));
  return new Date(
    Date.UTC(
      year,
      monthOfYear,
      day,
      start.getUTCHours(),
      start.getUTCMinutes(),
      start.getUTCSeconds(),
      start.getUTCMilliseconds(),
    ),
  ).toISOString();
}

/** True when a date starting at `start` is still inside the series' last day (the whole `until` day counts). */
export function withinUntil(start: string, until: string | null): boolean {
  if (!until) return true;
  const last = new Date(until);
  // The `until` date ends at 12:00 AM Eastern Time the night it finishes.
  const endOfDay = easternMidnight(last.getUTCFullYear(), last.getUTCMonth() + 1, last.getUTCDate() + 1);
  return Date.parse(start) < endOfDay;
}

/** A short line for lists and cards: "Every week until 30 June 2027". */
export function describeRepeat(rule: { every: SeriesEvery; until: string | null }): string {
  const base = SERIES_EVERY_LABELS[rule.every];
  if (!rule.until) return base;
  const day = new Date(rule.until).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `${base} until ${day}`;
}
