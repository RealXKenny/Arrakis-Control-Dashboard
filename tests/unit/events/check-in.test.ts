import { describe, expect, it } from 'vitest';
import { CHECK_IN_WINDOW_MS, checkInOpen, checkInWindow } from '../../../src/features/events/check-in';

const event = { startsAt: '2027-04-10T18:00:00.000Z', status: 'upcoming' as const, visibility: 'published' as const };
const start = Date.parse(event.startsAt);

describe('event check-in window (bot #105)', () => {
  it('opens at the start time for 30 minutes', () => {
    expect(checkInWindow(event)).toEqual({ opensAt: start, closesAt: start + CHECK_IN_WINDOW_MS });
    expect(checkInOpen(event, start - 1)).toBe(false);
    expect(checkInOpen(event, start)).toBe(true);
    expect(checkInOpen(event, start + CHECK_IN_WINDOW_MS - 1)).toBe(true);
    expect(checkInOpen(event, start + CHECK_IN_WINDOW_MS)).toBe(false);
  });

  it('never opens for drafts, cancelled events or events without a start', () => {
    expect(checkInWindow({ ...event, visibility: 'draft' })).toBeNull();
    expect(checkInWindow({ ...event, status: 'cancelled' })).toBeNull();
    expect(checkInWindow({ ...event, startsAt: null })).toBeNull();
    expect(checkInOpen({ ...event, status: 'cancelled' }, start + 1)).toBe(false);
  });
});
