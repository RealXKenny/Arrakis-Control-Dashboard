/**
 * Shared timestamp formatting. Pure and isomorphic: the same functions run on the server and in the browser, and both
 * show New York time, the community's clock. Storage stays UTC.
 * Durations and countdowns are NOT timestamps and never go through here.
 */

import { EASTERN_TIME_ZONE, easternStamp } from './time/eastern';

export type TimeVariant = 'date' | 'time' | 'datetime' | 'weekday';

export interface TimeFormatOptions {
  /** IANA zone; omit for New York time. */
  timeZone?: string;
  /** BCP 47 locale; omit to use the runtime's own. */
  locale?: string;
  variant?: TimeVariant;
}

const EMPTY = '—';

/** Accepts ISO strings, epoch milliseconds or Dates; anything unparseable becomes null. */
export function parseTimestamp(value: unknown): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? value : new Date(typeof value === 'number' ? value : String(value));
  return Number.isFinite(date.getTime()) ? date : null;
}

const PARTS: Record<TimeVariant, Intl.DateTimeFormatOptions> = {
  // Nov 7, 2026
  date: { year: 'numeric', month: 'short', day: 'numeric' },
  // 11:19:23 PM EST
  time: { hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short' },
  // Nov 7, 2026, 11:19 PM EST
  datetime: {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  },
  // Sat 11:19 PM, for times within the coming week
  weekday: { weekday: 'short', hour: 'numeric', minute: '2-digit' },
};

/** Formats an absolute timestamp, or an em dash when it is missing or invalid. */
export function formatTimestamp(value: unknown, options: TimeFormatOptions = {}): string {
  const date = parseTimestamp(value);
  if (!date) return EMPTY;
  const { variant = 'datetime', timeZone = EASTERN_TIME_ZONE, locale } = options;
  try {
    return new Intl.DateTimeFormat(locale, { ...PARTS[variant], timeZone }).format(date);
  } catch {
    return EMPTY;
  }
}

/**
 * The same instant in a fixed, language-free New York form: `2026-11-07` (date), `23:19:23 ET` (time) or
 * `2026-11-07 23:19 ET` (datetime and weekday). Client components print this on the server and during hydration
 * (#178). Browsers ship different Unicode CLDR data from Node.js (Firefox pads German hours as `08:05:09`, Node prints
 * `8:05:09`; WebKit spaces Traditional Chinese weekdays differently), so any localized pattern there can make the
 * server and browser text differ and React redraw the page. The localized text replaces it right after.
 */
export function formatStableEastern(value: unknown, variant: TimeVariant = 'datetime'): string {
  const date = parseTimestamp(value);
  if (!date) return EMPTY;
  const [day, time] = easternStamp(date.getTime()).split(' ') as [string, string];
  if (variant === 'date') return day;
  if (variant === 'time') return `${time} ET`;
  return `${day} ${time.slice(0, 5)} ET`;
}

/** Unambiguous technical form in New York time: `2026-11-07 23:19:23 ET`. */
export function formatEasternStamp(value: unknown): string {
  const date = parseTimestamp(value);
  return date ? easternStamp(date.getTime()) : EMPTY;
}

const UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 31_536_000_000],
  ['month', 2_592_000_000],
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
];

/** "5 minutes ago" / "in 2 hours". `now` is injectable so callers keep renders pure. */
export function formatRelative(value: unknown, now: number = Date.now(), locale?: string): string {
  const date = parseTimestamp(value);
  if (!date) return EMPTY;
  const diff = date.getTime() - now;
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  for (const [unit, size] of UNITS) {
    if (Math.abs(diff) >= size) return formatter.format(Math.round(diff / size), unit);
  }
  return formatter.format(0, 'second') === 'now' ? 'just now' : formatter.format(0, 'second');
}

/** The runtime's IANA zone, e.g. `America/New_York`; `UTC` where it cannot be determined. */
export function localTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}
