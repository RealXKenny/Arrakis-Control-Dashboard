import { describe, expect, it } from 'vitest';
import { formatters } from '../../../src/lib/i18n/formatters';
import { formatStableEastern } from '../../../src/lib/time';
import { formatDecimalIn, formatIntegerIn, formatPercentIn } from '../../../src/lib/i18n/format';
import { formatCountFor, formatDecimalFor, formatNumberFor } from '../../../src/lib/format';
import { compactSolaris, formatSolaris } from '../../../src/features/solaris/model';
import { formatMarketNumber } from '../../../src/features/market/presentation';
import { formatHours } from '../../../src/features/weekly-races/model';

// Intl output uses narrow no-break spaces in some languages; compare with plain spaces.
const plain = (text: string) => text.replace(/[\u202f\u00a0]/g, ' ');

describe('shared formatters in the reader language (#178)', () => {
  it('groups whole numbers exactly, including balances past 2^53', () => {
    expect(formatIntegerIn('en', '12533060')).toBe('12,533,060');
    expect(plain(formatIntegerIn('fr', '12533060'))).toBe('12 533 060');
    expect(formatIntegerIn('de', '9007199254740993123')).toBe('9.007.199.254.740.993.123');
    expect(formatIntegerIn('en', 12.9)).toBe('12');
    expect(formatIntegerIn('en', 'abc')).toBe('—');
    expect(formatIntegerIn('en', null)).toBe('—');
    expect(formatSolaris('-1234567', 'de')).toBe('-1.234.567');
    expect(formatSolaris('1234567')).toBe('1,234,567');
  });

  it('formats decimals, percentages and compact balances per language', () => {
    expect(formatDecimalIn('de', '1234.567')).toBe('1.234,57');
    expect(formatDecimalFor('en', '1234.5')).toBe('1,234.5');
    expect(formatNumberFor('fr', '0.5')).toBe('0,5');
    expect(formatCountFor('de', 1234.56)).toBe('1.234,6');
    expect(plain(formatPercentIn('fr', 0.25))).toBe('25 %');
    expect(compactSolaris('12500000', 'de')).toBe('12,5M');
    expect(compactSolaris('12500000')).toBe('12.5M');
    expect(formatMarketNumber('1000000', 'ja')).toBe('1,000,000');
    expect(formatHours(90_000, 'de')).toBe('25h 0m');
  });

  it('keeps English output for callers that pass no language', () => {
    expect(formatCountFor('en', 1234)).toBe('1,234');
    expect(formatSolaris('1000')).toBe('1,000');
  });

  it('builds the same formatter set the client hook returns, with labelled New York times on the server', () => {
    const de = formatters('de');
    expect(de.locale).toBe('de');
    expect(de.integer(1234567)).toBe('1.234.567');
    expect(de.number(3.14159, 2)).toBe('3,14');
    expect(de.date(Date.parse('2027-04-10T12:00:00Z'))).toBe('10. Apr. 2027');
    expect(de.dateTime(Date.parse('2027-04-10T12:00:00Z'))).toMatch(/EDT|GMT-4/);
    expect(formatters('en').date(Date.parse('2027-04-10T12:00:00Z'))).toBe('Apr 10, 2027');
    expect(formatters('en').dateTime(null)).toBe('—');
  });
});

describe('hydration-safe times (#178)', () => {
  it('prints a fixed New York form that does not depend on the engine’s date patterns', () => {
    const at = '2026-12-17T08:05:09.000Z';
    expect(formatStableEastern(at, 'date')).toBe('2026-12-17');
    expect(formatStableEastern(at, 'time')).toBe('03:05:09 ET');
    expect(formatStableEastern(at, 'datetime')).toBe('2026-12-17 03:05 ET');
    expect(formatStableEastern(at, 'weekday')).toBe('2026-12-17 03:05 ET');
    expect(formatStableEastern('not a date')).toBe('—');
  });

  it('uses the fixed form for every language when stableTimes is set, and leaves numbers localized', () => {
    for (const locale of ['de', 'ko', 'zh-TW'] as const) {
      const fmt = formatters(locale, 'America/New_York', { stableTimes: true });
      expect(fmt.time('2026-12-17T08:05:09Z')).toBe('03:05:09 ET');
      expect(fmt.dateTime('2026-12-17T08:05:09Z')).toBe('2026-12-17 03:05 ET');
    }
    expect(formatters('de', 'America/New_York', { stableTimes: true }).integer(1234567)).toBe('1.234.567');
    expect(formatters('de').dateTime('2026-12-17T08:05:09Z')).toBe('17. Dez. 2026, 03:05 GMT-5');
  });
});
