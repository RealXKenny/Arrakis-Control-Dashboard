import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { checkRateLimit, getClientAddress } from '../../../lib/security/rate-limit';
import { buildEventsCalendar } from '../calendar';
import { eventIdSchema } from '../contracts';
import { listCommunityEvents } from './store';

type Context = { params: Promise<{ eventId: string }> };

/**
 * Calendar apps subscribe without a dashboard sign-in, so the feed is public: published, scheduled events only, the
 * same text the Discord announcement already shows. Drafts, sign-ups and attendee identities never enter it.
 */
async function guard(request: Request) {
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => (headers[key] = value));
  const limit = await checkRateLimit(`v2:events-calendar:${getClientAddress({ headers })}`, {
    limit: 30,
    windowMs: 60_000,
  });
  if (!limit.allowed)
    throw new AppError('Too many calendar requests. Try again in a minute.', 429, 'CALENDAR_LIMITED', true);
}

function origin(request: Request): string {
  return getServerEnv().APP_URL ?? new URL(request.url).origin;
}

function calendarResponse(body: string, filename: string, download: boolean): Response {
  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${filename}"`,
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/** `/api/v2/events/calendar.ics`: every published, scheduled community event. */
export async function eventsCalendarFeed(request: Request): Promise<Response> {
  await guard(request);
  const events = await listCommunityEvents(false);
  return calendarResponse(buildEventsCalendar(events, origin(request)), 'arrakis-events.ics', false);
}

/** `/api/v2/events/<id>/calendar.ics`: one event as a file to open in Apple Calendar, Outlook and others. */
export async function eventCalendarFile(request: Request, ctx: Context): Promise<Response> {
  await guard(request);
  const id = eventIdSchema.safeParse((await ctx.params).eventId);
  if (!id.success) throw new AppError('Invalid event ID.', 400, 'INVALID_EVENT_ID', true);
  const event = (await listCommunityEvents(false)).find((item) => item.id === id.data);
  if (!event?.startsAt) throw new AppError('This event has no published schedule yet.', 404, 'EVENT_NOT_FOUND', true);
  return calendarResponse(buildEventsCalendar([event], origin(request), event.title), `${event.id}.ics`, true);
}
