import { easternWeekStart } from '../../lib/time/eastern';

/**
 * Weekly race history (#117), browser-safe types and helpers.
 *
 * The four weekly races (Solaris gained, dungeon runs, PvP kills and time played) keep their full week records for
 * eight weeks, which is also how long a prize can be collected. When a week closes, the race's background worker
 * copies a small "final results" record of it into a longer archive (see `server/history.ts`): the top ten, how many
 * characters placed, and every prize-winning place with whether its prize was paid. Each race page shows the archive
 * as a week picker going back up to `HISTORY_WEEKS` weeks. Character names only, never player ids.
 */
export type HistoryBoard = 'solaris' | 'dungeons' | 'pvp' | 'playtime';
export const HISTORY_BOARDS: readonly HistoryBoard[] = ['solaris', 'dungeons', 'pvp', 'playtime'];
export const isHistoryBoard = (value: unknown): value is HistoryBoard =>
  typeof value === 'string' && (HISTORY_BOARDS as readonly string[]).includes(value);

/** Closed weeks kept in the archive (about half a year; the roadmap asks for at least twelve). */
export const HISTORY_WEEKS = 26;
/** Places kept per week. */
export const HISTORY_TOP = 10;
/**
 * How many weeks after it closes a prize can still be collected. Mirrors `CLAIM_WEEKS` in
 * `solaris/server/prizes.ts` and `KEEP_WEEKS` in `weekly-races/server/race.ts` (both 8): a prize still not paid when
 * its week falls out of that window can no longer be paid, so the archive shows it as expired.
 */
export const HISTORY_CLAIM_WEEKS = 8;

/**
 * `score` is the race's own unit as a decimal string: Solaris gained (may exceed 2^53, so never a number), dungeon
 * runs, PvP kills or seconds played.
 */
export type HistoryRow = { rank: number; name: string | null; score: string };
/**
 * `paid`: in the winner's bank or game wallet. `waiting`: not paid yet but still collectable. `checking`: a payment
 * whose outcome an administrator has to confirm (Solaris and dungeon prizes only). `expired`: the collection window
 * passed without the prize being paid.
 */
export type HistoryPayment = 'paid' | 'waiting' | 'checking' | 'expired';
export type HistoryPrize = { place: number; name: string | null; amount: string; payment: HistoryPayment };
export type HistoryWeek = {
  weekId: string;
  startsAt: number;
  endsAt: number;
  /** Characters that placed at all that week (the top ten is a slice of them). */
  entrants: number;
  top: HistoryRow[];
  /** Prize-winning places only, best first. Empty when the week had no prizes. */
  prizes: HistoryPrize[];
};
export type RaceHistoryResponse = { ok: true; board: HistoryBoard; weeks: HistoryWeek[]; weeksKept: number };

const WEEK_MS = 7 * 86_400_000;

/**
 * The payment as shown on `now`: a prize that was still waiting when its collection window closed is expired. The
 * stored status is whatever the worker last saw while the week record still existed, so this is applied on read.
 */
export function paymentOn(week: Pick<HistoryWeek, 'startsAt'>, payment: HistoryPayment, now: number): HistoryPayment {
  if (payment !== 'waiting') return payment;
  const currentStart = mondayOf(now);
  const weeksBack = Math.round((currentStart - week.startsAt) / WEEK_MS);
  return weeksBack > HISTORY_CLAIM_WEEKS ? 'expired' : payment;
}

/** Monday 12:00 AM Eastern Time of the week containing `now` (same rule as `weekStart` for the races). */
export const mondayOf = easternWeekStart;

const isObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const NAME = (value: unknown) => value === null || (typeof value === 'string' && value.length <= 64);
const DIGITS = /^\d{1,30}$/;
const PAYMENTS = new Set<HistoryPayment>(['paid', 'waiting', 'checking', 'expired']);

/** Strict shape check for one archived week, used on stored data and on the API response in the browser. */
export function isHistoryWeek(value: unknown): value is HistoryWeek {
  if (!isObject(value)) return false;
  const { weekId, startsAt, endsAt, entrants, top, prizes } = value;
  return (
    typeof weekId === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(weekId) &&
    Number.isSafeInteger(startsAt) &&
    Number.isSafeInteger(endsAt) &&
    Number.isSafeInteger(entrants) &&
    (entrants as number) >= 0 &&
    Array.isArray(top) &&
    top.length <= HISTORY_TOP &&
    top.every(
      (row) =>
        isObject(row) &&
        Number.isSafeInteger(row.rank) &&
        NAME(row.name) &&
        typeof row.score === 'string' &&
        DIGITS.test(row.score),
    ) &&
    Array.isArray(prizes) &&
    prizes.length <= HISTORY_TOP &&
    prizes.every(
      (prize) =>
        isObject(prize) &&
        Number.isSafeInteger(prize.place) &&
        NAME(prize.name) &&
        typeof prize.amount === 'string' &&
        DIGITS.test(prize.amount) &&
        PAYMENTS.has(prize.payment as HistoryPayment),
    )
  );
}

export function parseRaceHistory(body: unknown): RaceHistoryResponse | null {
  if (!isObject(body) || body.ok !== true || !isHistoryBoard(body.board) || !Array.isArray(body.weeks)) return null;
  if (!Number.isSafeInteger(body.weeksKept) || !body.weeks.every(isHistoryWeek)) return null;
  return body as RaceHistoryResponse;
}

export type SeasonRankingRow = { rank: number; name: string; points: number; wins: number; weeks: number };

/** A season is one calendar month, like the guild wars seasons: a week belongs to the month of its Monday. */
export const raceSeasons = (weeks: HistoryWeek[]): string[] =>
  [...new Set(weeks.map((week) => week.weekId.slice(0, 7)))].sort().reverse();

/**
 * Season ranking across a race's weeks (#188): each week's top ten score 10 points for first down to 1 for tenth, so
 * steady racers count, not only single wins. Equal points rank by weeks won. Characters are told apart by name, which
 * is all the archive keeps.
 */
export function seasonRanking(weeks: HistoryWeek[], season: string): SeasonRankingRow[] {
  const totals = new Map<string, { points: number; wins: number; weeks: number }>();
  for (const week of weeks) {
    if (!week.weekId.startsWith(season)) continue;
    for (const row of week.top) {
      if (row.name === null) continue;
      const total = totals.get(row.name) ?? { points: 0, wins: 0, weeks: 0 };
      total.points += Math.max(0, HISTORY_TOP + 1 - row.rank);
      if (row.rank === 1) total.wins += 1;
      total.weeks += 1;
      totals.set(row.name, total);
    }
  }
  return [...totals]
    .map(([name, total]) => ({ name, ...total }))
    .sort((a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name))
    .slice(0, HISTORY_TOP)
    .map((row, index) => ({ rank: index + 1, ...row }));
}

export type PersonalRecord = { board: HistoryBoard; score: string; scoreWeek: string; rank: number; weeks: number };

/**
 * A character's best results in the weekly races (#150): highest score, best place and how many weeks it reached the
 * top ten. Only the archived top ten is known, so a board the character never placed on is left out.
 */
export function personalRecords(boards: ReadonlyArray<[HistoryBoard, HistoryWeek[]]>, name: string): PersonalRecord[] {
  const wanted = name.trim().toLocaleLowerCase();
  return boards.flatMap(([board, weeks]) => {
    let record: PersonalRecord | null = null;
    for (const week of weeks) {
      const row = week.top.find((entry) => entry.name?.trim().toLocaleLowerCase() === wanted);
      if (!row) continue;
      record ??= { board, score: row.score, scoreWeek: week.weekId, rank: row.rank, weeks: 0 };
      record.weeks += 1;
      record.rank = Math.min(record.rank, row.rank);
      if (BigInt(row.score) > BigInt(record.score)) {
        record.score = row.score;
        record.scoreWeek = week.weekId;
      }
    }
    return record ? [record] : [];
  });
}
