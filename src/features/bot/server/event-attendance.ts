import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { NextResponse } from '../../../server/pages-api';
import { ATTENDANCE_LIMIT, discordIdSchema } from '../../events/attendance';
import { eventIdSchema, type CommunityEvent } from '../../events/contracts';
import { markAttendance, readAttendance } from '../../events/server/attendance-store';
import { listCommunityEvents } from '../../events/server/store';
import { atLeast } from '../../staff/model';
import { discordMemberStaffLevel } from '../../staff/server/levels';
import { refuseBotRequest } from './auth';

const attendanceSchema = z
  .object({
    eventId: eventIdSchema.nullable().default(null),
    staffUserId: discordIdSchema,
    present: z.array(discordIdSchema).max(ATTENDANCE_LIMIT),
  })
  .strict();

/** How early before its start an event's voice channel may already count, and how long after its start it still does. */
const EARLY_MS = 30 * 60_000;
const RECENT_MS = 24 * 3_600_000;

/** The event a voice-channel roll call is for when staff do not name one: the latest that started in the last day. */
function currentEvent(events: CommunityEvent[], now: number): CommunityEvent | null {
  return (
    events
      .filter((event) => event.status !== 'cancelled' && event.startsAt)
      .filter((event) => {
        const start = Date.parse(event.startsAt!);
        return start <= now + EARLY_MS && now - start <= RECENT_MS;
      })
      .sort((a, b) => b.startsAt!.localeCompare(a.startsAt!))[0] ?? null
  );
}

/**
 * Voice-channel roll call for a community event (`POST /api/v1/bot/events/attendance`). Staff run the bot's
 * `/server event-attendance` in or for the event voice channel; the bot sends who is in it. The staff member's tier is
 * re-checked here with Discord (moderator or higher). Members who signed up for the event are marked present; nobody
 * is paid: an administrator pays from Admin -> Events. The answer carries counts and the event, never names.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:event-attendance', limit: 30 });
  if (refused) return refused;
  const input = attendanceSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid attendance.' }, { status: 400 });
  const { eventId, staffUserId, present } = input.data;
  try {
    if (!atLeast(await discordMemberStaffLevel(staffUserId), 'moderator'))
      return NextResponse.json(
        { ok: false, error: 'Only dashboard staff can record attendance.', code: 'NOT_STAFF' },
        { status: 403 },
      );
    const now = Date.now();
    const events = await listCommunityEvents(false);
    const event = eventId ? (events.find((item) => item.id === eventId) ?? null) : currentEvent(events, now);
    if (!event)
      return NextResponse.json(
        {
          ok: false,
          error: eventId ? 'That event does not exist.' : 'No event started in the last day.',
          code: 'NO_EVENT',
        },
        { status: 404 },
      );
    if (event.status === 'cancelled' || !event.startsAt || Date.parse(event.startsAt) > now + EARLY_MS)
      return NextResponse.json(
        { ok: false, error: 'Attendance opens 30 minutes before the event starts.', code: 'NOT_STARTED' },
        { status: 409 },
      );
    const people = [...new Set(present)];
    const before = await readAttendance(event.id);
    const outcome = await markAttendance(
      event,
      people.map((userId) => ({ userId, attended: true })),
      staffUserId,
      'voice',
    );
    const record = await readAttendance(event.id);
    const appUrl = getServerEnv().APP_URL;
    return NextResponse.json({
      ok: true,
      apiVersion: '1',
      event: {
        id: event.id,
        title: event.title,
        startsAt: event.startsAt,
        attendeeSolaris: record.amount ?? String(event.attendeeSolaris),
      },
      attendance: {
        inChannel: people.length,
        marked: outcome.added,
        alreadyMarked: people.filter((userId) => before.marked.has(userId)).length,
        notSignedUp: outcome.notSignedUp.length,
        attended: record.marked.size,
        paid: record.paid.size,
        full: outcome.full,
      },
      url: appUrl ? new URL(`/admin/events?event=${event.id}`, appUrl).toString() : null,
    });
  } catch (error) {
    if (error instanceof AppError && error.statusCode < 500)
      return NextResponse.json({ ok: false, error: error.message, code: error.code }, { status: error.statusCode });
    return NextResponse.json({ ok: false, error: 'Event attendance is temporarily unavailable.' }, { status: 503 });
  }
}
