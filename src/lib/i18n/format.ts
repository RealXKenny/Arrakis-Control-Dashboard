import { INTL_TAGS, type Locale } from './locales';

/** Locale-aware display formatting (#34). Pure and browser-safe; missing values show as a dash. */
export function formatNumberIn(locale: Locale, value: number | null | undefined, maximumFractionDigits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat(INTL_TAGS[locale], { maximumFractionDigits }).format(value);
}

/** Solari are whole coins; large balances may arrive as decimal strings and keep their precision. */
export function formatSolariIn(locale: Locale, value: number | string | bigint | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  let amount: number | bigint;
  if (typeof value === 'string') {
    if (!/^-?\d+$/.test(value.trim())) return '—';
    amount = BigInt(value.trim());
  } else if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '—';
    amount = Math.trunc(value);
  } else amount = value;
  return `${new Intl.NumberFormat(INTL_TAGS[locale]).format(amount)} Solari`;
}

export function formatDateTimeIn(
  locale: Locale,
  value: string | number | Date | null | undefined,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeStyle: 'short' },
): string {
  if (value === null || value === undefined || value === '') return '—';
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(INTL_TAGS[locale], options).format(date);
}

/** "in 5 minutes", "vor 2 Stunden", "il y a 3 jours". */
export function formatRelativeIn(locale: Locale, value: string | number | Date, now = Date.now()): string {
  const at = value instanceof Date ? value.getTime() : new Date(value).getTime();
  if (Number.isNaN(at)) return '—';
  const seconds = Math.round((at - now) / 1000);
  const format = new Intl.RelativeTimeFormat(INTL_TAGS[locale], { numeric: 'auto' });
  const steps: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['second', 60],
    ['minute', 60],
    ['hour', 24],
    ['day', 30],
    ['month', 12],
  ];
  let amount = seconds;
  for (const [unit, size] of steps) {
    if (Math.abs(amount) < size) return format.format(amount, unit);
    amount = Math.round(amount / size);
  }
  return format.format(amount, 'year');
}

/**
 * Exact whole numbers (#178): counts, item quantities and Solari balances that may arrive as decimal strings or
 * bigints larger than 2^53. Grouped in the reader's language without losing a digit; anything else is a dash.
 */
export function formatIntegerIn(locale: Locale, value: number | string | bigint | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  let amount: number | bigint;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^-?\d+$/.test(trimmed)) return '—';
    amount = BigInt(trimmed);
  } else if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '—';
    amount = Math.trunc(value);
  } else amount = value;
  return new Intl.NumberFormat(INTL_TAGS[locale]).format(amount);
}

/** A decimal string (or number) with up to `maximumFractionDigits`; whole strings keep every digit. */
export function formatDecimalIn(
  locale: Locale,
  value: number | string | null | undefined,
  maximumFractionDigits = 2,
): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) return formatIntegerIn(locale, value);
  const number = Number(value);
  return Number.isFinite(number) ? formatNumberIn(locale, number, maximumFractionDigits) : '—';
}

/** A percentage of 0–1 (`0.25` → "25 %" in French). */
export function formatPercentIn(
  locale: Locale,
  fraction: number | null | undefined,
  maximumFractionDigits = 0,
): string {
  if (fraction === null || fraction === undefined || !Number.isFinite(fraction)) return '—';
  return new Intl.NumberFormat(INTL_TAGS[locale], { style: 'percent', maximumFractionDigits }).format(fraction);
}
