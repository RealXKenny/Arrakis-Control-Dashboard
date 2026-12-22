import { EASTERN_TIME_ZONE } from '../time/eastern';
import { formatStableUtc, formatTimestamp, type TimeVariant } from '../time';
import {
  formatDecimalIn,
  formatIntegerIn,
  formatNumberIn,
  formatPercentIn,
  formatRelativeIn,
  formatSolariIn,
} from './format';
import { INTL_TAGS, type Locale } from './locales';

export type Formatters = {
  locale: Locale;
  /** Counts and measurements, up to `digits` decimals (default 1). */
  number: (value: number | null | undefined, digits?: number) => string;
  /** Exact whole numbers: counts, quantities, balances (number, decimal string or bigint). */
  integer: (value: number | string | bigint | null | undefined) => string;
  decimal: (value: number | string | null | undefined, digits?: number) => string;
  percent: (fraction: number | null | undefined, digits?: number) => string;
  solari: (value: number | string | bigint | null | undefined) => string;
  /** Absolute times: UTC (labelled) on the server and first render, the viewer's zone after hydration. */
  dateTime: (value: string | number | Date | null | undefined) => string;
  date: (value: string | number | Date | null | undefined) => string;
  time: (value: string | number | Date | null | undefined) => string;
  relative: (value: string | number | Date, now?: number) => string;
};

/**
 * The formatters for one language (#178), without hooks, so server components can use them with the request's
 * locale (`formatters(await requestLocale(userId))`). Client components call `useFormat()`, which returns the same
 * shape. Server-side times are always UTC and labelled; `timeZone` undefined means the runtime's own zone.
 */
export function formatters(
  locale: Locale,
  timeZone: string | undefined = EASTERN_TIME_ZONE,
  options: {
    /**
     * Print absolute times in the fixed `formatStableUtc` form instead of the language's pattern. `useFormat()` sets it
     * for the server render and hydration pass of client components, where the browser must print exactly the same
     * text as Node.js. Server components never hydrate and keep the localized UTC form.
     */
    stableTimes?: boolean;
  } = {},
): Formatters {
  const tag = INTL_TAGS[locale];
  const time = (variant: TimeVariant) => (value: string | number | Date | null | undefined) =>
    options.stableTimes
      ? formatStableUtc(value, variant)
      : formatTimestamp(value, { variant, locale: tag, ...(timeZone ? { timeZone } : {}) });
  return {
    locale,
    number: (value, digits = 1) => formatNumberIn(locale, value, digits),
    integer: (value) => formatIntegerIn(locale, value),
    decimal: (value, digits = 2) => formatDecimalIn(locale, value, digits),
    percent: (fraction, digits = 0) => formatPercentIn(locale, fraction, digits),
    solari: (value) => formatSolariIn(locale, value),
    dateTime: time('datetime'),
    date: time('date'),
    time: time('time'),
    relative: (value, now) => formatRelativeIn(locale, value, now),
  };
}
