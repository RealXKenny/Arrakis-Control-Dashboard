import { describe, expect, it } from 'vitest';
import itemImages from '../../../src/features/player/item-images.json' with { type: 'json' };
import {
  ADVENT_GIFTS,
  adventStatus,
  adventYear,
  canOpenDoor,
  doorOpensAt,
  easternMidnight,
  daysUntilChristmas,
  holidayTheme,
  holidayThemeActive,
} from '../../../src/features/advent/calendar';

describe('advent calendar timing', () => {
  it('opens each door at 12:00 AM Eastern Time', () => {
    // December is Eastern Standard Time, UTC-5.
    expect(new Date(doorOpensAt(2026, 1)).toISOString()).toBe('2026-12-01T05:00:00.000Z');
    expect(new Date(doorOpensAt(2026, 25)).toISOString()).toBe('2026-12-25T05:00:00.000Z');
    // Daylight saving time is handled too (UTC-4 in July).
    expect(new Date(easternMidnight(2026, 7, 4)).toISOString()).toBe('2026-07-04T04:00:00.000Z');
  });

  it('has doors 1 to 3 open on December 3 and door 4 one second after midnight Eastern', () => {
    const now = Date.parse('2026-12-03T18:13:00Z');
    const status = adventStatus(now);
    expect(status).toMatchObject({ year: 2026, phase: 'open', opened: 3, nextDay: 4 });
    expect(new Date(status.nextOpensAt!).toISOString()).toBe('2026-12-04T05:00:00.000Z');
    expect(canOpenDoor(3, now)).toBe(true);
    expect(canOpenDoor(1, now)).toBe(true);
    expect(canOpenDoor(4, now)).toBe(false);
    expect(canOpenDoor(4, Date.parse('2026-12-04T04:59:59Z'))).toBe(false);
    expect(canOpenDoor(4, Date.parse('2026-12-04T05:00:01Z'))).toBe(true);
  });

  it('keeps earlier doors open until January 1 and then ends', () => {
    expect(canOpenDoor(1, Date.parse('2026-12-31T23:00:00Z'))).toBe(true);
    expect(canOpenDoor(1, Date.parse('2027-01-01T05:00:00Z'))).toBe(false);
    expect(adventStatus(Date.parse('2027-01-01T06:00:00Z'))).toMatchObject({ year: 2026, phase: 'ended' });
    expect(adventStatus(Date.parse('2026-11-30T12:00:00Z'))).toMatchObject({ phase: 'upcoming', opened: 0 });
    expect(adventYear(Date.parse('2027-01-20T00:00:00Z'))).toBe(2026);
    expect(adventYear(Date.parse('2027-06-01T00:00:00Z'))).toBe(2027);
    expect(canOpenDoor(0, Date.parse('2026-12-10T12:00:00Z'))).toBe(false);
    expect(canOpenDoor(26, Date.parse('2026-12-28T12:00:00Z'))).toBe(false);
  });

  it('shows the Christmas look from December 1, then the New Year look from December 31 to January 2 Eastern', () => {
    expect(holidayTheme('auto', Date.parse('2026-12-03T18:00:00Z'))).toBe('christmas');
    expect(holidayTheme('auto', Date.parse('2026-12-31T04:59:00Z'))).toBe('christmas');
    expect(holidayTheme('auto', Date.parse('2026-12-31T05:00:00Z'))).toBe('new-year');
    expect(holidayTheme('auto', Date.parse('2027-01-01T20:00:00Z'))).toBe('new-year');
    expect(holidayTheme('auto', Date.parse('2027-01-03T04:59:00Z'))).toBe('new-year');
    expect(holidayTheme('auto', Date.parse('2027-01-03T05:00:00Z'))).toBeNull();
    expect(holidayTheme('auto', Date.parse('2026-11-30T12:00:00Z'))).toBeNull();
    expect(holidayThemeActive('auto', Date.parse('2026-11-30T12:00:00Z'))).toBe(false);
  });

  it('lets HOLIDAY_THEME force a look or turn both off', () => {
    expect(holidayTheme('on', Date.parse('2026-07-01T12:00:00Z'))).toBe('christmas');
    expect(holidayTheme('on', Date.parse('2027-01-01T12:00:00Z'))).toBe('new-year');
    expect(holidayTheme('christmas', Date.parse('2027-01-01T12:00:00Z'))).toBe('christmas');
    expect(holidayTheme('new-year', Date.parse('2026-07-01T12:00:00Z'))).toBe('new-year');
    expect(holidayTheme('off', Date.parse('2026-12-24T12:00:00Z'))).toBeNull();
    expect(holidayThemeActive('off', Date.parse('2026-12-24T12:00:00Z'))).toBe(false);
  });
});

describe('advent gifts', () => {
  it('has one valid item for each of the 25 days, each with a picture', () => {
    expect(ADVENT_GIFTS.map((gift) => gift.day)).toEqual(Array.from({ length: 25 }, (_, index) => index + 1));
    const pictures = new Set((itemImages as string[]).map((file) => file.replace(/\.[a-z]+$/i, '')));
    for (const gift of ADVENT_GIFTS) {
      expect(gift.itemId).toMatch(/^[A-Za-z0-9_]{1,120}$/);
      expect(gift.quantity).toBeGreaterThanOrEqual(1);
      expect(gift.quantity).toBeLessThanOrEqual(1000);
      expect(pictures.has(gift.itemId), gift.itemId).toBe(true);
    }
  });
});

describe('days until Christmas', () => {
  it('counts Eastern days from December 1 to 25 and shows nothing outside them', () => {
    expect(daysUntilChristmas(Date.parse('2026-12-21T17:00:00Z'))).toBe(4);
    // Still the 24th in Eastern Time although it is already the 25th in UTC.
    expect(daysUntilChristmas(Date.parse('2026-12-25T03:00:00Z'))).toBe(1);
    expect(daysUntilChristmas(Date.parse('2026-12-25T17:00:00Z'))).toBe(0);
    expect(daysUntilChristmas(Date.parse('2026-12-26T17:00:00Z'))).toBeNull();
    expect(daysUntilChristmas(Date.parse('2026-11-30T17:00:00Z'))).toBeNull();
  });
});
