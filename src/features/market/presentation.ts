import { INTL_TAGS, type Locale } from '../../lib/i18n/locales';
export function formatMarketNumber(value: unknown, locale: Locale = 'en'): string {
  if (value === null || value === undefined || value === '') return '—';
  const tag = INTL_TAGS[locale];
  if (typeof value === 'string' && /^-?\d+$/.test(value)) return new Intl.NumberFormat(tag).format(BigInt(value));
  const number = Number(value);
  return Number.isFinite(number) ? new Intl.NumberFormat(tag, { maximumFractionDigits: 2 }).format(number) : '—';
}

export function getSuggestedSellPrice(price: unknown, percent: unknown): string | null {
  const priceText = typeof price === 'bigint' ? price.toString() : String(price ?? '').trim();
  const percentText = String(percent ?? '').trim();
  const percentMatch = /^(\d+)(?:\.(\d+))?$/.exec(percentText);

  if (!/^\d+$/.test(priceText) || !percentMatch) return null;

  const fraction = percentMatch[2] ?? '';
  const percentNumerator = BigInt(`${percentMatch[1]}${fraction}`);
  const percentScale = 10n ** BigInt(fraction.length);

  if (percentNumerator > 100n * percentScale) return null;

  return ((BigInt(priceText) * percentNumerator) / (100n * percentScale)).toString();
}
