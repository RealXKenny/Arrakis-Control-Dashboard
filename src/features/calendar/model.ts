import { easternMidnight } from '../../lib/time/eastern';
export type CalendarItem = {
  id: string;
  category: 'event' | 'operation' | 'maintenance';
  title: string;
  description: string;
  startsAt: string;
  endsAt: string | null;
  state: 'confirmed' | 'tentative' | 'cancelled' | 'unspecified';
  href: string;
  /** The event's results page (#204), once its results are published. */
  resultsHref?: string | null;
};

export type CalendarData = {
  items: CalendarItem[];
  eventsAvailable: boolean;
  operationsState: 'available' | 'not-applicable' | 'unavailable';
  maintenanceAvailable: boolean;
  maintenanceObservedAt: string | null;
  unscheduledEvents: number;
  registrationUnavailable: number;
};

/** Local calendar days use their actual boundaries, including daylight-saving transitions. */
export function overlapsEasternDay(item: CalendarItem, day: Date): boolean {
  // `day` is a date on the grid; its year, month and day of month name a New York day.
  const opens = easternMidnight(day.getFullYear(), day.getMonth() + 1, day.getDate());
  const closes = easternMidnight(day.getFullYear(), day.getMonth() + 1, day.getDate() + 1);
  const begins = Date.parse(item.startsAt);
  const ends = item.endsAt ? Date.parse(item.endsAt) : begins + 1;
  return begins < closes && ends > opens;
}
