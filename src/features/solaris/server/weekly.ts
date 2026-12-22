import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { BALANCE_PATTERN, MAX_NAME_LENGTH, type WeeklyStanding } from '../model';
import { pollLiveBalances, readFullBoard, type StoredBoard } from './leaderboard';
import type { CacheReading } from '../../../lib/cache/shared-cache';
import { weekPrizes } from '../../race-prizes/server/store';
import { easternWeekEnd, easternWeekStart } from '../../../lib/time/eastern';
/**
 * Weekly Solaris leaderboard. Weeks run Monday to Monday at 12:00 AM Eastern Time. A character's weekly gain is its total
 * Solaris (bank, coins carried and coins stored at owned bases) in the last reading of the week minus its total when the week started, minus any weekly
 * prize it was paid during the week (a prize is not something the player earned). Characters first seen during the
 * week start from their first reading.
 *
 * The `solaris-weekly` background worker keeps this current: every 30 seconds it reads the shared Solaris board (which
 * also keeps the board fresh without viewers) and polls the characters online right now (see `pollLiveBalances`),
 * records both in the week they were retrieved in, and closes the previous week once it has
 * ended, fixing its winners and prizes. Closing never contacts the game; the prizes are then paid by the same worker once
 * each winner is offline (see `autoPayPrizes`), or when a winner presses Collect prize.
 */
export const WEEK_MS = 7 * 86_400_000;
/** Readings retrieved before the boundary can land a little late; a week closes this long after it ends. */
const CLOSE_GRACE_MS = 15 * 60_000;
/** Week records are kept this long, which is also how long a prize can be collected. */
const KEEP_WEEKS = 8;
const ROOT = 'arrakis:solaris:weekly';
export const STANDINGS_LIMIT = 50;

/**
 * `balance` is the character's total: `bank` (banked Solari Credit) + `coins` (carried) + `stored` (coins at owned
 * bases). `stored` is missing on rows recorded before base storage counted, `bank`/`coins`/`at` on rows recorded before
 * 2.0.16. `at` is when the reading the row came from was retrieved.
 */
export type WeekRow = {
  name: string | null;
  balance: string;
  stored?: string;
  bank?: string;
  coins?: string;
  at?: number;
};
export type Winner = { place: number; id: string; name: string | null; gain: string; prize: string };
export type WeekRecord = {
  v: 1;
  id: string;
  startsAt: number;
  endsAt: number;
  /** Total per character when the week started (or when the character was first seen in it). */
  baseline: Record<string, string>;
  /** Newest row per character seen inside the week (a character missing from one reading keeps its last row). */
  latest: Record<string, WeekRow>;
  /** When the last full board reading was recorded. */
  latestAt: number;
  /** When the last live reading (characters online at the time) was recorded. */
  liveAt?: number;
  /** Characters whose baseline already includes coins stored at their bases (see `recordReading`). */
  withStored?: Record<string, true>;
  closed: { at: number; winners: Winner[] } | null;
};

/** Monday 12:00 AM Eastern Time of the week containing `now`; `weekEnd` is the following one. */
export const weekStart = easternWeekStart;
export const weekEnd = easternWeekEnd;
export const weekId = (start: number) => new Date(start).toISOString().slice(0, 10);
const WEEK_ID = /^\d{4}-\d{2}-\d{2}$/;
export function isWeekId(value: unknown): value is string {
  if (typeof value !== 'string' || !WEEK_ID.test(value)) return false;
  // Midday on that date is inside it in both zones, so the week it belongs to starts that Monday.
  const start = Date.parse(`${value}T12:00:00Z`);
  return Number.isFinite(start) && weekId(weekStart(start)) === value;
}

/**
 * Prize per place for week `id`: the amounts administrators set on /admin/prizes, else `SOLARIS_WEEKLY_PRIZES`
 * ("500000,250000,100000"), fixed the first time the week is read; empty means the week has no prizes.
 */
export async function configuredPrizes(id: string): Promise<string[]> {
  return (await weekPrizes('solaris', id)).prizes;
}

// ---------------------------------------------------------------------------------------------------------------
// Storage. Redis in production (one JSON document per week, prize credits in a hash), process memory without Redis.
// Only the lease-holding worker writes week documents, so a plain SET is enough; credits use HINCRBY.
// ---------------------------------------------------------------------------------------------------------------
const memory = new Map<string, unknown>();
const weekKey = (id: string) => `${ROOT}:${id}`;
const creditKey = (id: string) => `${ROOT}:${id}:credits`;

function validWeek(raw: unknown, id: string): WeekRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const week = raw as WeekRecord;
  if (week.v !== 1 || week.id !== id || typeof week.baseline !== 'object' || typeof week.latest !== 'object')
    return null;
  return week;
}

export async function loadWeek(id: string): Promise<WeekRecord | null> {
  const client = getRedisClient();
  const raw = client ? await client.get<unknown>(weekKey(id)) : memory.get(weekKey(id));
  return validWeek(raw, id);
}

async function saveWeek(week: WeekRecord): Promise<void> {
  const client = getRedisClient();
  if (!client) {
    memory.set(weekKey(week.id), structuredClone(week));
    return;
  }
  await client.command(['SET', weekKey(week.id), JSON.stringify(week), 'PX', KEEP_WEEKS * WEEK_MS]);
}

export async function loadCredits(id: string): Promise<Record<string, string>> {
  const client = getRedisClient();
  if (!client) return { ...((memory.get(creditKey(id)) as Record<string, string>) ?? {}) };
  const flat = await client.command(['HGETALL', creditKey(id)]);
  const credits: Record<string, string> = {};
  if (Array.isArray(flat))
    for (let index = 0; index + 1 < flat.length; index += 2) credits[String(flat[index])] = String(flat[index + 1]);
  return credits;
}

/** Record a prize paid to `playerId` during the current week so it does not count as that week's gain. */
export async function addCredit(playerId: string, amount: bigint, now = Date.now()): Promise<void> {
  const id = weekId(weekStart(now));
  const client = getRedisClient();
  if (!client) {
    const credits = (memory.get(creditKey(id)) as Record<string, string>) ?? {};
    credits[playerId] = (BigInt(credits[playerId] ?? '0') + amount).toString();
    memory.set(creditKey(id), credits);
    return;
  }
  await client.command(['HINCRBY', creditKey(id), playerId, amount.toString()]);
  await client.command(['PEXPIRE', creditKey(id), KEEP_WEEKS * WEEK_MS]);
}

export function resetWeeklyForTests() {
  memory.clear();
}

// ---------------------------------------------------------------------------------------------------------------
// Standings.
// ---------------------------------------------------------------------------------------------------------------
export type Standing = {
  id: string;
  name: string | null;
  gain: string;
  /** The character's holdings now, when the row carries them: banked, carried and stored at owned bases. */
  bank?: string;
  coins?: string;
  stored?: string;
};

/** Characters with a positive gain, best first; equal gains by name. */
export function standings(week: WeekRecord, credits: Record<string, string>): Standing[] {
  const rows: Standing[] = [];
  for (const [id, row] of Object.entries(week.latest)) {
    const base = week.baseline[id];
    if (base === undefined || !BALANCE_PATTERN.test(row.balance) || !BALANCE_PATTERN.test(base)) continue;
    const credit = /^-?\d{1,30}$/.test(credits[id] ?? '') ? BigInt(credits[id]!) : 0n;
    const gain = BigInt(row.balance) - BigInt(base) - credit;
    if (gain > 0n)
      rows.push({
        id,
        name: row.name,
        gain: gain.toString(),
        ...(row.bank !== undefined && row.coins !== undefined
          ? { bank: row.bank, coins: row.coins, stored: row.stored ?? '0' }
          : {}),
      });
  }
  return rows.sort((a, b) => {
    const left = BigInt(a.gain);
    const right = BigInt(b.gain);
    if (left !== right) return left > right ? -1 : 1;
    return (a.name ?? '￿').localeCompare(b.name ?? '￿') || a.id.localeCompare(b.id);
  });
}

/** Public, id-free standings with competition ranks (equal gains share a rank). */
export function publicStandings(rows: readonly Standing[], limit = STANDINGS_LIMIT): WeeklyStanding[] {
  let rank = 0;
  let previous: string | null = null;
  return rows.slice(0, limit).map((row, index) => {
    if (row.gain !== previous) rank = index + 1;
    previous = row.gain;
    return {
      rank,
      name: row.name,
      gain: row.gain,
      ...(row.bank !== undefined ? { bank: row.bank, coins: row.coins, stored: row.stored } : {}),
    };
  });
}

function emptyWeek(start: number): WeekRecord {
  return {
    v: 1,
    id: weekId(start),
    startsAt: start,
    endsAt: weekEnd(start),
    baseline: {},
    latest: {},
    latestAt: 0,
    closed: null,
  };
}

/**
 * Put one board reading into the week it was retrieved in. Pure: returns the updated week.
 *
 * `full` readings cover every character; `live` readings only the characters online when they were taken. Each kind
 * keeps its own clock, so a live poll never hides the next full reading. A character missing from a reading (offline
 * in a live one, or unreadable for a moment in a full one) keeps its last row, and a row is only replaced by a reading
 * retrieved after it, so an older full crawl never undoes a newer live poll.
 *
 * Coins stored at bases started counting towards a character's total in 2.0.13. A baseline taken before that (from an
 * older reading) is raised by the character's stored coins the first time they are seen, so the change itself never
 * shows up as anyone's weekly gain.
 */
export function recordReading(
  week: WeekRecord,
  board: StoredBoard,
  fetchedAt: number,
  previous: WeekRecord | null,
  kind: 'full' | 'live' = 'full',
): WeekRecord {
  const clock = kind === 'full' ? week.latestAt : (week.liveAt ?? 0);
  if (week.closed || fetchedAt < week.startsAt || fetchedAt >= week.endsAt || fetchedAt <= clock) return week;
  const latest: Record<string, WeekRow> = { ...week.latest };
  const baseline = { ...week.baseline };
  const withStored = { ...week.withStored };
  for (const row of board.rows) {
    const stored = typeof row.stored === 'string' && BALANCE_PATTERN.test(row.stored) ? row.stored : undefined;
    if ((latest[row.id]?.at ?? 0) > fetchedAt) continue;
    latest[row.id] = {
      name: row.name ? row.name.slice(0, MAX_NAME_LENGTH) : null,
      balance: row.balance,
      ...(stored === undefined ? {} : { stored }),
      ...(BALANCE_PATTERN.test(row.bank) && BALANCE_PATTERN.test(row.coins)
        ? { bank: row.bank, coins: row.coins }
        : {}),
      at: fetchedAt,
    };
    if (baseline[row.id] === undefined) {
      // A character's week starts where the previous week left it; one first seen this week starts from now.
      const before = previous?.latest[row.id];
      if (!before) baseline[row.id] = row.balance;
      else if (stored !== undefined && before.stored === undefined && BALANCE_PATTERN.test(before.balance))
        baseline[row.id] = (BigInt(before.balance) + BigInt(stored)).toString();
      else baseline[row.id] = before.balance;
      if (stored !== undefined) withStored[row.id] = true;
    } else if (stored !== undefined && !withStored[row.id]) {
      if (BALANCE_PATTERN.test(baseline[row.id]!))
        baseline[row.id] = (BigInt(baseline[row.id]!) + BigInt(stored)).toString();
      withStored[row.id] = true;
    }
  }
  return {
    ...week,
    baseline,
    latest,
    ...(kind === 'full' ? { latestAt: fetchedAt } : { liveAt: fetchedAt }),
    withStored,
  };
}

/** Fix a finished week's winners. Pure: prizes are the configured amounts at closing time. */
export function closeWeek(week: WeekRecord, credits: Record<string, string>, prizes: string[], now: number) {
  const places = Math.max(prizes.length, 3);
  const winners: Winner[] = standings(week, credits)
    .slice(0, places)
    .map((row, index) => ({
      place: index + 1,
      id: row.id,
      name: row.name,
      gain: row.gain,
      prize: prizes[index] ?? '0',
    }));
  return { ...week, closed: { at: now, winners } };
}

/**
 * One worker tick. Reads the shared board (starting the coordinated crawl when it is stale) and polls the characters
 * online right now, records both, and closes last week once its grace period has passed. Idempotent: running it twice
 * with the same readings changes nothing the second time.
 */
export async function tickWeekly(now = Date.now()): Promise<{ recorded: number; closed: number; live: number }> {
  const start = weekStart(now);
  const lastStart = start - WEEK_MS;
  const [current, last] = await Promise.all([loadWeek(weekId(start)), loadWeek(weekId(lastStart))]);
  const beforeLast = last ? null : await loadWeek(weekId(lastStart - WEEK_MS));
  let thisWeek = current ?? emptyWeek(start);
  let lastWeek = last;
  let recorded = 0;
  let closed = 0;
  let lastChanged = false;

  const record = (reading: CacheReading<StoredBoard>, kind: 'full' | 'live') => {
    if (reading.fetchedAt >= start) {
      const next = recordReading(thisWeek, reading.data, reading.fetchedAt, lastWeek, kind);
      if (next !== thisWeek) {
        thisWeek = next;
        recorded++;
      }
    } else if (lastWeek && reading.fetchedAt >= lastStart) {
      const next = recordReading(lastWeek, reading.data, reading.fetchedAt, beforeLast, kind);
      if (next !== lastWeek) {
        lastWeek = next;
        lastChanged = true;
        recorded++;
      }
    }
  };

  record(await readFullBoard(), 'full');
  const live = await pollLiveBalances();
  if (live) record(live, 'live');
  if (lastWeek && lastChanged) await saveWeek(lastWeek);
  if (!current || recorded) await saveWeek(thisWeek);

  if (lastWeek && !lastWeek.closed && now >= lastWeek.endsAt + CLOSE_GRACE_MS) {
    lastWeek = closeWeek(lastWeek, await loadCredits(lastWeek.id), await configuredPrizes(lastWeek.id), now);
    await saveWeek(lastWeek);
    closed++;
  }
  return { recorded, closed, live: live?.data.rows.length ?? 0 };
}
