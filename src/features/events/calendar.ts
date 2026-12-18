import type { CommunityEvent } from './contracts';

/**
 * Community events in calendar apps: an iCalendar (RFC 5545) feed of published events that Google Calendar, Apple
 * Calendar and Outlook can subscribe to, a single-event `.ics` download, and Google Calendar and Outlook on the web
 * "add event" links (#206).
 *
 * Every time is sent in UTC (`...Z`), never as a wall-clock time: the calendar app converts it to the member's own
 * time zone, so an event lands at the right local time on both sides of a daylight saving change.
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

/**
 * Discord refuses a whole message when a link button's URL is longer than 512 characters, so links that go into a
 * Discord post or reply are built with this as `maxLength` (see `eventCalendarLinks`).
 */
export const DISCORD_LINK_URL_MAX = 512;

type LinkOptions = { /** Longest URL the caller can use; the description is cut down to fit. */ maxLength?: number };

/**
 * Builds an "add event" URL with the full description, or, when that is longer than `maxLength`, with only the link
 * back to the event (which is what the entry needs most). Null when even that does not fit.
 */
function fitted(build: (details: string) => string, event: CommunityEvent, appUrl: string, options: LinkOptions) {
  const full = build(eventDescription(event, appUrl).slice(0, 1500));
  if (!options.maxLength || full.length <= options.maxLength) return full;
  const short = build(`Details and sign-up: ${eventPageUrl(event, appUrl)}`);
  return short.length <= options.maxLength ? short : null;
}

/** Google Calendar's prefilled "add event" page, or null while the event has no start (or it cannot fit). */
export function googleCalendarUrl(event: CommunityEvent, appUrl: string, options: LinkOptions = {}): string | null {
  const window = eventCalendarWindow(event);
  if (!window) return null;
  return fitted(
    (details) => {
      const url = new URL('https://calendar.google.com/calendar/render');
      url.searchParams.set('action', 'TEMPLATE');
      url.searchParams.set('text', event.title);
      url.searchParams.set('dates', `${calendarStamp(window.start)}/${calendarStamp(window.end)}`);
      url.searchParams.set('details', details);
      return url.toString();
    },
    event,
    appUrl,
    options,
  );
}

/**
 * Outlook on the web's prefilled "new event" page (Outlook.com and Microsoft 365 accounts that sign in there), or null
 * while the event has no start (or it cannot fit). Times are ISO 8601 in UTC; Outlook shows them in the account's time zone. Desktop
 * Outlook takes the `.ics` file instead.
 */
export function outlookCalendarUrl(event: CommunityEvent, appUrl: string, options: LinkOptions = {}): string | null {
  const window = eventCalendarWindow(event);
  if (!window) return null;
  const iso = (time: number) => new Date(time).toISOString().replace(/\.\d{3}Z$/, 'Z');
  return fitted(
    (body) => {
      const url = new URL('https://outlook.live.com/calendar/0/action/compose');
      url.searchParams.set('path', '/calendar/action/compose');
      url.searchParams.set('rru', 'addevent');
      url.searchParams.set('subject', event.title);
      url.searchParams.set('startdt', iso(window.start));
      url.searchParams.set('enddt', iso(window.end));
      url.searchParams.set('body', body);
      url.searchParams.set('location', eventPageUrl(event, appUrl));
      return url.toString();
    },
    event,
    appUrl,
    options,
  );
}

export type EventCalendarLinks = {
  /** Google Calendar "add event" page. */
  google: string;
  /** Outlook on the web "new event" page (#206). */
  outlook: string;
  /** One-event `.ics` file for Apple Calendar, desktop Outlook and others. */
  ics: string;
};

/**
 * Absolute links for one event, or null while it has no start (or a link cannot fit `maxLength`). Each entry links
 * back to the event's card. Pass `{ maxLength: DISCORD_LINK_URL_MAX }` for links that become Discord buttons.
 */
export function eventCalendarLinks(
  event: CommunityEvent,
  appUrl: string,
  options: LinkOptions = {},
): EventCalendarLinks | null {
  const google = googleCalendarUrl(event, appUrl, options);
  const outlook = outlookCalendarUrl(event, appUrl, options);
  const ics = new URL(eventCalendarPath(event.id), appUrl).toString();
  if (!google || !outlook || (options.maxLength && ics.length > options.maxLength)) return null;
  return { google, outlook, ics };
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
