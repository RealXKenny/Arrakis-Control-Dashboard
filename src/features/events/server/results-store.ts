import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { bankKeys, communityEventKeys } from '../../../lib/redis/keys';
import { recordAudit } from '../../../lib/security/audit';
import { vaultStore } from '../../bank/server/vault-store';
import { readDirectoryEntry } from '../../staff/server/member-directory';
import type { CommunityEvent } from '../contracts';
import {
  RESULT_PHOTOS,
  byPlace,
  resultsPhotoUrl,
  resultsRecordSchema,
  sumSolaris,
  type EventResultsView,
  type PrizePayout,
  type PlacementInput,
  type ResultsAttendanceView,
  type ResultsInput,
  type ResultsRecord,
  type StaffPlacementView,
  type StaffResultsView,
} from '../results';
import { EVENT_SUBMISSION_STORED_IMAGE_MAX_BYTES } from '../submissions';
import { readAttendance } from './attendance-store';

/**
 * Event results (#204), one hash per event in the `{community-events}` slot (so the save script can see the event's
 * payout lock in the same slot):
 *
 *   record          the results JSON (`resultsRecordSchema`): placements, note, published flag, photo list, revision
 *   paying:<place>  a prize payment that was started: JSON { owner, amount }. Written BEFORE the bank credit, so a
 *                   crash between the credit and the `paid:` marker can never let the place be given to someone else
 *                   and paid twice. The next payout run finishes it with the same owner and amount.
 *   paid:<place>    a prize the bank confirmed: JSON { owner, amount, at, by }
 *
 * The bank credit is the vault step `event-prize:<event>:<place>` in the winner's own bank. Vault steps apply once per
 * key, so paying again after a timeout, a crash or a second press never credits anyone twice. A place counts as paid
 * on every page only while the `paid:` marker AND that bank step both exist, so what members see always matches the
 * bank records ("Prizes paid match the bank records").
 *
 * Photos are stored one key each (base64 of the re-encoded WebP, see `processResultsPhoto`) and listed in the record.
 * Results have no expiry: they are the event's permanent record, removed only with the event itself.
 */
const LOCK_MS = 120_000;
const OWNER = /^\d{15,25}$/;
/** 10 places with at most a `paying:` and a `paid:` marker each, plus the record. */
const MAX_FIELDS = 21;
const RECORD_MAX = 64 * 1024;
/** How long finished results stay in the bot's feed, so a bot that was offline still posts them. */
export const RESULTS_FEED_DAYS = 14;

/**
 * Compare-and-set save of the results record.
 *
 * KEYS[1] results hash, KEYS[2] payout lock.
 * ARGV[1] expected revision ('' when no results exist yet), ARGV[2] new record JSON, ARGV[3] JSON object
 * place -> "<owner>|<amount>" of the new record's Solaris prizes.
 *
 * Refuses with 'busy' while a payout runs, 'conflict' when someone else saved first, and 'locked' when a place whose
 * prize was paid (or is being paid) would change its winner account or amount, or disappear.
 */
const SAVE = `-- event-results-save
if redis.call('EXISTS', KEYS[2]) == 1 then return 'busy' end
local current = redis.call('HGET', KEYS[1], 'record')
local revision = ''
if current then
  local ok, value = pcall(cjson.decode, current)
  if not ok or type(value) ~= 'table' or type(value.revision) ~= 'string' then return 'corrupt' end
  revision = value.revision
end
if revision ~= ARGV[1] then return 'conflict' end
local prizes = cjson.decode(ARGV[3])
for _, field in ipairs(redis.call('HKEYS', KEYS[1])) do
  local place = string.match(field, '^paid:(%d+)$') or string.match(field, '^paying:(%d+)$')
  if place then
    local ok, marker = pcall(cjson.decode, redis.call('HGET', KEYS[1], field))
    if not ok or type(marker) ~= 'table' then return 'corrupt' end
    if prizes[place] ~= (tostring(marker.owner) .. '|' .. tostring(marker.amount)) then return 'locked' end
  end
end
redis.call('HSET', KEYS[1], 'record', ARGV[2])
return 'ok'
`;
const RELEASE = `-- event-results-unlock
if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end
return 0
`;

type Marker = { owner: string; amount: string };
type PaidMarker = Marker & { at: string; by: string };
export type ResultsState = {
  record: ResultsRecord | null;
  paying: Map<number, Marker>;
  paid: Map<number, PaidMarker>;
};

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Event results are temporarily unavailable.', 503, 'RESULTS_UNAVAILABLE', true);
  return redis;
}

function unavailable(): never {
  throw new AppError('Event results are temporarily unavailable.', 503, 'RESULTS_UNAVAILABLE', true);
}

function parseMarker(raw: unknown): (Marker & Partial<PaidMarker>) | null {
  if (typeof raw !== 'string' || raw.length > 512) return null;
  try {
    const value = JSON.parse(raw) as Record<string, unknown> | null;
    if (
      !value ||
      typeof value.owner !== 'string' ||
      !OWNER.test(value.owner) ||
      typeof value.amount !== 'string' ||
      !/^[1-9]\d{0,12}$/.test(value.amount)
    )
      return null;
    return value as Marker & Partial<PaidMarker>;
  } catch {
    return null;
  }
}

/**
 * Everything stored for one event's results. A record that fails validation is treated as an outage (503), never as
 * "no results", so a damaged record cannot be silently overwritten by a fresh save.
 */
export async function readResultsState(eventId: string): Promise<ResultsState> {
  const raw = await storage().command(['HGETALL', communityEventKeys.results(eventId)]);
  if (!Array.isArray(raw) || raw.length > MAX_FIELDS * 2) unavailable();
  const state: ResultsState = { record: null, paying: new Map(), paid: new Map() };
  for (let index = 0; index + 1 < raw.length; index += 2) {
    const field = String(raw[index]);
    const value = raw[index + 1];
    if (field === 'record') {
      if (typeof value !== 'string' || value.length > RECORD_MAX) unavailable();
      let parsed: unknown;
      try {
        parsed = JSON.parse(value);
      } catch {
        unavailable();
      }
      const record = resultsRecordSchema.safeParse(parsed);
      if (!record.success) unavailable();
      state.record = record.data;
      continue;
    }
    const match = /^(paid|paying):(\d{1,2})$/.exec(field);
    if (!match) continue;
    const marker = parseMarker(value);
    if (!marker) unavailable();
    const place = Number(match[2]);
    if (match[1] === 'paying') state.paying.set(place, { owner: marker.owner, amount: marker.amount });
    else
      state.paid.set(place, {
        owner: marker.owner,
        amount: marker.amount,
        at: typeof marker.at === 'string' ? marker.at : '',
        by: typeof marker.by === 'string' ? marker.by : '',
      });
  }
  return state;
}

/** Which bank steps for this event's prizes really landed, by place. One HEXISTS per paid marker. */
async function confirmedPrizes(eventId: string, paid: ResultsState['paid']): Promise<Set<number>> {
  const redis = storage();
  const places = [...paid.keys()];
  const found = await Promise.all(
    places.map((place) =>
      redis.command(['HEXISTS', bankKeys.steps(paid.get(place)!.owner), prizeStep(eventId, place)]),
    ),
  );
  return new Set(places.filter((_, index) => Number(found[index]) === 1));
}

const prizeStep = (eventId: string, place: number) => `event-prize:${eventId}:${place}`;

/**
 * Results can be paid and shown once the event is over: marked Completed by staff, or past its end time. Cancelled
 * events have no results.
 */
export function resultsOpen(event: CommunityEvent, now = Date.now()): boolean {
  if (event.status === 'cancelled') return false;
  return event.status === 'completed' || (Boolean(event.endsAt) && Date.parse(event.endsAt!) <= now);
}

function prizeMap(placements: readonly PlacementInput[]): Record<string, string> {
  return Object.fromEntries(
    placements
      .filter((row) => row.owner && row.prizeSolaris !== '0')
      .map((row) => [String(row.place), `${row.owner}|${row.prizeSolaris}`]),
  );
}

function checkSave(result: unknown): void {
  if (result === 'ok') return;
  if (result === 'busy')
    throw new AppError('Prizes are being paid right now. Try again in a moment.', 409, 'RESULTS_BUSY', true);
  if (result === 'conflict')
    throw new AppError(
      'These results changed since you opened them. Reload them before saving again.',
      409,
      'RESULTS_CONFLICT',
      true,
    );
  if (result === 'locked')
    throw new AppError(
      'A prize was already paid for one of these places, so its winner and Solaris amount can no longer change.',
      409,
      'RESULTS_PRIZE_PAID',
      true,
    );
  unavailable();
}

/** Writes `next` if the stored revision is still `expected` ('' for none). Returns the saved record. */
async function writeRecord(eventId: string, expected: string, next: ResultsRecord): Promise<ResultsRecord> {
  const checked = resultsRecordSchema.parse(next);
  checkSave(
    await storage().eval(
      SAVE,
      [communityEventKeys.results(eventId), communityEventKeys.resultsLock(eventId)],
      [expected, JSON.stringify(checked), JSON.stringify(prizeMap(checked.placements))],
    ),
  );
  return checked;
}

/**
 * Save placements, the note and the published flag. `revision` is the revision the editor loaded (null when there
 * were no results yet). Photos are kept as they are; they have their own actions.
 */
export async function saveResults(
  event: CommunityEvent,
  input: ResultsInput,
  revision: string | null,
  by: string,
): Promise<ResultsRecord> {
  if (event.status === 'cancelled')
    throw new AppError('This event was cancelled, so it has no results.', 409, 'RESULTS_NOT_OPEN', true);
  const { record } = await readResultsState(event.id);
  if ((record?.revision ?? null) !== revision) checkSave('conflict');
  const saved = await writeRecord(event.id, record?.revision ?? '', {
    revision: randomUUID(),
    updatedAt: new Date().toISOString(),
    placements: byPlace(input.placements),
    note: input.note,
    published: input.published,
    photos: record?.photos ?? [],
  });
  void recordAudit({
    event: 'community.event_results_saved',
    outcome: 'success',
    actor: by,
    data: { eventId: event.id, places: saved.placements.length, published: saved.published },
  });
  return saved;
}

/**
 * Pay every unpaid Solaris prize into the winner's player bank. One run per event at a time (results saves wait for
 * it); a winner whose bank is full is refused, and a credit that was not confirmed is reported as failed and finished
 * by the next run. Paying again is always safe.
 */
export async function payPrizes(event: CommunityEvent, by: string, now = Date.now()): Promise<PrizePayout> {
  if (!getServerEnv().BANK_ENABLED)
    throw new AppError('The player bank is turned off, so prizes cannot be paid yet.', 403, 'FEATURE_DISABLED', true);
  if (!resultsOpen(event, now))
    throw new AppError(
      event.status === 'cancelled'
        ? 'This event was cancelled, so no prizes can be paid.'
        : 'Prizes can be paid once the event has ended or is marked Completed.',
      409,
      'PAYOUT_NOT_OPEN',
      true,
    );
  const redis = storage();
  const key = communityEventKeys.results(event.id);
  const lock = communityEventKeys.resultsLock(event.id);
  const token = randomUUID();
  if ((await redis.command(['SET', lock, token, 'NX', 'PX', LOCK_MS])) !== 'OK')
    throw new AppError('Prizes for this event are already being paid. Refresh in a moment.', 409, 'PAYOUT_BUSY', true);
  try {
    // Read under the lock: no save can change a place between this read and the credits below.
    const state = await readResultsState(event.id);
    if (!state.record) throw new AppError('Save the results first.', 409, 'NO_RESULTS', true);
    const due = new Map<number, Marker>(state.paying);
    for (const row of state.record.placements)
      if (row.owner && row.prizeSolaris !== '0' && !state.paid.has(row.place) && !due.has(row.place))
        due.set(row.place, { owner: row.owner, amount: row.prizeSolaris });
    const result: PrizePayout = { paid: 0, total: '0', refused: [], failed: [] };
    const credited: string[] = [];
    for (const [place, marker] of [...due].sort((a, b) => a[0] - b[0])) {
      if (state.paid.has(place)) {
        // A run that crashed after writing `paid:` but before clearing `paying:`.
        await redis.command(['HDEL', key, `paying:${place}`]);
        continue;
      }
      // Intent first: from here on this place's winner and amount are fixed until the credit is settled.
      await redis.command(['HSET', key, `paying:${place}`, JSON.stringify(marker)]);
      try {
        await vaultStore.apply(marker.owner, {
          type: 'credit_solaris',
          key: prizeStep(event.id, place),
          amount: BigInt(marker.amount),
          flow: 'event',
        });
      } catch (error) {
        if ((error as { code?: unknown } | null)?.code === 'BALANCE_LIMIT') {
          // Refused by the bank: nothing landed, so the place may be edited again.
          await redis.command(['HDEL', key, `paying:${place}`]);
          result.refused.push(place);
        } else {
          // Unknown outcome: keep the intent so the next run repeats this exact credit (the step makes it land once).
          result.failed.push(place);
        }
        continue;
      }
      const paid: PaidMarker = { ...marker, at: new Date().toISOString(), by };
      await redis.command(['HSET', key, `paid:${place}`, JSON.stringify(paid)]);
      await redis.command(['HDEL', key, `paying:${place}`]);
      credited.push(marker.amount);
      result.paid += 1;
    }
    result.total = sumSolaris(credited);
    void recordAudit({
      event: 'community.event_prizes_paid',
      outcome: result.failed.length ? 'failure' : 'success',
      actor: by,
      data: {
        eventId: event.id,
        paid: result.paid,
        total: result.total,
        refused: result.refused.length,
        failed: result.failed.length,
      },
    });
    return result;
  } finally {
    await redis.eval(RELEASE, [lock], [token]).catch(() => undefined);
  }
}

/** Store a re-encoded photo and list it on the results. Results must be saved first. */
export async function addResultsPhoto(
  event: CommunityEvent,
  photo: { bytes: Buffer; caption: string },
  revision: string,
  by: string,
): Promise<ResultsRecord> {
  const { record } = await readResultsState(event.id);
  if (!record) throw new AppError('Save the results before adding photos.', 409, 'NO_RESULTS', true);
  if (record.revision !== revision) checkSave('conflict');
  if (record.photos.length >= RESULT_PHOTOS)
    throw new AppError(`Results can show up to ${RESULT_PHOTOS} photos.`, 409, 'RESULTS_PHOTO_LIMIT', true);
  const id = randomUUID();
  const photoKey = communityEventKeys.resultsPhoto(event.id, id);
  const redis = storage();
  await redis.command(['SET', photoKey, photo.bytes.toString('base64')]);
  try {
    const saved = await writeRecord(event.id, record.revision, {
      ...record,
      revision: randomUUID(),
      updatedAt: new Date().toISOString(),
      photos: [...record.photos, { id, caption: photo.caption, at: new Date().toISOString() }],
    });
    void recordAudit({
      event: 'community.event_results_photo_added',
      outcome: 'success',
      actor: by,
      data: { eventId: event.id, photoId: id },
    });
    return saved;
  } catch (error) {
    // The photo was never listed, so nothing can reach it: remove the bytes again.
    await redis.command(['DEL', photoKey]).catch(() => undefined);
    throw error;
  }
}

export async function removeResultsPhoto(
  event: CommunityEvent,
  photoId: string,
  revision: string,
  by: string,
): Promise<ResultsRecord> {
  const { record } = await readResultsState(event.id);
  if (!record) throw new AppError('These results no longer exist.', 404, 'RESULTS_NOT_FOUND', true);
  if (record.revision !== revision) checkSave('conflict');
  if (!record.photos.some((photo) => photo.id === photoId))
    throw new AppError('This photo was already removed.', 404, 'RESULTS_PHOTO_NOT_FOUND', true);
  const saved = await writeRecord(event.id, record.revision, {
    ...record,
    revision: randomUUID(),
    updatedAt: new Date().toISOString(),
    photos: record.photos.filter((photo) => photo.id !== photoId),
  });
  // Unlisted first, then deleted: a reader never finds a listed photo without its bytes.
  await storage()
    .command(['DEL', communityEventKeys.resultsPhoto(event.id, photoId)])
    .catch(() => undefined);
  void recordAudit({
    event: 'community.event_results_photo_removed',
    outcome: 'success',
    actor: by,
    data: { eventId: event.id, photoId },
  });
  return saved;
}

/** The stored WebP bytes of a listed photo, or null. Checked to be a WebP of the stored size limit. */
export async function readResultsPhoto(eventId: string, photoId: string): Promise<Buffer | null> {
  const raw = await storage().command(['GET', communityEventKeys.resultsPhoto(eventId, photoId)]);
  if (typeof raw !== 'string' || raw.length > EVENT_SUBMISSION_STORED_IMAGE_MAX_BYTES * 2) return null;
  const bytes = Buffer.from(raw, 'base64');
  if (
    !bytes.length ||
    bytes.length > EVENT_SUBMISSION_STORED_IMAGE_MAX_BYTES ||
    bytes.toString('ascii', 0, 4) !== 'RIFF' ||
    bytes.toString('ascii', 8, 12) !== 'WEBP'
  )
    return null;
  return bytes;
}

/**
 * Whether the event's results may be removed with the event. Any paid or started prize keeps the event as the record,
 * exactly like attendance rewards do.
 */
export async function resultsHavePayments(eventId: string): Promise<boolean> {
  const state = await readResultsState(eventId);
  return state.paid.size > 0 || state.paying.size > 0;
}

/** Remove an event's results and photos (only after `resultsHavePayments` said no). */
export async function deleteResults(eventId: string): Promise<void> {
  const state = await readResultsState(eventId);
  const keys = [
    communityEventKeys.results(eventId),
    ...(state.record?.photos ?? []).map((photo) => communityEventKeys.resultsPhoto(eventId, photo.id)),
  ];
  const redis = storage();
  // One DEL per key: photo keys are in the same slot, but separate commands keep this safe on any Redis layout.
  for (const key of keys) await redis.command(['DEL', key]);
}

/** Attendance summary for the results page; null when attendance cannot be read (shown as unknown, never zero). */
async function attendanceSummary(eventId: string): Promise<ResultsAttendanceView | null> {
  try {
    const record = await readAttendance(eventId);
    const paid = [...record.paid.values()];
    return {
      attended: record.marked.size,
      paid: paid.length,
      amountEach: record.amount ?? '0',
      totalPaid: sumSolaris(paid.map((row) => row.amount)),
    };
  } catch {
    return null;
  }
}

/**
 * The members' view of published results, or null when there are none to show (no record, not published, or the
 * event is not over). Shows names and prizes only, never Discord accounts.
 */
export async function publicResultsView(event: CommunityEvent, now = Date.now()): Promise<EventResultsView | null> {
  if (event.visibility !== 'published' || !resultsOpen(event, now)) return null;
  const state = await readResultsState(event.id);
  if (!state.record?.published) return null;
  const [confirmed, attendance] = await Promise.all([
    confirmedPrizes(event.id, state.paid),
    attendanceSummary(event.id),
  ]);
  const placements = byPlace(state.record.placements).map((row) => {
    const paid = confirmed.has(row.place) ? state.paid.get(row.place)! : null;
    return {
      place: row.place,
      name: row.name,
      prizeSolaris: row.prizeSolaris,
      prizeItems: row.prizeItems,
      paid: paid ? { amount: paid.amount, at: paid.at } : null,
    };
  });
  return {
    eventId: event.id,
    title: event.title,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    note: state.record.note,
    placements,
    prizesPaid: sumSolaris(placements.flatMap((row) => (row.paid ? [row.paid.amount] : []))),
    attendance,
    photos: state.record.photos.map((photo) => ({
      id: photo.id,
      caption: photo.caption,
      url: resultsPhotoUrl(event.id, photo.id),
    })),
    updatedAt: state.record.updatedAt,
  };
}

/** The editor's view: every place with its winner account, the account's name and its payment state. */
export async function staffResultsView(event: CommunityEvent, now = Date.now()): Promise<StaffResultsView> {
  const state = await readResultsState(event.id);
  const confirmed = await confirmedPrizes(event.id, state.paid);
  const record = state.record;
  const rows = byPlace(record?.placements ?? []);
  const names = await Promise.all(
    rows.map((row) => (row.owner ? readDirectoryEntry(row.owner).catch(() => null) : Promise.resolve(null))),
  );
  const placements: StaffPlacementView[] = rows.map((row, index) => {
    const marker = state.paid.get(row.place);
    const ok = confirmed.has(row.place);
    const entry = names[index];
    return {
      place: row.place,
      name: row.name,
      prizeSolaris: row.prizeSolaris,
      prizeItems: row.prizeItems,
      paid: ok && marker ? { amount: marker.amount, at: marker.at } : null,
      owner: row.owner,
      ownerName: entry?.displayName ?? entry?.username ?? null,
      payment: marker
        ? ok
          ? 'paid'
          : 'mismatch'
        : row.owner && row.prizeSolaris !== '0'
          ? state.paying.has(row.place)
            ? 'pending'
            : 'unpaid'
          : 'none',
    };
  });
  const bankEnabled = getServerEnv().BANK_ENABLED;
  return {
    eventId: event.id,
    revision: record?.revision ?? null,
    published: record?.published ?? false,
    note: record?.note ?? '',
    placements,
    photos: (record?.photos ?? []).map((photo) => ({
      id: photo.id,
      caption: photo.caption,
      url: resultsPhotoUrl(event.id, photo.id),
    })),
    open: resultsOpen(event, now),
    payable: Boolean(record) && bankEnabled && resultsOpen(event, now),
    bankEnabled,
    pending: state.paying.size,
    updatedAt: record?.updatedAt ?? null,
  };
}

/**
 * Ids of the given events that have a results page members can open: published event, over, results published. Used
 * for the Results links on Community events and the calendar. Never throws: without storage there are no links.
 */
export async function resultsLinkIds(events: readonly CommunityEvent[], now = Date.now()): Promise<Set<string>> {
  const candidates = events.filter((event) => event.visibility === 'published' && resultsOpen(event, now));
  return publishedResultIds(candidates.map((event) => event.id)).catch(() => new Set<string>());
}

/** Event ids (of those given) whose results are saved and published, for links from the events list and calendar. */
export async function publishedResultIds(eventIds: readonly string[]): Promise<Set<string>> {
  const redis = getRedisClient();
  if (!redis || !eventIds.length) return new Set();
  const records = await Promise.all(
    eventIds.map((id) => redis.command(['HGET', communityEventKeys.results(id), 'record']).catch(() => null)),
  );
  const ids = new Set<string>();
  records.forEach((raw, index) => {
    if (typeof raw !== 'string' || raw.length > RECORD_MAX) return;
    try {
      const record = resultsRecordSchema.safeParse(JSON.parse(raw));
      if (record.success && record.data.published) ids.add(eventIds[index]);
    } catch {
      /* a damaged record simply gets no link */
    }
  });
  return ids;
}

/** One event's results as the bot posts them (bot #135): names and prizes only, never Discord accounts. */
export type ResultsFeedItem = {
  eventId: string;
  title: string;
  endsAt: string | null;
  /** Changes whenever the results change, so the bot edits its post instead of posting again. */
  revision: string;
  updatedAt: string;
  note: string;
  placements: { place: number; name: string; prizeSolaris: string; prizeItems: string; paid: boolean }[];
  prizesPaid: string;
  attendance: { attended: number; paid: number; amountEach: string } | null;
  photos: number;
};

/**
 * Published results of finished, published events changed in the last `RESULTS_FEED_DAYS` days, newest first, for
 * `GET /api/v1/bot/events/results`. Each event is read on its own; one unreadable event is left out rather than
 * failing the whole feed, but a failed event list throws (the route answers 503).
 */
export async function resultsFeed(events: readonly CommunityEvent[], now = Date.now()): Promise<ResultsFeedItem[]> {
  const since = now - RESULTS_FEED_DAYS * 86_400_000;
  const views = await Promise.all(
    events.map(async (event) => {
      const [view, state] = await Promise.all([
        publicResultsView(event, now).catch(() => null),
        readResultsState(event.id).catch(() => null),
      ]);
      return view && state?.record && Date.parse(view.updatedAt) >= since
        ? { event, view, record: state.record }
        : null;
    }),
  );
  return views
    .flatMap((entry) => (entry ? [entry] : []))
    .sort((a, b) => b.view.updatedAt.localeCompare(a.view.updatedAt))
    .map(({ event, view, record }) => ({
      eventId: event.id,
      title: event.title,
      endsAt: event.endsAt,
      revision: record.revision,
      updatedAt: view.updatedAt,
      note: view.note,
      placements: view.placements.map((row) => ({
        place: row.place,
        name: row.name,
        prizeSolaris: row.prizeSolaris,
        prizeItems: row.prizeItems,
        paid: row.paid !== null,
      })),
      prizesPaid: view.prizesPaid,
      attendance: view.attendance
        ? { attended: view.attendance.attended, paid: view.attendance.paid, amountEach: view.attendance.amountEach }
        : null,
      photos: view.photos.length,
    }));
}
