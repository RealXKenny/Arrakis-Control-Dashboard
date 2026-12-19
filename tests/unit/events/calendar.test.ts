import { describe, expect, it } from 'vitest';
import {
  buildEventsCalendar,
  DISCORD_LINK_URL_MAX,
  eventCalendarLinks,
  eventsCalendarSubscription,
  googleCalendarUrl,
  outlookCalendarUrl,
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
  it('builds an Outlook on the web link that points back to the event (#206)', () => {
    expect(outlookCalendarUrl(base, 'https://dash.example')).toBeNull();
    const links = eventCalendarLinks(scheduled, 'https://dash.example')!;
    const outlook = new URL(links.outlook);
    expect(outlook.origin + outlook.pathname).toBe('https://outlook.live.com/calendar/0/action/compose');
    expect(outlook.searchParams.get('rru')).toBe('addevent');
    expect(outlook.searchParams.get('subject')).toBe('Spice race; heats, finals');
    expect(outlook.searchParams.get('startdt')).toBe('2026-12-20T18:00:00Z');
    expect(outlook.searchParams.get('enddt')).toBe('2026-12-20T20:30:00Z');
    expect(outlook.searchParams.get('location')).toBe('https://dash.example/events#base-building-competition');
    expect(outlook.searchParams.get('body')).toContain(
      'Details and sign-up: https://dash.example/events#base-building-competition',
    );
  });

  it('keeps the same instant across daylight saving changes (#206)', () => {
    // 18:00 UTC on the Sunday Europe moves its clocks forward, and on the Sunday the US moves them back. Every link
    // and the .ics file carry UTC, so each calendar app shows the right local time on either side of the change.
    for (const [startsAt, endsAt, stamp] of [
      ['2027-03-28T00:30:00.000Z', '2027-03-28T02:30:00.000Z', '20270328T003000Z/20270328T023000Z'],
      ['2027-11-07T05:30:00.000Z', '2027-11-07T07:30:00.000Z', '20271107T053000Z/20271107T073000Z'],
    ] as const) {
      const event = { ...scheduled, startsAt, endsAt };
      const links = eventCalendarLinks(event, 'https://dash.example')!;
      expect(new URL(links.google).searchParams.get('dates')).toBe(stamp);
      expect(new URL(links.outlook).searchParams.get('startdt')).toBe(startsAt.replace('.000Z', 'Z'));
      expect(new URL(links.outlook).searchParams.get('enddt')).toBe(endsAt.replace('.000Z', 'Z'));
      const ics = buildEventsCalendar([event], 'https://dash.example');
      expect(ics).toContain(`DTSTART:${stamp.split('/')[0]}`);
      expect(ics).toContain(`DTEND:${stamp.split('/')[1]}`);
      expect(ics).not.toMatch(/TZID|DTSTART;/);
    }
  });
  it('keeps links for Discord buttons under 512 characters, keeping the link back to the event', () => {
    const wordy = { ...scheduled, summary: 'A long description of the event. '.repeat(40) };
    const page = eventCalendarLinks(wordy, 'https://dash.example')!;
    expect(page.google.length).toBeGreaterThan(DISCORD_LINK_URL_MAX);
    const discord = eventCalendarLinks(wordy, 'https://dash.example', { maxLength: DISCORD_LINK_URL_MAX })!;
    for (const url of [discord.google, discord.outlook, discord.ics]) expect(url.length).toBeLessThanOrEqual(512);
    expect(new URL(discord.google).searchParams.get('details')).toBe(
      'Details and sign-up: https://dash.example/events#base-building-competition',
    );
    expect(new URL(discord.outlook).searchParams.get('location')).toBe(
      'https://dash.example/events#base-building-competition',
    );
    // A short event keeps its full description.
    expect(eventCalendarLinks(scheduled, 'https://dash.example', { maxLength: DISCORD_LINK_URL_MAX })!.google).toBe(
      eventCalendarLinks(scheduled, 'https://dash.example')!.google,
    );
    // When nothing fits, no calendar links are offered rather than a button Discord would refuse.
    expect(eventCalendarLinks(wordy, 'https://dash.example', { maxLength: 100 })).toBeNull();
  });
});
