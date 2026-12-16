import type { CommunityEvent } from './contracts';

/**
 * Community events in calendar apps: an iCalendar (RFC 5545) feed of published events that Google Calendar, Apple
 * Calendar and Outlook can subscribe to, a single-event `.ics` download, and a Google Calendar "add event" link.
 * Browser-safe and pure, so the page, the Discord post and the feed route build the same links.
 */

/** Length used for events that publish a start but no end. */
export const EVENT_DEFAULT_DURATION_MS = 2 * 3_600_000;
export const EVENTS_CALENDAR_PATH = '/api/v2/events/calendar.ics';
export const eventCalendarPath = (eventId: string) => `/api/v2/events/${encodeURIComponent(eventId)}/calendar.ics`;

/** Start and end of a scheduled event, or null while it has no start yet. */
export function eventCalendarWindow(event: Pick<CommunityEvent, 'startsAt' | 'endsAt'>) {
  if (!event.startsAt) return null;
  const start = Date.parse(event.startsAt);
  if (!Number.isFinite(start)) return null;
  const end = event.endsAt ? Date.parse(event.endsAt) : Number.NaN;
  return { start, end: Number.isFinite(end) && end > start ? end : start + EVENT_DEFAULT_DURATION_MS };
}

/** `20261224T180000Z`, the UTC form both iCalendar and Google Calendar take. */
export function calendarStamp(time: number): string {
  return new Date(time)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

/** iCalendar TEXT escaping: backslash, semicolon, comma and line breaks. */
export function escapeText(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\\;,]/g, (match) => `\\${match}`)
    .replace(/\n/g, '\\n');
}

/** Lines longer than 75 octets are folded with CRLF + space, without splitting a UTF-8 character. */
export function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = '';
  let size = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > (parts.length ? 74 : 75)) {
      parts.push(current);
      current = '';
      size = 0;
    }
    current += character;
    size += bytes;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

function eventPageUrl(event: CommunityEvent, appUrl: string): string {
  return new URL(`/events#${event.id}`, appUrl).toString();
}

function eventDescription(event: CommunityEvent, appUrl: string): string {
  const prize = [
    event.prizeSolaris ? `${event.prizeSolaris.toLocaleString('en-US')} Solaris coins` : '',
    event.prizeItems,
  ]
    .filter(Boolean)
    .join(' · ');
  return [
    event.summary,
    prize ? `Prizes: ${prize}` : '',
    event.participation ? `How to enter: ${event.participation}` : '',
    `Details and sign-up: ${eventPageUrl(event, appUrl)}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

function vevent(event: CommunityEvent, appUrl: string, host: string): string[] {
  const window = eventCalendarWindow(event);
  if (!window) return [];
  return [
    'BEGIN:VEVENT',
    `UID:${event.id}@${host}`,
    `DTSTAMP:${calendarStamp(Date.parse(event.updatedAt))}`,
    `LAST-MODIFIED:${calendarStamp(Date.parse(event.updatedAt))}`,
    `SEQUENCE:${event.revision}`,
    `DTSTART:${calendarStamp(window.start)}`,
    `DTEND:${calendarStamp(window.end)}`,
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(eventDescription(event, appUrl))}`,
    `URL:${eventPageUrl(event, appUrl)}`,
    `STATUS:${event.status === 'cancelled' ? 'CANCELLED' : 'CONFIRMED'}`,
    'TRANSP:OPAQUE',
    'END:VEVENT',
  ];
}

/** The whole calendar: published, scheduled events only. Drafts, sign-ups and rosters never enter it. */
export function buildEventsCalendar(events: CommunityEvent[], appUrl: string, name = 'Arrakis Control events'): string {
  const host = new URL(appUrl).hostname || 'arrakis-control';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Arrakis Control//Community events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(name)}`,
    'X-WR-TIMEZONE:UTC',
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'X-PUBLISHED-TTL:PT1H',
    ...events.filter((event) => event.visibility === 'published').flatMap((event) => vevent(event, appUrl, host)),
    'END:VCALENDAR',
  ];
  return `${lines.map(fold).join('\r\n')}\r\n`;
}

/** Google Calendar's prefilled "add event" page, or null while the event has no start. */
export function googleCalendarUrl(event: CommunityEvent, appUrl: string): string | null {
  const window = eventCalendarWindow(event);
  if (!window) return null;
  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', event.title);
  url.searchParams.set('dates', `${calendarStamp(window.start)}/${calendarStamp(window.end)}`);
  url.searchParams.set('details', eventDescription(event, appUrl).slice(0, 1500));
  return url.toString();
}

export type EventCalendarLinks = {
  /** Google Calendar "add event" page. */
  google: string;
  /** One-event `.ics` file for Apple Calendar, Outlook and others. */
  ics: string;
};

/** Absolute links for one event, or null while it has no start. */
export function eventCalendarLinks(event: CommunityEvent, appUrl: string): EventCalendarLinks | null {
  const google = googleCalendarUrl(event, appUrl);
  if (!google) return null;
  return { google, ics: new URL(eventCalendarPath(event.id), appUrl).toString() };
}

/** Subscription links for the whole feed: `webcal:` opens Apple Calendar/Outlook, Google takes the https URL. */
export function eventsCalendarSubscription(appUrl: string) {
  const feed = new URL(EVENTS_CALENDAR_PATH, appUrl);
  const google = new URL('https://calendar.google.com/calendar/r');
  google.searchParams.set('cid', feed.toString().replace(/^https?:/, 'webcal:'));
  return {
    feed: feed.toString(),
    webcal: feed.toString().replace(/^https?:/, 'webcal:'),
    google: google.toString(),
  };
}
