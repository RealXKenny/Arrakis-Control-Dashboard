import { describe, expect, it } from 'vitest';
import {
  buildEventsCalendar,
  eventCalendarLinks,
  eventsCalendarSubscription,
  googleCalendarUrl,
} from '../../../src/features/events/calendar';
import { firstCommunityEvent } from '../../../src/features/events/contracts';

const base = firstCommunityEvent('2026-12-01T10:00:00.000Z');
const scheduled = {
  ...base,
  title: 'Spice race; heats, finals',
  startsAt: '2026-12-20T18:00:00.000Z',
  endsAt: '2026-12-20T20:30:00.000Z',
};

describe('community event calendars', () => {
  it('publishes scheduled, published events as an iCalendar feed', () => {
    const ics = buildEventsCalendar(
      [scheduled, { ...base, id: 'no-date' }, { ...scheduled, id: 'draft', visibility: 'draft' }],
      'https://dash.example',
    );
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics).toContain('UID:base-building-competition@dash.example');
    expect(ics).toContain('DTSTART:20261220T180000Z');
    expect(ics).toContain('DTEND:20261220T203000Z');
    expect(ics).toContain('SUMMARY:Spice race\\; heats\\, finals');
    expect(ics).toContain('SEQUENCE:1');
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });

  it('gives events without an end two hours and marks cancelled events', () => {
    const ics = buildEventsCalendar(
      [{ ...scheduled, endsAt: null, status: 'cancelled' as const }],
      'https://dash.example',
    );
    expect(ics).toContain('DTEND:20261220T200000Z');
    expect(ics).toContain('STATUS:CANCELLED');
  });

  it('builds Google, .ics and subscription links', () => {
    expect(googleCalendarUrl(base, 'https://dash.example')).toBeNull();
    const links = eventCalendarLinks(scheduled, 'https://dash.example')!;
    const google = new URL(links.google);
    expect(google.searchParams.get('dates')).toBe('20261220T180000Z/20261220T203000Z');
    expect(google.searchParams.get('details')).toContain('https://dash.example/events#base-building-competition');
    expect(links.ics).toBe('https://dash.example/api/v2/events/base-building-competition/calendar.ics');
    const subscription = eventsCalendarSubscription('https://dash.example');
    expect(subscription.webcal).toBe('webcal://dash.example/api/v2/events/calendar.ics');
    expect(new URL(subscription.google).searchParams.get('cid')).toBe(subscription.webcal);
  });
});
