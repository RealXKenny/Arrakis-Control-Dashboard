import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { loadDungeonWeek, dungeonStandings, publicDungeonStandings } from '../../dungeons/server/weekly';
import { winnerPayments } from '../../solaris/server/prizes';
import {
  WEEK_MS,
  loadCredits,
  loadWeek,
  publicStandings,
  standings,
  weekId,
  weekStart,
} from '../../solaris/server/weekly';
import { racePayments } from '../../weekly-races/server/prizes';
import { KEEP_WEEKS, loadRaceWeek, publicRaceStandings, raceStandings } from '../../weekly-races/server/race';
import {
  HISTORY_TOP,
  HISTORY_WEEKS,
  isHistoryWeek,
  paymentOn,
  type HistoryBoard,
  type HistoryPayment,
  type HistoryRow,
  type HistoryWeek,
} from '../model';

/**
 * Weekly race history archive (#117).
 *
 * The weekly races keep their full week records (every character's baseline and latest total) for `KEEP_WEEKS` (8)
 * weeks and then let Redis expire them. That is far too much data to keep for months, and members only need the final
 * results of an old week. So each race's background worker calls `syncRaceHistory` after its tick: for every closed
 * week still on record it builds a compact `HistoryWeek` (top ten, entrants, prize-winning places with payment
 * status) and stores it in one JSON document per race, `arrakis:race-history:v1:<board>`, keeping the newest
 * `HISTORY_WEEKS` (26) weeks.
 *
 * The sync re-reads the week records rather than hooking into the moment a week closes, so it also backfills the
 * weeks already closed when this shipped, keeps payment statuses current while prizes are still being collected,
 * and heals on its own after a missed tick. A week's standings never change after it closes; only payment statuses
 * do, and the document is written only when something changed.
 *
 * Writes: only the worker holding the race's lease runs the sync (the `weekly-races` worker writes the `pvp` and
 * `playtime` documents, `solaris-weekly` and `dungeon-weekly` their own), so a plain SET is enough, like the week
 * records themselves. Without Redis (local development) the archive lives in process memory.
 */
const ROOT = 'arrakis:race-history:v1';
/** The archive outlives its newest week by a margin, so a race that stops running keeps its history for a while. */
const RETAIN_MS = (HISTORY_WEEKS + 4) * WEEK_MS;
/** A sync reads up to eight week records and their prize claims; once every two minutes per race is plenty. */
const SYNC_EVERY_MS = 2 * 60_000;

type Stored = { v: 1; weeks: Record<string, HistoryWeek> };

const memory = new Map<string, Stored>();
const lastSync = new Map<HistoryBoard, number>();
export const historyKey = (board: HistoryBoard) => `${ROOT}:${board}`;

export function resetRaceHistoryForTests() {
  memory.clear();
  lastSync.clear();
}

/** Stored archive for one race. Malformed weeks are dropped, never shown. */
async function readStored(board: HistoryBoard): Promise<Stored> {
  const client = getRedisClient();
  const raw: unknown = client ? await client.get<unknown>(historyKey(board)) : memory.get(historyKey(board));
  const weeks: Record<string, HistoryWeek> = {};
  if (raw && typeof raw === 'object' && (raw as Stored).v === 1 && typeof (raw as Stored).weeks === 'object')
    for (const [id, week] of Object.entries((raw as Stored).weeks ?? {}))
      if (isHistoryWeek(week) && week.weekId === id) weeks[id] = week;
  return { v: 1, weeks };
}

async function writeStored(board: HistoryBoard, stored: Stored): Promise<void> {
  const client = getRedisClient();
  if (!client) {
    memory.set(historyKey(board), structuredClone(stored));
    return;
  }
  await client.command(['SET', historyKey(board), JSON.stringify(stored), 'PX', RETAIN_MS]);
}

/** Archived weeks for one race, newest first, with prizes past their collection window shown as expired. */
export async function readRaceHistory(board: HistoryBoard, now = Date.now()): Promise<HistoryWeek[]> {
  const { weeks } = await readStored(board);
  return Object.values(weeks)
    .sort((a, b) => b.startsAt - a.startsAt)
    .slice(0, HISTORY_WEEKS)
    .map((week) => ({
      ...week,
      prizes: week.prizes.map((prize) => ({ ...prize, payment: paymentOn(week, prize.payment, now) })),
    }));
}

type Winner = { place: number; name: string | null; prize: string };
type Closed = { id: string; startsAt: number; endsAt: number; closed: { winners: Winner[] } };

const positive = (amount: string) => /^\d{1,30}$/.test(amount) && BigInt(amount) > 0n;

function snapshot(
  week: Closed,
  entrants: number,
  top: HistoryRow[],
  payments: Record<number, HistoryPayment>,
): HistoryWeek {
  return {
    weekId: week.id,
    startsAt: week.startsAt,
    endsAt: week.endsAt,
    entrants,
    top: top.slice(0, HISTORY_TOP),
    prizes: week.closed.winners
      .filter((winner) => positive(winner.prize))
      .sort((a, b) => a.place - b.place)
      .slice(0, HISTORY_TOP)
      .map((winner) => ({
        place: winner.place,
        name: winner.name,
        amount: winner.prize,
        // A prize with no claim record yet has not been paid.
        payment: payments[winner.place] ?? 'waiting',
      })),
  };
}

/** The final results of one closed week of one race, or null when the week is not on record or not closed yet. */
export async function closedWeekResults(
  board: HistoryBoard,
  id: string,
  now = Date.now(),
): Promise<HistoryWeek | null> {
  if (board === 'solaris') {
    const week = await loadWeek(id);
    if (!week?.closed) return null;
    const rows = standings(week, await loadCredits(id));
    const top = publicStandings(rows, HISTORY_TOP).map(({ rank, name, gain }) => ({ rank, name, score: gain }));
    return snapshot(week as Closed, rows.length, top, await winnerPayments('solaris', week, now));
  }
  if (board === 'dungeons') {
    const week = await loadDungeonWeek(id);
    if (!week?.closed) return null;
    const rows = dungeonStandings(week);
    const top = publicDungeonStandings(rows, HISTORY_TOP).map(({ rank, name, runs }) => ({
      rank,
      name,
      score: String(runs),
    }));
    return snapshot(week as Closed, rows.length, top, await winnerPayments('dungeons', week, now));
  }
  const week = await loadRaceWeek(board, id);
  if (!week?.closed) return null;
  const rows = raceStandings(week);
  const top = publicRaceStandings(rows, HISTORY_TOP).map(({ rank, name, score }) => ({
    rank,
    name,
    score: String(score),
  }));
  return snapshot(week as Closed, rows.length, top, await racePayments(board, week));
}

/**
 * Copy every closed week still on record into the race's archive and drop weeks past `HISTORY_WEEKS`. Called by the
 * race's worker after each tick; throttled to once every `SYNC_EVERY_MS` per race in this process (pass `force` in
 * tests). A week that cannot be read this time keeps its archived copy. Returns how many weeks were added or changed.
 */
export async function syncRaceHistory(
  board: HistoryBoard,
  now = Date.now(),
  { force = false }: { force?: boolean } = {},
): Promise<{ synced: number; skipped: boolean }> {
  if (!force && now - (lastSync.get(board) ?? -Infinity) < SYNC_EVERY_MS) return { synced: 0, skipped: true };
  lastSync.set(board, now);
  const stored = await readStored(board);
  const before = JSON.stringify(stored);
  const current = weekStart(now);
  let synced = 0;
  for (let back = 1; back <= KEEP_WEEKS; back++) {
    const id = weekId(current - back * WEEK_MS);
    const results = await closedWeekResults(board, id, now).catch(() => null);
    if (!results) continue;
    if (JSON.stringify(stored.weeks[id]) !== JSON.stringify(results)) {
      stored.weeks[id] = results;
      synced++;
    }
  }
  const keep = new Set(
    Object.values(stored.weeks)
      .sort((a, b) => b.startsAt - a.startsAt)
      .slice(0, HISTORY_WEEKS)
      .map((week) => week.weekId),
  );
  for (const id of Object.keys(stored.weeks)) if (!keep.has(id)) delete stored.weeks[id];
  if (JSON.stringify(stored) !== before) await writeStored(board, stored);
  return { synced, skipped: false };
}
