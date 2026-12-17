import { formatDecimalIn, formatNumberIn } from './i18n/format';
import type { Locale } from './i18n/locales';
/** Display formatting shared by features. Pure and browser-safe. Unsafe-size numbers stay decimal strings until display. */

/** Coerce a provider value to a decimal string without losing precision, or null. */
export function toDecimalString(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return /^-?\d+(\.\d+)?$/.test(trimmed) ? trimmed : null;
  }
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Number.isInteger(value) ? BigInt(value).toString() : String(value);
  }
  return null;
}

/**
 * Every display formatter here has a `…For(locale, …)` form (#178) that groups digits in the reader's dashboard
 * language; components pass `useFormat().locale`. The plain forms keep English for logs, Discord text and tests.
 */
export function formatDecimal(value: string | null | undefined): string {
  return formatDecimalFor('en', value);
}
export function formatDecimalFor(locale: Locale, value: string | null | undefined): string {
  if (!value) return '—';
  return formatDecimalIn(locale, value, 2);
}

export function formatCount(value: number | null | undefined, maximumFractionDigits = 1): string {
  return formatCountFor('en', value, maximumFractionDigits);
}
export function formatCountFor(locale: Locale, value: number | null | undefined, maximumFractionDigits = 1): string {
  return formatNumberIn(locale, value, maximumFractionDigits);
}

export function clampPercent(value: number): number {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : 0;
}

export function getNumber(...values) {
  for (const value of values) {
    if (value == null || value === '' || typeof value === 'boolean') continue;
    const number = Number(value);
    if (Number.isFinite(number)) return number;
  }
  return null;
}

export function formatNumber(value, maximumFractionDigits = 1) {
  return formatNumberFor('en', value, maximumFractionDigits);
}
export function formatNumberFor(locale: Locale, value, maximumFractionDigits = 1) {
  if (value == null || value === '') return '—';
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return formatNumberIn(locale, number, maximumFractionDigits);
}

export function formatVolume(value) {
  return formatNumber(value, 1);
}
export function formatVolumeFor(locale: Locale, value) {
  return formatNumberFor(locale, value, 1);
}

export function formatStorage(value) {
  return formatNumber(value, 1);
}
export function formatStorageFor(locale: Locale, value) {
  return formatNumberFor(locale, value, 1);
}
