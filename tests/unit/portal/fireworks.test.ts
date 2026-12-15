import { describe, expect, it } from 'vitest';
import { FIREWORKS_LATE_MS, fireworksPlan, newYearMidnight } from '../../../src/features/portal/fireworks';

// Local times: the show follows the member's own clock, whatever time zone the test runs in.
const local = (month: number, day: number, hour: number, minute = 0, year = 2026) =>
  new Date(year, month, day, hour, minute);

describe('New Year fireworks timing', () => {
  it('finds the coming local midnight from December 31 and the one just passed on January 1', () => {
    expect(newYearMidnight(local(11, 31, 23, 30)).getTime()).toBe(local(0, 1, 0, 0, 2027).getTime());
    expect(newYearMidnight(local(0, 1, 0, 5, 2027)).getTime()).toBe(local(0, 1, 0, 0, 2027).getTime());
  });

  it('waits for midnight from 11 PM on December 31', () => {
    expect(fireworksPlan(local(11, 31, 23, 0))).toEqual({
      startInMs: 60 * 60_000,
      midnight: local(0, 1, 0, 0, 2027).getTime(),
    });
    expect(fireworksPlan(local(11, 31, 23, 59))?.startInMs).toBe(60_000);
  });

  it('plays right away in the first ten minutes of January 1, then not at all', () => {
    expect(fireworksPlan(local(0, 1, 0, 0, 2027))?.startInMs).toBe(0);
    expect(fireworksPlan(local(0, 1, 0, 9, 2027))?.startInMs).toBe(0);
    expect(fireworksPlan(new Date(local(0, 1, 0, 0, 2027).getTime() + FIREWORKS_LATE_MS))).toBeNull();
  });

  it('shows nothing on any other day or earlier on December 31', () => {
    expect(fireworksPlan(local(11, 31, 22, 59))).toBeNull();
    expect(fireworksPlan(local(11, 25, 0, 0))).toBeNull();
    expect(fireworksPlan(local(0, 1, 12, 0, 2027))).toBeNull();
    expect(fireworksPlan(local(6, 4, 0, 0))).toBeNull();
  });
});
