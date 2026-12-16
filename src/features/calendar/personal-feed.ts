import { calendarStamp, EVENT_DEFAULT_DURATION_MS, escapeText, fold } from '../events/calendar';
import type { CalendarItem } from './model';

/**
 * Personal calendar feed (#162, March 2027 roadmap): an iCalendar document with only the community events a member
 * joined (registered or on the waiting list) and the guild operations they signed up for. Browser-safe and pure; the
 * server decides which items belong in it (see `server/personal-feed.ts`).
 *
 * Unlike the public community feed, this one is private: its address carries a secret token, it is served with
 * `no-store`, and it never includes other members' names, rosters or sign-up counts.
 */

/** Path of the feed for one token. The token is the only credential, so it must never be logged or shared. */
export const personalFeedPath = (token: string) => `/api/v2/calendar/personal/${encodeURIComponent(token)}.ics`;

/** Feed tokens: 32 random bytes as base64url (43 characters). */
export const PERSONAL_FEED_TOKEN = /^[A-Za-z0-9_-]{43}$/;

/** How long an unused link lives. Every calendar-app read (or a visit to the calendar page) extends it. */
export const PERSONAL_FEED_RETENTION_DAYS = 90;

/** Subscription links for a personal feed URL: `webcal:` for Apple Calendar/Outlook, Google takes the `cid`. */
export function personalFeedSubscription(feedUrl: string) {
  const webcal = feedUrl.replace(/^https?:/, 'webcal:');
  const google = new URL('https://calendar.google.com/calendar/r');
  google.searchParams.set('cid', webcal);
  return { feed: feedUrl, webcal, google: google.toString() };
}

function itemWindow(item: CalendarItem) {
  const start = Date.parse(item.startsAt);
  if (!Number.isFinite(start)) return null;
  const end = item.endsAt ? Date.parse(item.endsAt) : Number.NaN;
  return { start, end: Number.isFinite(end) && end > start ? end : start + EVENT_DEFAULT_DURATION_MS };
}

/**
 * The feed document. Each item keeps a stable UID (`<item id>@<host>`) so calendar apps update rather than duplicate
 * entries; an item that disappears (the member left the event) simply drops out of the next refresh, which is how
 * subscribed calendars remove it. `generatedAt` stamps DTSTAMP so the output is deterministic for tests.
 */
export function buildPersonalCalendar(items: CalendarItem[], appUrl: string, generatedAt: number): string {
  const host = new URL(appUrl).hostname || 'arrakis-control';
  const stamp = calendarStamp(generatedAt);
  const events = items.flatMap((item) => {
    const window = itemWindow(item);
    if (!window) return [];
    return [
      'BEGIN:VEVENT',
      `UID:personal-${item.id.replace(/[^A-Za-z0-9:_-]/g, '-')}@${host}`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${calendarStamp(window.start)}`,
      `DTEND:${calendarStamp(window.end)}`,
      `SUMMARY:${escapeText(item.title)}`,
      ...(item.description ? [`DESCRIPTION:${escapeText(item.description)}`] : []),
      `URL:${new URL(item.href, appUrl).toString()}`,
      `CATEGORIES:${item.category === 'operation' ? 'Guild operation' : 'Community event'}`,
      `STATUS:${item.state === 'cancelled' ? 'CANCELLED' : item.state === 'tentative' ? 'TENTATIVE' : 'CONFIRMED'}`,
      'TRANSP:OPAQUE',
      'END:VEVENT',
    ];
  });
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Arrakis Control//Personal calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:My Arrakis Control events',
    'X-WR-TIMEZONE:UTC',
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'X-PUBLISHED-TTL:PT1H',
    ...events,
    'END:VCALENDAR',
  ];
  return `${lines.map(fold).join('\r\n')}\r\n`;
}
