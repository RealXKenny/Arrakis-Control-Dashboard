import { describe, expect, it } from 'vitest';
import { easternDay, easternWeekEnd, easternWeekStart, nextEasternMidnight } from '../../../src/lib/time/eastern';

const at = (iso: string) => Date.parse(iso);

describe('New York time boundaries', () => {
  it('turns the day over at 12:00 AM Eastern, not at 00:00 UTC', () => {
    expect(easternDay(at('2026-12-22T04:59:59Z'))).toBe('2026-12-21');
    expect(easternDay(at('2026-12-22T05:00:00Z'))).toBe('2026-12-22');
    expect(nextEasternMidnight(at('2026-12-21T23:00:00Z'))).toBe(at('2026-12-22T05:00:00Z'));
  });

  it('starts weeks on Monday at 12:00 AM Eastern', () => {
    expect(easternWeekStart(at('2026-12-21T04:59:59Z'))).toBe(at('2026-12-14T05:00:00Z'));
    expect(easternWeekStart(at('2026-12-21T05:00:00Z'))).toBe(at('2026-12-21T05:00:00Z'));
  });

  it('keeps the boundary at midnight across both clock changes', () => {
    // Spring forward (March 14, 2027): that week is an hour short. Fall back (November 7): an hour long.
    expect(easternWeekEnd(at('2027-03-08T05:00:00Z'))).toBe(at('2027-03-15T04:00:00Z'));
    expect(easternWeekEnd(at('2027-11-01T04:00:00Z'))).toBe(at('2027-11-08T05:00:00Z'));
  });
});
