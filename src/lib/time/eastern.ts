/**
 * The community's clock (browser-safe). Every daily, weekly and monthly reset and calendar deadline turns over at
 * 12:00 AM in New York (America/New_York), daylight saving included, so a day can last 23 or 25 hours.
 */
export const EASTERN_TIME_ZONE = 'America/New_York';
const DAY_MS = 86_400_000;

const zoneFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: EASTERN_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
});

/** Calendar date and time in Eastern Time for an instant. */
export function easternParts(at: number) {
  const parts: Record<string, number> = {};
  for (const part of zoneFormat.formatToParts(new Date(at)))
    if (part.type !== 'literal') parts[part.type] = Number(part.value);
  return {
    year: parts.year!,
    month: parts.month!,
    day: parts.day!,
    hour: parts.hour! % 24,
    minute: parts.minute!,
    second: parts.second!,
  };
}

/**
 * The instant of a New York wall-clock time (month 1–12; out-of-range days and hours roll over).
 */
export function easternInstant(year: number, month: number, day: number, hour = 0, minute = 0, second = 0): number {
  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  // Eastern Time is UTC-5 or UTC-4: start from the UTC-5 guess and correct by however far the wall clock is off.
  let guess = wall + 5 * 3_600_000;
  for (let step = 0; step < 2; step++) {
    const seen = easternParts(guess);
    const shown = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute, seen.second);
    guess += wall - shown;
  }
  return guess;
}

/** The instant of 12:00 AM Eastern Time on the given date. */
export const easternMidnight = (year: number, month: number, day: number): number => easternInstant(year, month, day);

/** The Eastern calendar day of an instant, `YYYY-MM-DD`. */
export function easternDay(at: number): string {
  const { year, month, day } = easternParts(at);
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
}

/** The next 12:00 AM Eastern Time after an instant. */
export function nextEasternMidnight(at: number): number {
  const { year, month, day } = easternParts(at);
  return easternMidnight(year, month, day + 1);
}

/** Monday 12:00 AM Eastern Time of the week containing an instant. */
export function easternWeekStart(at: number): number {
  const { year, month, day } = easternParts(at);
  const sinceMonday = (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
  return easternMidnight(year, month, day - sinceMonday);
}

/** The end of the week that began at `start`: the next Monday midnight, 167 or 169 hours later around clock changes. */
export const easternWeekEnd = (start: number) => easternWeekStart(start + 7 * DAY_MS + DAY_MS / 2);

/** A language-free New York stamp, `2026-11-25 21:09:10 ET`, printed identically by server and browser. */
export function easternStamp(at: number): string {
  const { hour, minute, second } = easternParts(at);
  const two = (value: number) => String(value).padStart(2, '0');
  return `${easternDay(at)} ${two(hour)}:${two(minute)}:${two(second)} ET`;
}
