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

/** Monday 00:00 UTC of the week containing `now` (same rule as `weekStart` in `solaris/server/weekly.ts`). */
export function mondayOf(now: number): number {
  const day = new Date(now);
  const midnight = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate());
  return midnight - ((day.getUTCDay() + 6) % 7) * 86_400_000;
}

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
