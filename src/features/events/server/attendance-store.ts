import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { communityEventKeys } from '../../../lib/redis/keys';
import { recordAudit } from '../../../lib/security/audit';
import { vaultStore } from '../../bank/server/vault-store';
import { readDirectoryEntry } from '../../staff/server/member-directory';
import {
  ATTENDANCE_LIMIT,
  type AttendanceRow,
  type AttendanceSource,
  type AttendanceView,
  type PayoutResult,
} from '../attendance';
import type { CommunityEvent } from '../contracts';
import { readEventRegistration } from './registrations-store';

/**
 * Attendance and attendance rewards of one event, in one hash (`{community-events}` slot, like the event and its
 * sign-ups):
 *
 *   a:<owner>   marked present (JSON: at, by, src)
 *   p:<owner>   reward paid (JSON: amount, at, by); a paid member can no longer be unmarked
 *   amount      Solaris per attendee, locked by the first payment so every attendee of one event gets the same
 *
 * Payment is an idempotent vault step keyed `event:<event id>` in the attendee's own bank, so paying again after a
 * crash, a timeout or a second press never credits anyone twice; the `p:` marker only records what already landed.
 */
const RETENTION_SECONDS = 365 * 86_400;
const LOCK_MS = 120_000;
const OWNER = /^\d{15,25}$/;
const MAX_FIELDS = ATTENDANCE_LIMIT * 2 + 1;

const MARK = `-- event-attendance-mark
local added, removed, locked = 0, 0, 0
local marked = 0
for _, field in ipairs(redis.call('HKEYS', KEYS[1])) do
  if string.sub(field, 1, 2) == 'a:' then marked = marked + 1 end
end
for i = 2, #ARGV, 2 do
  local owner, flag = ARGV[i], ARGV[i + 1]
  if flag == '1' then
    if redis.call('HEXISTS', KEYS[1], 'a:' .. owner) == 0 then
      if marked >= tonumber(ARGV[1]) then return {added, removed, locked, 1} end
      redis.call('HSET', KEYS[1], 'a:' .. owner, ARGV[#ARGV])
      added = added + 1
      marked = marked + 1
    end
  elseif redis.call('HEXISTS', KEYS[1], 'p:' .. owner) == 1 then
    locked = locked + 1
  elseif redis.call('HDEL', KEYS[1], 'a:' .. owner) == 1 then
    removed = removed + 1
    marked = marked - 1
  end
end
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[#ARGV - 1]))
return {added, removed, locked, 0}
`;
const RELEASE = `-- event-attendance-unlock
if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end
return 0
`;

type Mark = { at: string; by: string; src: AttendanceSource };
type Paid = { amount: string; at: string; by: string };
export type AttendanceRecord = { amount: string | null; marked: Map<string, Mark>; paid: Map<string, Paid> };

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Event attendance is temporarily unavailable.', 503, 'ATTENDANCE_UNAVAILABLE', true);
  return redis;
}

function parse<T>(raw: unknown, check: (value: Record<string, unknown>) => boolean): T | null {
  if (typeof raw !== 'string' || raw.length > 512) return null;
  try {
    const value = JSON.parse(raw) as Record<string, unknown> | null;
    return value && typeof value === 'object' && check(value) ? (value as T) : null;
  } catch {
    return null;
  }
}

const isMark = (value: Record<string, unknown>) =>
  typeof value.at === 'string' &&
  typeof value.by === 'string' &&
  (value.src === 'staff' || value.src === 'voice' || value.src === 'check-in');
const isPaid = (value: Record<string, unknown>) =>
  typeof value.amount === 'string' && /^\d{1,15}$/.test(value.amount) && typeof value.at === 'string';

export async function readAttendance(eventId: string): Promise<AttendanceRecord> {
  const raw = await storage().command(['HGETALL', communityEventKeys.attendance(eventId)]);
  if (!Array.isArray(raw) || raw.length > MAX_FIELDS * 2)
    throw new AppError('Event attendance is temporarily unavailable.', 503, 'ATTENDANCE_UNAVAILABLE', true);
  const record: AttendanceRecord = { amount: null, marked: new Map(), paid: new Map() };
  for (let index = 0; index + 1 < raw.length; index += 2) {
    const field = String(raw[index]);
    const value = raw[index + 1];
    if (field === 'amount' && typeof value === 'string' && /^\d{1,15}$/.test(value)) record.amount = value;
    const owner = field.slice(2);
    if (!OWNER.test(owner)) continue;
    if (field.startsWith('a:')) {
      const mark = parse<Mark>(value, isMark);
      if (mark) record.marked.set(owner, mark);
    } else if (field.startsWith('p:')) {
      const paid = parse<Paid>(value, isPaid);
      if (paid) record.paid.set(owner, paid);
    }
  }
  return record;
}

/** Who may be marked: members holding a seat or a waiting-list place for the event. */
async function signups(eventId: string): Promise<Map<string, 'registered' | 'waiting'>> {
  return new Map((await readEventRegistration(eventId)).entries.map((entry) => [entry.owner, entry.status]));
}

export type MarkOutcome = { added: number; removed: number; locked: number; notSignedUp: string[]; full: boolean };

/**
 * Mark members present (or not). Only members who signed up can be marked, and a member already paid stays marked.
 * Marking is never a payment; staff pay separately.
 */
export async function markAttendance(
  event: CommunityEvent,
  changes: ReadonlyArray<{ userId: string; attended: boolean }>,
  by: string,
  src: AttendanceSource,
): Promise<MarkOutcome> {
  const signedUp = await signups(event.id);
  const notSignedUp: string[] = [];
  const args: string[] = [String(ATTENDANCE_LIMIT)];
  const seen = new Set<string>();
  for (const change of changes) {
    if (!OWNER.test(change.userId) || seen.has(change.userId)) continue;
    seen.add(change.userId);
    // Unmarking is allowed for anyone (a member who cancelled after being marked), marking only for sign-ups.
    if (change.attended && !signedUp.has(change.userId)) {
      notSignedUp.push(change.userId);
      continue;
    }
    args.push(change.userId, change.attended ? '1' : '0');
  }
  if (args.length === 1) return { added: 0, removed: 0, locked: 0, notSignedUp, full: false };
  args.push(String(RETENTION_SECONDS), JSON.stringify({ at: new Date().toISOString(), by, src }));
  const result = await storage().eval(MARK, [communityEventKeys.attendance(event.id)], args);
  if (!Array.isArray(result) || result.length !== 4)
    throw new AppError('Event attendance is temporarily unavailable.', 503, 'ATTENDANCE_UNAVAILABLE', true);
  const [added, removed, locked, full] = result.map(Number);
  void recordAudit({
    event: 'community.event_attendance',
    outcome: 'success',
    actor: by,
    data: { eventId: event.id, added, removed, locked, source: src },
  });
  return { added, removed, locked, notSignedUp, full: full === 1 };
}

/** Payouts are open once the event has started, as long as it was not cancelled. */
export function attendancePayable(event: CommunityEvent, now = Date.now()): boolean {
  return event.status !== 'cancelled' && Boolean(event.startsAt) && Date.parse(event.startsAt!) <= now;
}

export async function attendanceView(event: CommunityEvent, now = Date.now()): Promise<AttendanceView> {
  const [record, signedUp] = await Promise.all([readAttendance(event.id), signups(event.id)]);
  const owners = [...new Set([...signedUp.keys(), ...record.marked.keys(), ...record.paid.keys()])].filter((owner) =>
    OWNER.test(owner),
  );
  const names = await Promise.all(owners.map((owner) => readDirectoryEntry(owner).catch(() => null)));
  const rows: AttendanceRow[] = owners.map((owner, index) => {
    const mark = record.marked.get(owner) ?? null;
    const paid = record.paid.get(owner) ?? null;
    const entry = names[index];
    return {
      userId: owner,
      name: entry?.displayName ?? entry?.username ?? null,
      character: entry?.character ?? null,
      signup: signedUp.get(owner) ?? null,
      attended: Boolean(mark),
      source: mark?.src ?? null,
      markedAt: mark?.at ?? null,
      paid: paid?.amount ?? null,
      paidAt: paid?.at ?? null,
    };
  });
  rows.sort(
    (a, b) =>
      Number(b.attended) - Number(a.attended) ||
      (a.name ?? a.userId).localeCompare(b.name ?? b.userId, 'en', { sensitivity: 'base' }),
  );
  return {
    eventId: event.id,
    amount: record.amount ?? String(event.attendeeSolaris),
    amountLocked: record.amount !== null,
    bankEnabled: getServerEnv().BANK_ENABLED,
    payable: attendancePayable(event, now),
    rows,
  };
}

/**
 * Pay every marked, unpaid attendee the event's Solaris-per-attendee into their player bank. One run per event at a
 * time; a member whose bank is full is skipped (refused) and an unconfirmed credit is reported as failed. Paying again
 * is always safe: the vault step key makes each member's credit land once.
 */
export async function payAttendance(event: CommunityEvent, by: string, now = Date.now()): Promise<PayoutResult> {
  if (!getServerEnv().BANK_ENABLED)
    throw new AppError('The player bank is turned off, so rewards cannot be paid yet.', 403, 'FEATURE_DISABLED', true);
  if (!attendancePayable(event, now))
    throw new AppError(
      event.status === 'cancelled'
        ? 'This event was cancelled, so attendance rewards cannot be paid.'
        : 'Attendance rewards can be paid once the event has started.',
      409,
      'PAYOUT_NOT_OPEN',
      true,
    );
  const redis = storage();
  const key = communityEventKeys.attendance(event.id);
  const lock = communityEventKeys.attendanceLock(event.id);
  const token = randomUUID();
  if ((await redis.command(['SET', lock, token, 'NX', 'PX', LOCK_MS])) !== 'OK')
    throw new AppError('A payout for this event is already running. Refresh in a moment.', 409, 'PAYOUT_BUSY', true);
  try {
    // Dev note: the first payout sets the price of admission; later edits to the event cannot change it mid-roll call.
    if (event.attendeeSolaris > 0) await redis.command(['HSETNX', key, 'amount', String(event.attendeeSolaris)]);
    const record = await readAttendance(event.id);
    const amount = record.amount ?? '0';
    if (amount === '0')
      throw new AppError('Set a Solaris reward per attendee on the event first.', 409, 'NO_REWARD', true);
    const result: PayoutResult = { amount, paid: 0, refused: [], failed: [] };
    for (const owner of record.marked.keys()) {
      if (record.paid.has(owner)) continue;
      try {
        await vaultStore.apply(owner, {
          type: 'credit_solaris',
          key: `event:${event.id}`,
          amount: BigInt(amount),
          flow: 'event',
        });
      } catch (error) {
        if ((error as { code?: unknown } | null)?.code === 'BALANCE_LIMIT') result.refused.push(owner);
        else result.failed.push(owner);
        continue;
      }
      const at = new Date().toISOString();
      await redis.command(['HSET', key, `p:${owner}`, JSON.stringify({ amount, at, by })]);
      await queuePayoutNotice(event, owner, amount).catch(() => undefined);
      result.paid += 1;
    }
    await redis.command(['EXPIRE', key, RETENTION_SECONDS]);
    void recordAudit({
      event: 'community.event_payout',
      outcome: result.failed.length ? 'failure' : 'success',
      actor: by,
      data: {
        eventId: event.id,
        amount,
        paid: result.paid,
        refused: result.refused.length,
        failed: result.failed.length,
      },
    });
    return result;
  } finally {
    await redis.eval(RELEASE, [lock], [token]).catch(() => undefined);
  }
}

/* Attendance-reward DMs: queued here, read by the bot through the reminders feed, dropped after a day. */

const NOTICE_MS = 86_400_000;
const MAX_NOTICES = 200;
type Notice = { at: number; title: string; amount: string };

async function queuePayoutNotice(event: CommunityEvent, owner: string, amount: string): Promise<void> {
  await storage().command([
    'HSET',
    communityEventKeys.payoutNotices,
    `${event.id}:${owner}`,
    JSON.stringify({ at: Date.now(), title: event.title, amount } satisfies Notice),
  ]);
}

export type PayoutNoticeItem = {
  id: string;
  kind: 'event-payout';
  delivery: { mode: 'dm'; channelId: null };
  recipients: string[];
  title: string;
  text: string;
  startsAt: null;
  url: string;
  eventId: string;
  /** Structured values, so the bot can write the DM in the member's language. */
  payout: { event: string; amount: string };
};

/** Attendance-reward DMs due now, for `/api/v1/bot/reminders`. The bot sends each `id` once. */
export async function payoutNoticeFeed(now = Date.now()): Promise<PayoutNoticeItem[]> {
  const redis = getRedisClient();
  if (!redis) return [];
  const raw = await redis.command(['HGETALL', communityEventKeys.payoutNotices]);
  if (!Array.isArray(raw)) return [];
  const base = getServerEnv().APP_URL ?? 'http://localhost:3000';
  const items: PayoutNoticeItem[] = [];
  const stale: string[] = [];
  for (let index = 0; index + 1 < raw.length; index += 2) {
    const field = String(raw[index]);
    const match = /^([a-z0-9][a-z0-9-]{0,79}):(\d{15,25})$/.exec(field);
    const notice = parse<Notice>(
      raw[index + 1],
      (value) =>
        typeof value.at === 'number' &&
        typeof value.title === 'string' &&
        typeof value.amount === 'string' &&
        /^\d{1,15}$/.test(value.amount),
    );
    if (!match || !notice || now - notice.at > NOTICE_MS) {
      stale.push(field);
      continue;
    }
    if (items.length >= MAX_NOTICES) continue;
    const [, eventId, owner] = match;
    const title = notice.title.slice(0, 120);
    items.push({
      id: `event-payout:${eventId}:${owner}`,
      kind: 'event-payout',
      delivery: { mode: 'dm', channelId: null },
      recipients: [owner],
      title: `Attendance reward: ${title}`,
      text: `${BigInt(notice.amount).toLocaleString('en-US')} Solaris were paid into your player bank for attending ${title}.`,
      startsAt: null,
      url: new URL('/bank', base).toString(),
      eventId,
      payout: { event: title, amount: notice.amount },
    });
  }
  if (stale.length) await redis.command(['HDEL', communityEventKeys.payoutNotices, ...stale]).catch(() => undefined);
  return items;
}
