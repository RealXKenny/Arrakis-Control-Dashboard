/**
 * The Christmas event: a countdown from December 1, then one special day on December 25. Every boundary is midnight
 * Eastern Time (America/New_York), like all other resets and deadlines in Arrakis Control, so a visitor's own time zone
 * can never open the surprise early. The year is derived from the clock, so the event repeats each December; change the
 * constants below to move it. Browser-safe.
 */
import { easternMidnight, easternParts } from '../../lib/time/eastern';

export const CHRISTMAS_EVENT = { month: 12, day: 25, countdownFromDay: 1 } as const;

export type ChristmasPhase = 'countdown' | 'day';
export type ChristmasState = { phase: ChristmasPhase; year: number; startsAt: number; endsAt: number };

/** Where the event stands at `now`, or null outside it (before December 1 and from December 26). */
export function christmasState(now: number): ChristmasState | null {
  const { year } = easternParts(now);
  const { month, day, countdownFromDay } = CHRISTMAS_EVENT;
  const startsAt = easternMidnight(year, month, day);
  const endsAt = easternMidnight(year, month, day + 1);
  if (now < easternMidnight(year, month, countdownFromDay) || now >= endsAt) return null;
  return { phase: now < startsAt ? 'countdown' : 'day', year, startsAt, endsAt };
}

/**
 * The New Year countdown (#326): December 26 to 31, New York time. Null on every other day, so it follows Christmas
 * without overlapping it.
 */
export function newYearState(now: number): { year: number; startsAt: number } | null {
  const { year } = easternParts(now);
  const startsAt = easternMidnight(year + 1, 1, 1);
  return now >= easternMidnight(year, 12, 26) && now < startsAt ? { year: year + 1, startsAt } : null;
}

export type Remaining = { days: number; hours: number; minutes: number; seconds: number };

/** Time left until `target`, never negative. Always computed from the clock, so ticks cannot drift. */
export function remainingUntil(target: number, now: number): Remaining {
  const total = Math.max(0, Math.ceil((target - now) / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}

/**
 * The server's clock for the holiday look. `HOLIDAY_CLOCK` (an ISO date and time) previews another moment while
 * developing and is ignored in production.
 */
export function holidayNow(override: string | undefined, production: boolean, now = Date.now()): number {
  if (production || !override) return now;
  const parsed = Date.parse(override);
  return Number.isNaN(parsed) ? now : parsed;
}
