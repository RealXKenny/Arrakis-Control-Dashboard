import { expect, it } from 'vitest';
import { overlapsEasternDay, type CalendarItem } from '../../../src/features/calendar/model';

it('places multi-day items on each overlapping New York day and excludes an end at midnight', () => {
  const day = new Date(2026, 2, 8);
  const previous = new Date('2026-03-07T23:00:00-05:00');
  const following = new Date(2026, 2, 9);
  const item: CalendarItem = {
    id: '1',
    category: 'event',
    title: 'Event',
    description: '',
    startsAt: previous.toISOString(),
    endsAt: following.toISOString(),
    state: 'unspecified',
    href: '/events',
  };
  expect(overlapsEasternDay(item, day)).toBe(true);
  expect(overlapsEasternDay(item, following)).toBe(false);
  expect(overlapsEasternDay({ ...item, endsAt: null }, day)).toBe(false);
});
