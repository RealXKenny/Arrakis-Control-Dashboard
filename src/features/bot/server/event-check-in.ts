import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { NextResponse } from '../../../server/pages-api';
import { discordIdSchema } from '../../events/attendance';
import { checkInOpen, checkInWindow } from '../../events/check-in';
import { eventIdSchema } from '../../events/contracts';
import { markAttendance, readAttendance } from '../../events/server/attendance-store';
import { listCommunityEvents } from '../../events/server/store';
import { refuseBotRequest } from './auth';

const checkInSchema = z.object({ eventId: eventIdSchema, userId: discordIdSchema }).strict();

/**
 * Events whose check-in is open now (`GET /api/v1/bot/events/check-ins`): published, not cancelled, started less than
 * 30 minutes ago. The bot polls this every minute and posts one Check in button per event, once, in its
 * `EVENT_CHECK_IN_CHANNEL_ID`. Titles and times only; never who signed up.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:event-check-ins', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  try {
    const now = Date.now();
    const appUrl = getServerEnv().APP_URL;
    const events = (await listCommunityEvents(false))
      .filter((event) => checkInOpen(event, now))
      .map((event) => {
        const window = checkInWindow(event)!;
        return {
          id: event.id,
          title: event.title,
          startsAt: new Date(window.opensAt).toISOString(),
          closesAt: new Date(window.closesAt).toISOString(),
          url: appUrl ? new URL(`/events#${event.id}`, appUrl).toString() : null,
        };
      });
    return NextResponse.json({ ok: true, apiVersion: '1', events });
  } catch {
    return NextResponse.json({ ok: false, error: 'Event check-in is temporarily unavailable.' }, { status: 503 });
  }
}

/**
 * A member pressed Check in (`POST /api/v1/bot/events/check-in`, `{ eventId, userId }`). The press comes from Discord,
 * so the user id is the presser's own. Only members who signed up (seat or waiting list) are marked, only while check-in
 * is open, and the mark is recorded with source `check-in`. Nothing is paid here. The answer says what happened to this
 * one member and carries the event's title and reward per attendee, never other members.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:event-check-in', limit: 120 });
  if (refused) return refused;
  const input = checkInSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid check-in.' }, { status: 400 });
  const { eventId, userId } = input.data;
  try {
    const event = (await listCommunityEvents(false)).find((item) => item.id === eventId) ?? null;
    const window = event ? checkInWindow(event) : null;
    if (!event || !window)
      return NextResponse.json({ ok: false, error: 'That event does not exist.', code: 'NO_EVENT' }, { status: 404 });
    const now = Date.now();
    const answer = (outcome: 'checked-in' | 'already' | 'not-signed-up' | 'full' | 'not-open' | 'closed') =>
      NextResponse.json({
        ok: true,
        apiVersion: '1',
        outcome,
        event: {
          id: event.id,
          title: event.title,
          opensAt: new Date(window.opensAt).toISOString(),
          closesAt: new Date(window.closesAt).toISOString(),
          attendeeSolaris: String(event.attendeeSolaris),
        },
      });
    if (now < window.opensAt) return answer('not-open');
    if (now >= window.closesAt) return answer('closed');
    if ((await readAttendance(event.id)).marked.has(userId)) return answer('already');
    const outcome = await markAttendance(event, [{ userId, attended: true }], userId, 'check-in');
    if (outcome.notSignedUp.length) return answer('not-signed-up');
    if (outcome.full) return answer('full');
    // Added 0 without "full" means another press (or staff) marked them in between: they are in either way.
    return answer(outcome.added ? 'checked-in' : 'already');
  } catch (error) {
    if (error instanceof AppError && error.statusCode < 500)
      return NextResponse.json({ ok: false, error: error.message, code: error.code }, { status: error.statusCode });
    return NextResponse.json({ ok: false, error: 'Event check-in is temporarily unavailable.' }, { status: 503 });
  }
}
