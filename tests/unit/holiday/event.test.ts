import { describe, expect, it } from 'vitest';
import { christmasState, holidayNow, remainingUntil } from '../../../src/features/holiday/event';

const at = (iso: string) => Date.parse(iso);

describe('Christmas event', () => {
  it('counts down from December 1, Eastern Time', () => {
    expect(christmasState(at('2026-11-30T23:59:59-05:00'))).toBeNull();
    expect(christmasState(at('2026-12-01T00:00:00-05:00'))?.phase).toBe('countdown');
  });

  it('opens at midnight Eastern, whatever the visitor’s time zone says', () => {
    // Already the 25th in Tokyo and in London, still the 24th in New York.
    expect(christmasState(at('2026-12-25T00:00:00+09:00'))?.phase).toBe('countdown');
    expect(christmasState(at('2026-12-24T23:59:59-05:00'))?.phase).toBe('countdown');
    expect(christmasState(at('2026-12-25T00:00:00-05:00'))?.phase).toBe('day');
    expect(christmasState(at('2026-12-25T23:59:59-05:00'))?.phase).toBe('day');
  });

  it('is over on December 26 and returns the next year', () => {
    expect(christmasState(at('2026-12-26T00:00:00-05:00'))).toBeNull();
    expect(christmasState(at('2027-12-25T12:00:00-05:00'))).toMatchObject({ phase: 'day', year: 2027 });
  });

  it('never shows negative time', () => {
    const target = at('2026-12-25T00:00:00-05:00');
    expect(remainingUntil(target, target - 90_061_000)).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 1 });
    expect(remainingUntil(target, target + 5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it('takes the preview clock only outside production', () => {
    expect(holidayNow('2026-12-25T12:00:00-05:00', false, 1)).toBe(at('2026-12-25T12:00:00-05:00'));
    expect(holidayNow('2026-12-25T12:00:00-05:00', true, 1)).toBe(1);
    expect(holidayNow('nonsense', false, 1)).toBe(1);
  });
});
