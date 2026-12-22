import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { getDuneClient } from '../../../server/integrations/dune';
import { WEEK_MS, weekId, weekStart, weekEnd } from '../../solaris/server/weekly';
import { DUNGEON_ID_PATTERN, type DungeonWeeklyStanding } from '../model';
import { weekPrizes } from '../../race-prizes/server/store';

/**
 * Weekly dungeon runs leaderboard. Weeks are the Solaris weeks: Monday 00:00 to Monday 00:00 UTC. A character's score
 * is the number of dungeon runs it cleared during the week; equal counts go to whoever reached the count first.
 *
 * The Console stores no completion time, only an increasing completion id, so the `dungeon-weekly` worker reads the
 * newest runs (`GET /api/dungeons/runs`, newest first) every minute and counts every run whose id is above the last
 * one it saw. A run therefore belongs to the week it was first seen in. The very first reading only sets that mark,
 * so runs from before the feature existed never count.
 *
 * Party rows carry the character's actor id (the pawn id prizes are paid to); it stays on the server, like the
 * Solaris weekly records. Only names reach the browser.
 */
const ROOT = 'arrakis:dungeons:weekly';
/** Readings retrieved before the boundary can land a little late; a week closes this long after it ends. */
const CLOSE_GRACE_MS = 15 * 60_000;
/** Week records are kept this long, which is also how long a prize can be collected. */
const KEEP_WEEKS = 8;
const RUNS_PAGE_SIZE = 100;
/** At most this many pages of new runs per tick (one tick a minute; 1,000 runs a minute is far beyond any server). */
const MAX_PAGES = 10;
const MAX_PARTY = 16;
const MAX_NAME_LENGTH = 64;
const MAX_CHARACTERS = 5_000;
export const DUNGEON_STANDINGS_LIMIT = 50;
const COMPLETION_ID = /^\d{1,30}$/;
const PAWN_ID = /^\d{1,20}$/;

export type DungeonScore = { name: string | null; runs: number; at: number };
export type DungeonWinner = { place: number; id: string; name: string | null; runs: number; prize: string };
export type DungeonWeek = {
  v: 1;
  id: string;
  startsAt: number;
  endsAt: number;
  /** Highest completion id seen so far (carried from week to week). Null until the first reading. */
  mark: string | null;
  latestAt: number;
  scores: Record<string, DungeonScore>;
  closed: { at: number; winners: DungeonWinner[] } | null;
};

/**
 * Prize per place for week `id`: the amounts administrators set on /admin/prizes, else `DUNGEON_WEEKLY_PRIZES`
 * ("500000,250000,100000"), fixed the first time the week is read; empty means the week has no prizes.
 */
export async function configuredDungeonPrizes(id: string): Promise<string[]> {
  return (await weekPrizes('dungeons', id)).prizes;
}

// ---------------------------------------------------------------------------------------------------------------
// Storage: one JSON document per week in Redis, process memory without Redis. Only the lease-holding worker writes.
// ---------------------------------------------------------------------------------------------------------------
const memory = new Map<string, unknown>();
const weekKey = (id: string) => `${ROOT}:${id}`;

function validWeek(raw: unknown, id: string): DungeonWeek | null {
  if (!raw || typeof raw !== 'object') return null;
  const week = raw as DungeonWeek;
  if (week.v !== 1 || week.id !== id || typeof week.scores !== 'object' || !week.scores) return null;
  return week;
}

export async function loadDungeonWeek(id: string): Promise<DungeonWeek | null> {
  const client = getRedisClient();
  const raw = client ? await client.get<unknown>(weekKey(id)) : memory.get(weekKey(id));
  return validWeek(raw, id);
}

async function saveWeek(week: DungeonWeek): Promise<void> {
  const client = getRedisClient();
  if (!client) {
    memory.set(weekKey(week.id), structuredClone(week));
    return;
  }
  await client.command(['SET', weekKey(week.id), JSON.stringify(week), 'PX', KEEP_WEEKS * WEEK_MS]);
}

export function resetDungeonWeeklyForTests() {
  memory.clear();
}

// ---------------------------------------------------------------------------------------------------------------
// Reading runs.
// ---------------------------------------------------------------------------------------------------------------
export type CountedRun = { completionId: string; party: Array<{ id: string; name: string | null }> };

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}
const asId = (value: unknown, pattern: RegExp) => {
  const text = typeof value === 'number' && Number.isSafeInteger(value) ? String(value) : value;
  return typeof text === 'string' && pattern.test(text) && text !== '0' ? text : null;
};

/**
 * One page of `/api/dungeons/runs`, keeping each party member's actor id. `null` when the server does not report
 * dungeons. A malformed page throws, so a half-read page is never counted.
 */
export function parseRunsForCounting(raw: unknown): CountedRun[] | null {
  const payload = object(raw);
  if (!payload) throw new Error('Invalid dungeon runs response');
  if (object(payload.capabilities)?.dungeons === false) return null;
  if (!Array.isArray(payload.runs) || payload.runs.length > 500) throw new Error('Invalid dungeon runs response');
  return payload.runs.map((entry) => {
    const run = object(entry);
    const completionId = asId(run?.completionId, COMPLETION_ID);
    if (!run || !completionId || typeof run.dungeonId !== 'string' || !DUNGEON_ID_PATTERN.test(run.dungeonId))
      throw new Error('Invalid dungeon run');
    const seen = new Set<string>();
    const party: CountedRun['party'] = [];
    for (const member of Array.isArray(run.party) ? run.party.slice(0, MAX_PARTY) : []) {
      const row = object(member);
      const id = asId(row?.actorId, PAWN_ID);
      // A soft-deleted character has no actor id; its seat cannot win anything.
      if (!row || !id || seen.has(id)) continue;
      seen.add(id);
      const name = typeof row.characterName === 'string' ? row.characterName.trim().slice(0, MAX_NAME_LENGTH) : '';
      party.push({ id, name: name || null });
    }
    return { completionId, party };
  });
}

const higher = (a: string, b: string | null) => b === null || BigInt(a) > BigInt(b);

/** Runs newer than `mark`, newest first. Throws when the Console cannot be read. */
async function newRuns(mark: string | null): Promise<{ runs: CountedRun[]; supported: boolean }> {
  const runs: CountedRun[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const parsed = parseRunsForCounting(
      await getDuneClient().request('GET', '/api/dungeons/runs', {
        query: { page, pageSize: RUNS_PAGE_SIZE },
        retryRead: true,
      }),
    );
    if (parsed === null) return { runs: [], supported: false };
    for (const run of parsed) if (higher(run.completionId, mark)) runs.push(run);
    // The first reading only needs the newest id; later readings stop at the first run already counted.
    if (mark === null || parsed.length < RUNS_PAGE_SIZE || parsed.some((run) => !higher(run.completionId, mark))) break;
  }
  return { runs, supported: true };
}

// ---------------------------------------------------------------------------------------------------------------
// Standings.
// ---------------------------------------------------------------------------------------------------------------
export type DungeonStanding = { id: string; name: string | null; runs: number; at: number };

/** Characters with at least one run, most runs first; equal counts by who reached it first, then by name. */
export function dungeonStandings(week: DungeonWeek): DungeonStanding[] {
  return Object.entries(week.scores)
    .filter(([, score]) => Number.isSafeInteger(score.runs) && score.runs > 0)
    .map(([id, score]) => ({ id, name: score.name, runs: score.runs, at: score.at }))
    .sort(
      (a, b) =>
        b.runs - a.runs || a.at - b.at || (a.name ?? '￿').localeCompare(b.name ?? '￿') || a.id.localeCompare(b.id),
    );
}

/** Public, id-free standings. Ranks follow the order (ties are already broken by who got there first). */
export function publicDungeonStandings(
  rows: readonly DungeonStanding[],
  limit = DUNGEON_STANDINGS_LIMIT,
): DungeonWeeklyStanding[] {
  return rows.slice(0, limit).map((row, index) => ({ rank: index + 1, name: row.name, runs: row.runs }));
}

function emptyWeek(start: number, mark: string | null): DungeonWeek {
  return {
    v: 1,
    id: weekId(start),
    startsAt: start,
    endsAt: weekEnd(start),
    mark,
    latestAt: 0,
    scores: {},
    closed: null,
  };
}

/** Count new runs into a week. Pure: returns the updated week. */
export function countRuns(week: DungeonWeek, runs: readonly CountedRun[], at: number): DungeonWeek {
  if (week.closed) return week;
  let mark = week.mark;
  const scores = { ...week.scores };
  // Oldest first, so a character's `at` is when it reached its count.
  const ordered = [...runs].sort((a, b) => (BigInt(a.completionId) < BigInt(b.completionId) ? -1 : 1));
  for (const run of ordered) {
    if (!higher(run.completionId, week.mark)) continue;
    if (week.mark !== null)
      for (const member of run.party) {
        const score = scores[member.id];
        if (!score && Object.keys(scores).length >= MAX_CHARACTERS) continue;
        scores[member.id] = { name: member.name ?? score?.name ?? null, runs: (score?.runs ?? 0) + 1, at };
      }
    if (higher(run.completionId, mark)) mark = run.completionId;
  }
  return { ...week, mark, scores, latestAt: at };
}

/** Fix a finished week's winners. Pure: prizes are the configured amounts at closing time. */
export function closeDungeonWeek(week: DungeonWeek, prizes: string[], now: number): DungeonWeek {
  const places = Math.max(prizes.length, 3);
  const winners = dungeonStandings(week)
    .slice(0, places)
    .map((row, index) => ({
      place: index + 1,
      id: row.id,
      name: row.name,
      runs: row.runs,
      prize: prizes[index] ?? '0',
    }));
  return { ...week, closed: { at: now, winners } };
}

/**
 * One worker tick: count the runs completed since the last tick into the running week, and close last week once its
 * grace period has passed. Idempotent: a tick with no new runs changes nothing.
 */
export async function tickDungeonWeekly(
  now = Date.now(),
): Promise<{ counted: number; closed: number; supported: boolean }> {
  const start = weekStart(now);
  const lastStart = start - WEEK_MS;
  const [current, last] = await Promise.all([loadDungeonWeek(weekId(start)), loadDungeonWeek(weekId(lastStart))]);
  let closed = 0;
  let lastWeek = last;
  if (lastWeek && !lastWeek.closed && now >= lastWeek.endsAt + CLOSE_GRACE_MS) {
    lastWeek = closeDungeonWeek(lastWeek, await configuredDungeonPrizes(lastWeek.id), now);
    await saveWeek(lastWeek);
    closed++;
  }

  let thisWeek = current ?? emptyWeek(start, lastWeek?.mark ?? null);
  const { runs, supported } = await newRuns(thisWeek.mark);
  if (!supported) {
    if (!current) await saveWeek(thisWeek);
    return { counted: 0, closed, supported };
  }
  const counted = thisWeek.mark === null ? 0 : runs.length;
  const next = runs.length ? countRuns(thisWeek, runs, now) : thisWeek;
  if (next !== thisWeek || !current) {
    thisWeek = next;
    await saveWeek(thisWeek);
  }
  return { counted, closed, supported };
}
