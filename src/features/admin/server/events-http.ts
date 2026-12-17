import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { json } from '../../../server/http';
import { attendanceChangeSchema } from '../../events/attendance';
import { eventIdSchema, eventInputSchema, type CommunityEvent } from '../../events/contracts';
import { eventRegistrationSummary } from '../../events/registrations';
import { syncCommunityEvent } from '../../events/server/announce';
import { syncDiscordScheduledEvent } from '../../events/server/scheduled-event';
import { attendanceView, markAttendance, payAttendance, readAttendance } from '../../events/server/attendance-store';
import { readEventRegistration } from '../../events/server/registrations-store';
import { deleteCommunityEvent, listCommunityEvents, saveCommunityEvent } from '../../events/server/store';
import { requireAdminPageApi } from './authorization';
import { readJson } from './http';
import { requireStepUp } from './step-up';

const eventSchema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('save'),
      id: eventIdSchema,
      revision: z.number().int().min(0),
      event: eventInputSchema,
    })
    .strict(),
  z.object({ action: z.literal('delete'), id: eventIdSchema, revision: z.number().int().positive() }).strict(),
]);
const attendanceSchema = z.discriminatedUnion('action', [
  attendanceChangeSchema.extend({ action: z.literal('mark') }).strict(),
  z.object({ action: z.literal('pay') }).strict(),
]);

type Context = { params: Promise<{ eventId: string }> };

/** Counts for the staff event list. A store that cannot be read shows as unknown, never as zero. */
async function summary(event: CommunityEvent) {
  const [registration, attendance] = await Promise.all([
    readEventRegistration(event.id).catch(() => null),
    readAttendance(event.id).catch(() => null),
  ]);
  const counts = registration ? eventRegistrationSummary(event, registration, '') : null;
  return {
    ...event,
    registered: counts?.registered ?? null,
    waiting: counts?.waiting ?? null,
    attended: attendance?.marked.size ?? null,
    paid: attendance?.paid.size ?? null,
  };
}

async function staffEvents() {
  return Promise.all((await listCommunityEvents(true)).map(summary));
}

async function eventFor(ctx: Context): Promise<CommunityEvent> {
  const id = eventIdSchema.safeParse((await ctx.params).eventId);
  const event = id.success ? (await listCommunityEvents(true)).find((row) => row.id === id.data) : undefined;
  if (!event) throw new AppError('This event no longer exists.', 404, 'EVENT_NOT_FOUND', true);
  return event;
}

/** Every event, drafts included, with sign-up and attendance counts. */
export async function getAdminEvents() {
  await requireAdminPageApi('admin-events');
  return json({ checkedAt: Date.now(), bankEnabled: getServerEnv().BANK_ENABLED, events: await staffEvents() });
}

/** Create, edit or delete an event. Revisions guard against overwriting a newer edit; Discord posts follow. */
export async function postAdminEvent(request: Request) {
  const { session, sessionId } = await requireAdminPageApi('admin-events', request, 30);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, eventSchema, 24 * 1024);
  if (input.action === 'save') {
    const saved = await saveCommunityEvent(input.id, input.event, input.revision);
    void recordAudit({
      event: input.revision === 0 ? 'community.event_created' : 'community.event_updated',
      outcome: 'success',
      actor: session.user.id,
      data: { eventId: saved.id, visibility: saved.visibility, status: saved.status },
    });
    // Publishing, editing and unpublishing all go through one sync; the minute scan retries a failed post.
    void syncCommunityEvent(saved.id).catch(() => undefined);
    // The server's Discord Events tab follows the same save; a failed sync is retried by the minute scan.
    void syncDiscordScheduledEvent(saved.id).catch(() => undefined);
    return json({ ok: true, event: saved, events: await staffEvents() });
  }
  const attendance = await readAttendance(input.id).catch(() => null);
  if (attendance?.paid.size)
    throw new AppError(
      'Attendance rewards were paid for this event, so it is kept as the record. Set it to Completed or Draft instead.',
      409,
      'EVENT_HAS_PAYOUTS',
      true,
    );
  await deleteCommunityEvent(input.id, input.revision);
  void recordAudit({
    event: 'community.event_deleted',
    outcome: 'success',
    actor: session.user.id,
    data: { eventId: input.id },
  });
  void syncCommunityEvent(input.id).catch(() => undefined);
  void syncDiscordScheduledEvent(input.id).catch(() => undefined);
  return json({ ok: true, events: await staffEvents() });
}

/** The sign-up list with attendance and payment state, for one event. */
export async function getAdminAttendance(_request: Request, ctx: Context) {
  await requireAdminPageApi('admin-events');
  return json({ ok: true, attendance: await attendanceView(await eventFor(ctx)) });
}

/** Mark who attended, or pay every marked attendee the event's reward into their player bank. */
export async function postAdminAttendance(request: Request, ctx: Context) {
  const { session, sessionId } = await requireAdminPageApi('admin-events', request, 30);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, attendanceSchema, 16 * 1024);
  const event = await eventFor(ctx);
  if (input.action === 'mark') {
    const outcome = await markAttendance(event, input.changes, session.user.id, 'staff');
    return json({ ok: true, outcome, attendance: await attendanceView(event) });
  }
  const payout = await payAttendance(event, session.user.id);
  return json({ ok: true, payout, attendance: await attendanceView(event) });
}
