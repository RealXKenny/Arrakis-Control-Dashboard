import { describe, expect, it } from 'vitest';
import {
  buildPersonalCalendar,
  PERSONAL_FEED_TOKEN,
  personalFeedPath,
  personalFeedSubscription,
} from '../../../src/features/calendar/personal-feed';
import type { CalendarItem } from '../../../src/features/calendar/model';

const item = (patch: Partial<CalendarItem>): CalendarItem => ({
  id: 'event:spice-run',
  category: 'event',
  title: 'Spice run',
  description: 'Bring water',
  startsAt: '2027-03-06T18:00:00.000Z',
  endsAt: '2027-03-06T20:00:00.000Z',
  state: 'confirmed',
  href: '/events',
  ...patch,
});

describe('personal calendar feed document (#162)', () => {
  it('lists each joined item with a stable UID, status and absolute link', () => {
    const body = buildPersonalCalendar(
      [
        item({}),
        item({
          id: 'operation:op-1',
          category: 'operation',
          title: 'Raid; night, run',
          endsAt: null,
          state: 'tentative',
          href: '/guild?tab=operations',
        }),
        item({ id: 'event:gone', state: 'cancelled' }),
        item({ id: 'event:bad', startsAt: 'not a date' }),
      ],
      'https://arrakis.example.com',
      Date.parse('2027-03-01T00:00:00Z'),
    );
    expect(body.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(body.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(body).toContain('X-WR-CALNAME:My Arrakis Control events');
    expect(body).toContain('UID:personal-event:spice-run@arrakis.example.com');
    expect(body).toContain('DTSTART:20270306T180000Z');
    expect(body).toContain('DTEND:20270306T200000Z');
    // Operations without an end get the default two hours; text is escaped.
    expect(body).toContain('SUMMARY:Raid\\; night\\, run');
    expect(body).toContain('STATUS:TENTATIVE');
    expect(body).toContain('CATEGORIES:Guild operation');
    expect(body).toContain('URL:https://arrakis.example.com/guild?tab=operations');
    expect(body).toContain('STATUS:CANCELLED');
    expect(body).not.toContain('event:bad');
    expect(body.match(/BEGIN:VEVENT/g)).toHaveLength(3);
    expect(body.split('\r\n').every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true);
  });

  it('builds an empty but valid calendar when nothing is joined', () => {
    const body = buildPersonalCalendar([], 'https://arrakis.example.com', 0);
    expect(body).not.toContain('BEGIN:VEVENT');
    expect(body).toContain('END:VCALENDAR');
  });

  it('shapes feed paths and subscription links', () => {
    const token = 'a'.repeat(43);
    expect(PERSONAL_FEED_TOKEN.test(token)).toBe(true);
    expect(PERSONAL_FEED_TOKEN.test('a'.repeat(42))).toBe(false);
    expect(PERSONAL_FEED_TOKEN.test(`${'a'.repeat(42)}/`)).toBe(false);
    expect(personalFeedPath(token)).toBe(`/api/v2/calendar/personal/${token}.ics`);
    const links = personalFeedSubscription(`https://x.example.com${personalFeedPath(token)}`);
    expect(links.webcal).toBe(`webcal://x.example.com/api/v2/calendar/personal/${token}.ics`);
    expect(new URL(links.google).searchParams.get('cid')).toBe(links.webcal);
  });
});
