import '../../../lib/assert-server';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';
import { communityEventKeys } from '../../../lib/redis/keys';
import { AppError } from '../../../lib/errors';
import { createLogger } from '../../../lib/logger';
import {
  communityEventSchema,
  eventIdSchema,
  eventInputSchema,
  EVENT_LIMIT,
  type CommunityEvent,
  type EventInput,
} from '../contracts';
import {
  occurrenceId,
  repeatSchema,
  SERIES_AHEAD_DAYS,
  SERIES_BASE_ID_MAX,
  SERIES_EVERY,
  SERIES_MAX_INDEX,
  stepFrom,
  withinUntil,
  type RepeatRule,
  type SeriesInfo,
  type SeriesScope,
} from '../series';
import { readAttendance } from './attendance-store';
import { readEventRegistration } from './registrations-store';
import { resultsHavePayments } from './results-store';
import { listCommunityEvents } from './store';

/**
 * Repeating events (#205). See `../series.ts` for the model: every date is an ordinary event record, and one series
 * record per repeating event (hash `communityEventKeys.series`, same `{community-events}` slot as the records) keeps
 * the rule, the content new dates copy, and `lastIndex`, the highest date ever created. `lastIndex` only grows, so a
 * date that staff deleted on its own is never created again by the minute scan.
 *
 * Every change goes through one Lua script (`APPLY`) that re-checks the revision of every event record it touches and
 * of the series record, then writes all of them, so an edit of "this and all later dates" either changes every date or
 * none, and two dashboard instances extending the same series cannot both create the same date.
 */

const log = createLogger('EVENTS');

const APPLY = `-- community-events:series-apply
local plan = cjson.decode(ARGV[1])
local creates = 0
local deletes = 0
for _, op in ipairs(plan.ops) do
  local old = redis.call('HGET', KEYS[1], op.id)
  if op.expect == 0 then
    if old then return 'conflict' end
    creates = creates + 1
  else
    if not old then return 'missing' end
    local ok, value = pcall(cjson.decode, old)
    if not ok or type(value) ~= 'table' or value.revision ~= op.expect then return 'conflict' end
    if op.delete then deletes = deletes + 1 end
  end
end
if creates > 0 and redis.call('HLEN', KEYS[1]) - deletes + creates > tonumber(plan.limit) + 1 then return 'full' end
if plan.seriesId then
  local old = redis.call('HGET', KEYS[2], plan.seriesId)
  if plan.seriesExpect == 0 then
    if old then return 'conflict' end
    if redis.call('HLEN', KEYS[2]) >= tonumber(plan.limit) then return 'series-full' end
  else
    if not old then return 'missing' end
    local ok, value = pcall(cjson.decode, old)
    if not ok or type(value) ~= 'table' or value.revision ~= plan.seriesExpect then return 'conflict' end
  end
end
for _, op in ipairs(plan.ops) do
  if op.delete then redis.call('HDEL', KEYS[1], op.id) else redis.call('HSET', KEYS[1], op.id, op.value) end
end
if plan.seriesId then redis.call('HSET', KEYS[2], plan.seriesId, plan.seriesValue) end
return 'ok'
`;

/** The series record. `template` is what new dates copy; `durationMs` is null for dates without an end time. */
export const seriesRecordSchema = z
  .object({
    id: eventIdSchema,
    revision: z.number().int().positive(),
    every: z.enum(SERIES_EVERY),
    until: z.string().datetime().nullable(),
    anchor: z.string().datetime(),
    anchorIndex: z.number().int().min(1).max(SERIES_MAX_INDEX),
    lastIndex: z.number().int().min(1).max(SERIES_MAX_INDEX),
    durationMs: z.number().int().positive().nullable(),
    template: eventInputSchema,
    /** Set by "delete this and all later dates": the minute scan creates no more dates. */
    ended: z.boolean(),
  })
  .strict();
export type SeriesRecord = z.infer<typeof seriesRecordSchema>;

type Op = { id: string; expect: number; value?: string; delete?: true };
type Plan = { ops: Op[]; series?: { id: string; expect: number; record: SeriesRecord } };

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Community events are temporarily unavailable.', 503, 'EVENTS_UNAVAILABLE', true);
  return redis;
}

const conflict = () =>
  new AppError(
    'This event changed or was already saved. Reload the event list before saving again.',
    409,
    'EVENT_CONFLICT',
    true,
  );

/** Run one plan atomically. Returns the script's answer; `ok` is the only answer that wrote anything. */
async function apply(plan: Plan): Promise<string> {
  for (const op of plan.ops) eventIdSchema.parse(op.id);
  const result = await storage().eval(
    APPLY,
    [communityEventKeys.records, communityEventKeys.series],
    [
      JSON.stringify({
        ops: plan.ops,
        limit: EVENT_LIMIT,
        ...(plan.series
          ? {
              seriesId: plan.series.id,
              seriesExpect: plan.series.expect,
              seriesValue: JSON.stringify(seriesRecordSchema.parse(plan.series.record)),
            }
          : {}),
      }),
    ],
  );
  if (typeof result !== 'string') throw new Error('Invalid event series response.');
  return result;
}

/** `apply` for staff saves: anything but `ok` becomes the same errors a plain event save shows. */
async function applyOrThrow(plan: Plan): Promise<void> {
  const result = await apply(plan);
  if (result === 'ok') return;
  if (result === 'conflict') throw conflict();
  if (result === 'missing') throw new AppError('This event no longer exists.', 404, 'EVENT_NOT_FOUND', true);
  if (result === 'full' || result === 'series-full')
    throw new AppError(
      `You can keep up to ${EVENT_LIMIT} events. Delete an older event first.`,
      409,
      'EVENT_LIMIT',
      true,
    );
  throw new Error('Invalid event series response.');
}

function parseSeries(value: unknown, id: string): SeriesRecord | null {
  if (typeof value !== 'string' || value.length > 32_768) return null;
  try {
    const parsed = seriesRecordSchema.safeParse(JSON.parse(value));
    return parsed.success && parsed.data.id === id ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function readSeries(id: string): Promise<SeriesRecord | null> {
  return parseSeries(await storage().command(['HGET', communityEventKeys.series, eventIdSchema.parse(id)]), id);
}

async function listSeries(): Promise<SeriesRecord[]> {
  const values = await storage().command(['HGETALL', communityEventKeys.series]);
  if (!Array.isArray(values) || values.length > EVENT_LIMIT * 2) throw new Error('Invalid event series response.');
  const rows: SeriesRecord[] = [];
  for (let index = 0; index < values.length; index += 2) {
    const record = parseSeries(values[index + 1], String(values[index]));
    if (record) rows.push(record);
    else log.warn('Unreadable repeating event record skipped', { seriesId: String(values[index]).slice(0, 80) });
  }
  return rows;
}

const durationOf = (input: EventInput) =>
  input.startsAt && input.endsAt ? Date.parse(input.endsAt) - Date.parse(input.startsAt) : null;
const endOf = (start: string, durationMs: number | null) =>
  durationMs === null ? null : new Date(Date.parse(start) + durationMs).toISOString();
/** Start of date `index` under the series' current anchor. */
const startOf = (series: Pick<SeriesRecord, 'anchor' | 'anchorIndex' | 'every'>, index: number) =>
  stepFrom(series.anchor, series.every, index - series.anchorIndex);
const infoOf = (series: SeriesRecord, index: number, detached = false): SeriesInfo => ({
  id: series.id,
  index,
  every: series.every,
  until: series.until,
  detached,
});
/** New dates open for sign-ups like the template did; a finished or cancelled template still starts as upcoming. */
const freshStatus = (status: CommunityEvent['status']): CommunityEvent['status'] =>
  status === 'open' ? 'open' : 'upcoming';

function eventJson(event: CommunityEvent): string {
  return JSON.stringify(communityEventSchema.parse(event));
}

/**
 * Whether a date carries anything members or staff did, so trimming a series keeps it rather than deleting it.
 * `paymentsOnly` limits the check to paid attendance rewards and results prizes, the rule a plain delete already
 * follows. A store that cannot be read counts as activity: the date is kept, never lost.
 */
async function hasActivity(id: string, paymentsOnly: boolean): Promise<boolean> {
  try {
    const [attendance, prizes, registration] = await Promise.all([
      readAttendance(id),
      resultsHavePayments(id),
      paymentsOnly ? null : readEventRegistration(id),
    ]);
    if (attendance.paid.size || prizes) return true;
    return !paymentsOnly && (attendance.marked.size > 0 || (registration?.entries.length ?? 0) > 0);
  } catch {
    return true;
  }
}

/**
 * Turn a new or existing plain event into date 1 of a repeating series. The id becomes the series id, so it must
 * leave room for `-520`. Returns the saved event; the caller then runs `extendSeries` to create the next dates.
 */
export async function startSeries(
  id: string,
  input: EventInput,
  revision: number,
  repeat: RepeatRule,
): Promise<CommunityEvent> {
  eventIdSchema.parse(id);
  const data = eventInputSchema.parse(input);
  const rule = repeatSchema.parse(repeat);
  if (id.length > SERIES_BASE_ID_MAX)
    throw new AppError('This event id is too long to repeat. Create a new event instead.', 400, 'EVENT_INVALID', true);
  if (!data.startsAt)
    throw new AppError('Set a start time before making the event repeat.', 400, 'EVENT_INVALID', true);
  if (!withinUntil(data.startsAt, rule.until))
    throw new AppError('The last day must be on or after the first date.', 400, 'EVENT_INVALID', true);
  const events = await listCommunityEvents(true);
  const existing = revision > 0 ? events.find((event) => event.id === id) : undefined;
  if (revision > 0 && !existing) throw new AppError('This event no longer exists.', 404, 'EVENT_NOT_FOUND', true);
  if (existing?.series) throw conflict();
  const now = new Date().toISOString();
  const record: SeriesRecord = {
    id,
    revision: 1,
    every: rule.every,
    until: rule.until,
    anchor: data.startsAt,
    anchorIndex: 1,
    lastIndex: 1,
    durationMs: durationOf(data),
    template: data,
    ended: false,
  };
  const event: CommunityEvent = {
    ...data,
    id,
    revision: revision + 1,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    series: infoOf(record, 1),
  };
  await applyOrThrow({
    ops: [{ id, expect: revision, value: eventJson(event) }],
    series: { id, expect: 0, record },
  });
  return event;
}

/**
 * Create the dates of one series that fall inside its window (`SERIES_AHEAD_DAYS`), oldest first. Dates whose time
 * has already passed (the dashboard was down for a while) are skipped rather than created late. Stops quietly at the
 * last day, `SERIES_MAX_INDEX`, the event limit (logged) or when another instance changed the series first; the next
 * minute scan carries on. Returns the ids it created.
 */
export async function extendSeries(seriesId: string, now = Date.now()): Promise<string[]> {
  const created: string[] = [];
  // A handful of rounds covers every window (a weekly series has at most three dates ahead); the cap keeps a damaged
  // record from looping.
  for (let round = 0; round < 6; round += 1) {
    const series = await readSeries(seriesId);
    if (!series || series.ended) break;
    let next = series.lastIndex + 1;
    while (next <= SERIES_MAX_INDEX) {
      const start = startOf(series, next);
      const end = Date.parse(endOf(start, series.durationMs) ?? start);
      if (end >= now) break;
      next += 1;
    }
    if (next > SERIES_MAX_INDEX) break;
    const startsAt = startOf(series, next);
    if (!withinUntil(startsAt, series.until)) break;
    if (Date.parse(startsAt) > now + SERIES_AHEAD_DAYS[series.every] * 86_400_000) break;
    const id = occurrenceId(series.id, next);
    const stamp = new Date(now).toISOString();
    const event: CommunityEvent = {
      ...series.template,
      status: freshStatus(series.template.status),
      startsAt,
      endsAt: endOf(startsAt, series.durationMs),
      id,
      revision: 1,
      createdAt: stamp,
      updatedAt: stamp,
      series: infoOf(series, next),
    };
    const result = await apply({
      ops: [{ id, expect: 0, value: eventJson(event) }],
      series: {
        id: series.id,
        expect: series.revision,
        record: { ...series, revision: series.revision + 1, lastIndex: next },
      },
    });
    if (result === 'ok') {
      created.push(id);
      continue;
    }
    if (result === 'full')
      log.warn('Repeating event paused at the event limit', { seriesId: series.id, limit: EVENT_LIMIT });
    // `conflict`: another instance or a staff edit changed the series first; the next scan reads it again.
    break;
  }
  return created;
}

/** Extend every running series; one damaged or busy series never stops the others. Returns the created ids. */
export async function extendAllSeries(now = Date.now()): Promise<string[]> {
  const created: string[] = [];
  for (const series of await listSeries()) {
    if (series.ended) continue;
    try {
      created.push(...(await extendSeries(series.id, now)));
    } catch (error) {
      log.warn('Repeating event could not be extended', {
        seriesId: series.id,
        reason: error instanceof Error ? error.message : 'unknown',
      });
    }
  }
  return created;
}

export type SeriesChange = { event: CommunityEvent | null; changed: string[]; deleted: string[] };

/**
 * Save one date of a series.
 *
 * - `one`: only this date changes and it is marked detached, so later "all later dates" edits leave it alone.
 * - `following`: this date becomes the series' new anchor; every later, not detached date moves to its new place
 *   (same step from the anchor, same length) and takes the new content, keeping its own status. `repeat` changes the
 *   rule; `null` stops the series after this date. Later dates past a new last day are deleted, or detached and kept
 *   when members signed up, attended or were paid. New dates copy the new content.
 */
export async function saveSeriesDate(
  id: string,
  input: EventInput,
  revision: number,
  scope: SeriesScope,
  repeat: RepeatRule | null | undefined,
): Promise<SeriesChange> {
  eventIdSchema.parse(id);
  const data = eventInputSchema.parse(input);
  const events = await listCommunityEvents(true);
  const existing = events.find((event) => event.id === id);
  if (!existing) throw new AppError('This event no longer exists.', 404, 'EVENT_NOT_FOUND', true);
  if (existing.revision !== revision) throw conflict();
  const info = existing.series;
  if (!info) throw new AppError('This event does not repeat.', 400, 'EVENT_INVALID', true);
  const stamp = new Date().toISOString();
  const base = { id, revision: revision + 1, createdAt: existing.createdAt, updatedAt: stamp };
  if (scope === 'one') {
    const event: CommunityEvent = { ...data, ...base, series: { ...info, detached: true } };
    await applyOrThrow({ ops: [{ id, expect: revision, value: eventJson(event) }] });
    return { event, changed: [id], deleted: [] };
  }
  if (!data.startsAt) throw new AppError('A repeating date needs a start time.', 400, 'EVENT_INVALID', true);
  const series = await readSeries(info.id);
  if (!series) throw new AppError('This repeating event no longer exists.', 404, 'EVENT_NOT_FOUND', true);
  const rule =
    repeat === undefined
      ? { every: series.every, until: series.until }
      : repeat === null
        ? { every: series.every, until: data.startsAt }
        : repeatSchema.parse(repeat);
  if (!withinUntil(data.startsAt, rule.until))
    throw new AppError('The last day must be on or after this date.', 400, 'EVENT_INVALID', true);
  const next: SeriesRecord = {
    ...series,
    revision: series.revision + 1,
    every: rule.every,
    until: rule.until,
    anchor: data.startsAt,
    anchorIndex: info.index,
    durationMs: durationOf(data),
    template: data,
    ended: false,
  };
  const event: CommunityEvent = { ...data, ...base, series: infoOf(next, info.index) };
  const ops: Op[] = [{ id, expect: revision, value: eventJson(event) }];
  const changed = [id];
  const deleted: string[] = [];
  const later = events.filter(
    (row) => row.series?.id === series.id && row.series.index > info.index && !row.series.detached,
  );
  for (const row of later) {
    const index = row.series!.index;
    const startsAt = startOf(next, index);
    if (!withinUntil(startsAt, next.until)) {
      if (await hasActivity(row.id, false)) {
        ops.push({
          id: row.id,
          expect: row.revision,
          value: eventJson({
            ...row,
            revision: row.revision + 1,
            updatedAt: stamp,
            series: infoOf(next, index, true),
          }),
        });
        changed.push(row.id);
      } else {
        ops.push({ id: row.id, expect: row.revision, delete: true });
        deleted.push(row.id);
      }
      continue;
    }
    ops.push({
      id: row.id,
      expect: row.revision,
      value: eventJson({
        ...data,
        status: row.status,
        startsAt,
        endsAt: endOf(startsAt, next.durationMs),
        id: row.id,
        revision: row.revision + 1,
        createdAt: row.createdAt,
        updatedAt: stamp,
        series: infoOf(next, index),
      }),
    });
    changed.push(row.id);
  }
  await applyOrThrow({ ops, series: { id: series.id, expect: series.revision, record: next } });
  return { event, changed, deleted };
}

/**
 * Delete "this and all later dates" and stop the series. The caller has already refused the delete when this date
 * holds payments. Later dates with paid attendance or results prizes are kept as the record (detached), the same rule
 * a plain delete follows; every other later date goes, sign-ups included, as with a plain delete.
 */
export async function deleteFollowingDates(id: string, revision: number): Promise<SeriesChange> {
  eventIdSchema.parse(id);
  const events = await listCommunityEvents(true);
  const existing = events.find((event) => event.id === id);
  if (!existing) throw new AppError('This event no longer exists.', 404, 'EVENT_NOT_FOUND', true);
  if (existing.revision !== revision) throw conflict();
  const info = existing.series;
  if (!info) throw new AppError('This event does not repeat.', 400, 'EVENT_INVALID', true);
  const series = await readSeries(info.id);
  const ops: Op[] = [{ id, expect: revision, delete: true }];
  const changed: string[] = [];
  const deleted = [id];
  const stamp = new Date().toISOString();
  for (const row of events.filter((r) => r.series?.id === info.id && r.series.index > info.index)) {
    if (await hasActivity(row.id, true)) {
      if (row.series!.detached) continue;
      ops.push({
        id: row.id,
        expect: row.revision,
        value: eventJson({
          ...row,
          revision: row.revision + 1,
          updatedAt: stamp,
          series: { ...row.series!, detached: true },
        }),
      });
      changed.push(row.id);
    } else {
      ops.push({ id: row.id, expect: row.revision, delete: true });
      deleted.push(row.id);
    }
  }
  await applyOrThrow({
    ops,
    ...(series
      ? {
          series: {
            id: series.id,
            expect: series.revision,
            record: { ...series, revision: series.revision + 1, ended: true },
          },
        }
      : {}),
  });
  return { event: null, changed, deleted };
}
