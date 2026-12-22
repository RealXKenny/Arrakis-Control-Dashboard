import { describe, expect, it } from 'vitest';
import { newYearState } from '../../../src/features/holiday/event';

describe('New Year countdown (#326)', () => {
  it('runs from December 26 to midnight New York time', () => {
    expect(newYearState(Date.parse('2026-12-26T04:59:00Z'))).toBeNull();
    expect(newYearState(Date.parse('2026-12-26T05:00:00Z'))?.year).toBe(2027);
    expect(newYearState(Date.parse('2027-01-01T04:59:00Z'))?.year).toBe(2027);
    expect(newYearState(Date.parse('2027-01-01T05:00:00Z'))).toBeNull();
  });
});
