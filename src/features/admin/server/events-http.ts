import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { json } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { attendanceChangeSchema } from '../../events/attendance';
import { resultsInputSchema, resultsPhotoIdSchema } from '../../events/results';
import { EVENT_SUBMISSION_IMAGE_MAX_BYTES } from '../../events/submissions';
import { eventIdSchema, eventInputSchema, type CommunityEvent } from '../../events/contracts';
import { repeatSchema, seriesScopeSchema } from '../../events/series';
import { deleteFollowingDates, extendSeries, saveSeriesDate, startSeries } from '../../events/server/series-store';
import { eventRegistrationSummary } from '../../events/registrations';
import { syncCommunityEvent } from '../../events/server/announce';
import { syncDiscordScheduledEvent } from '../../events/server/scheduled-event';
import { attendanceView, markAttendance, payAttendance, readAttendance } from '../../events/server/attendance-store';
import { readEventRegistration } from '../../events/server/registrations-store';
import {
  addResultsPhoto,
  deleteResults,
  payPrizes,
  removeResultsPhoto,
  resultsHavePayments,
  saveResults,
  staffResultsView,
} from '../../events/server/results-store';
import { processResultsPhoto } from '../../events/server/submission-image';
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
      /**
       * Repeating events (#205). On a plain event, a rule makes it date 1 of a new series. On a series date it is read
       * only with scope `following`: a rule changes the series, `null` stops it after this date, leaving it out keeps it.
       */
      repeat: repeatSchema.nullable().optional(),
      /** Which dates of a series the save applies to; ignored for plain events. */
      scope: seriesScopeSchema.default('one'),
    })
    .strict(),
  z
    .object({
      action: z.literal('delete'),
      id: eventIdSchema,
      revision: z.number().int().positive(),
      scope: seriesScopeSchema.default('one'),
    })
    .strict(),
]);
const attendanceSchema = z.discriminatedUnion('action', [
  attendanceChangeSchema.extend({ action: z.literal('mark') }).strict(),
  z.object({ action: z.literal('pay') }).strict(),
]);

const revisionSchema = z.string().uuid();
const resultsSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('save'), revision: revisionSchema.nullable(), results: resultsInputSchema }).strict(),
  z.object({ action: z.literal('pay') }).strict(),
  z.object({ action: z.literal('photo-remove'), revision: revisionSchema, photoId: resultsPhotoIdSchema }).strict(),
]);
const photoFieldsSchema = z.object({ revision: revisionSchema, caption: z.string().trim().max(120) }).strict();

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
    const current =
      input.revision > 0 ? (await listCommunityEvents(true)).find((row) => row.id === input.id) : undefined;
    let saved: CommunityEvent;
    let touched: string[];
    let removed: string[] = [];
    if (current?.series) {
      const change = await saveSeriesDate(input.id, input.event, input.revision, input.scope, input.repeat);
      saved = change.event!;
      touched = change.changed;
      removed = change.deleted;
    } else if (input.repeat) {
      saved = await startSeries(input.id, input.event, input.revision, input.repeat);
      touched = [saved.id];
    } else {
      saved = await saveCommunityEvent(input.id, input.event, input.revision);
      touched = [saved.id];
    }
    // A new or changed rule may bring the next dates into the window now rather than at the next minute scan.
    if (saved.series && (input.scope === 'following' || !current?.series))
      touched.push(...(await extendSeries(saved.series.id).catch(() => [])));
    void recordAudit({
      event: input.revision === 0 ? 'community.event_created' : 'community.event_updated',
      outcome: 'success',
      actor: session.user.id,
      data: {
        eventId: saved.id,
        visibility: saved.visibility,
        status: saved.status,
        ...(saved.series
          ? { seriesId: saved.series.id, scope: input.scope, dates: touched.length + removed.length }
          : {}),
      },
    });
    // Publishing, editing and unpublishing all go through one sync, and the server's Discord Events tab follows the
    // same save; the minute scan retries a failed post. Deleted dates withdraw their posts the same way.
    for (const id of [...touched, ...removed]) {
      void syncCommunityEvent(id).catch(() => undefined);
      void syncDiscordScheduledEvent(id).catch(() => undefined);
    }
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
  // Paid (or started) results prizes keep the event as the record too. An unreadable results record refuses the
  // delete rather than guessing, so a payment can never lose the event it belongs to.
  if (await resultsHavePayments(input.id))
    throw new AppError(
      'Results prizes were paid for this event, so it is kept as the record. Set it to Completed or Draft instead.',
      409,
      'EVENT_HAS_PAYOUTS',
      true,
    );
  const target = (await listCommunityEvents(true)).find((row) => row.id === input.id);
  let removed = [input.id];
  let touched: string[] = [];
  if (target?.series && input.scope === 'following') {
    const change = await deleteFollowingDates(input.id, input.revision);
    removed = change.deleted;
    touched = change.changed;
  } else await deleteCommunityEvent(input.id, input.revision);
  for (const id of removed) await deleteResults(id).catch(() => undefined);
  void recordAudit({
    event: 'community.event_deleted',
    outcome: 'success',
    actor: session.user.id,
    data: {
      eventId: input.id,
      ...(target?.series ? { seriesId: target.series.id, scope: input.scope, dates: removed.length } : {}),
    },
  });
  for (const id of [...removed, ...touched]) {
    void syncCommunityEvent(id).catch(() => undefined);
    void syncDiscordScheduledEvent(id).catch(() => undefined);
  }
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

/** The results editor (#204): placements with winner accounts and payment state, photos and whether prizes can be paid. */
export async function getAdminResults(_request: Request, ctx: Context) {
  await requireAdminPageApi('admin-events');
  return json({ ok: true, results: await staffResultsView(await eventFor(ctx)) });
}

/**
 * Save the results, pay their Solaris prizes into the winners' player banks, or remove a photo. Every change re-renders
 * the event's Discord post, whose Results button appears once results are published.
 */
export async function postAdminResults(request: Request, ctx: Context) {
  const { session, sessionId } = await requireAdminPageApi('admin-events', request, 30);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, resultsSchema, 24 * 1024);
  const event = await eventFor(ctx);
  if (input.action === 'save') {
    await saveResults(event, input.results, input.revision, session.user.id);
    void syncCommunityEvent(event.id).catch(() => undefined);
    return json({ ok: true, results: await staffResultsView(event) });
  }
  if (input.action === 'pay') {
    const payout = await payPrizes(event, session.user.id);
    return json({ ok: true, payout, results: await staffResultsView(event) });
  }
  await removeResultsPhoto(event, input.photoId, input.revision, session.user.id);
  return json({ ok: true, results: await staffResultsView(event) });
}

/** Add one photo (multipart: `image`, `caption`, `revision`). The upload is re-encoded to a bounded WebP. */
export async function postAdminResultsPhoto(request: Request, ctx: Context) {
  const { session, sessionId } = await requireAdminPageApi('admin-events', request, 30);
  await requireStepUp(session, sessionId);
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('multipart/form-data'))
    throw new AppError('Upload the photo as multipart form data.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const body = await readBoundedBody(request, EVENT_SUBMISSION_IMAGE_MAX_BYTES + 16_384);
  if (!body) throw new AppError('The photo is too large.', 413, 'PAYLOAD_TOO_LARGE', true);
  let form: FormData;
  try {
    form = await new Response(body, { headers: { 'content-type': request.headers.get('content-type')! } }).formData();
  } catch {
    throw new AppError('The photo could not be read.', 400, 'INVALID_RESULTS_PHOTO', true);
  }
  const fields = photoFieldsSchema.safeParse({
    revision: String(form.get('revision') ?? ''),
    caption: String(form.get('caption') ?? ''),
  });
  if (!fields.success)
    throw new AppError('Check the photo caption and reload the results.', 400, 'INVALID_RESULTS_PHOTO', true);
  const file = form.get('image');
  if (!(file instanceof File) || !file.size)
    throw new AppError('Choose a photo to upload.', 400, 'INVALID_RESULTS_PHOTO', true);
  const event = await eventFor(ctx);
  const photo = await processResultsPhoto(new Uint8Array(await file.arrayBuffer()));
  await addResultsPhoto(
    event,
    { bytes: photo.bytes, caption: fields.data.caption },
    fields.data.revision,
    session.user.id,
  );
  return json({ ok: true, results: await staffResultsView(event) });
}
