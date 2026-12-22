import { easternDay } from '../../../lib/time/eastern';

/**
 * Guild bank savings goal (#129), browser-safe part.
 *
 * A guild's managers (the Leader, and ranks with the Guild bank permission) can name one goal for the guild bank, such
 * as "New base" at 5,000,000 Solaris, with an optional deadline. The guild bank page shows a progress bar from the
 * Solaris in the guild vault toward it. Progress is never stored: it is worked out from the vault balance every time
 * the bank is read, so it moves as soon as a deposit or withdrawal lands. A goal only informs; it never holds,
 * reserves or blocks Solaris.
 */

/** Highest goal amount: the most one transfer may move, the same cap as the daily withdrawal limit. */
export const MAX_GOAL_SOLARIS = 1_000_000_000_000n;
/** Longest goal name, in characters. */
export const MAX_GOAL_NAME = 60;
/** How far ahead a deadline may be set, in days. */
export const MAX_GOAL_DAYS = 3 * 365;

export type GuildBankGoal = {
  /** What the guild is saving for, 1 to {@link MAX_GOAL_NAME} characters. */
  name: string;
  /** Target in whole Solaris, as a decimal string from 1 to {@link MAX_GOAL_SOLARIS}. */
  amount: string;
  /** Optional last day, `YYYY-MM-DD` (Eastern calendar day), or null. */
  deadline: string | null;
};

export type GuildBankGoalProgress = {
  /** Whole percent reached, 0-100 (capped at 100 once the balance passes the goal). */
  percent: number;
  /** Solaris still missing, as a decimal string; "0" once reached. */
  remaining: string;
  reached: boolean;
  /**
   * Whole days from today (Eastern) to the deadline: 0 on the day itself, negative once it has passed; null without a
   * deadline.
   */
  daysLeft: number | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Midnight UTC of a `YYYY-MM-DD` day, or null for anything that is not a real calendar date. */
function dayStart(day: string): number | null {
  const match = DATE.exec(day);
  if (!match) return null;
  const at = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  // Date.UTC rolls 2027-02-30 over to March; a round trip catches it.
  return new Date(at).toISOString().slice(0, 10) === day ? at : null;
}

/** Today's Eastern date on the same day-number scale as `dayStart`. */
const todayStart = (now: number) => Date.parse(`${easternDay(now)}T00:00:00Z`);

/**
 * Validates a manager's goal input. The name is trimmed and must not be empty; control characters are refused. The
 * amount is a whole-number string (no signs, separators or decimals). A deadline is optional, must be a real date and,
 * when `now` is given, must be today or later and at most {@link MAX_GOAL_DAYS} ahead: a goal set with a deadline in
 * the past would show as missed from the start.
 * @returns the canonical goal, or null when the input is invalid.
 */
export function parseGuildBankGoal(
  input: { name: unknown; amount: unknown; deadline: unknown },
  now?: number,
): GuildBankGoal | null {
  if (typeof input.name !== 'string') return null;
  const name = input.name.trim().replace(/\s+/g, ' ');
  if (!name || [...name].length > MAX_GOAL_NAME || /[\u0000-\u001f\u007f]/.test(name)) return null;
  if (typeof input.amount !== 'string' || !/^\d{1,13}$/.test(input.amount.trim())) return null;
  const amount = BigInt(input.amount.trim());
  if (amount < 1n || amount > MAX_GOAL_SOLARIS) return null;
  let deadline: string | null = null;
  if (input.deadline !== null && input.deadline !== undefined && input.deadline !== '') {
    if (typeof input.deadline !== 'string') return null;
    const at = dayStart(input.deadline);
    if (at === null) return null;
    if (now !== undefined) {
      const today = todayStart(now);
      if (at < today || at > today + MAX_GOAL_DAYS * DAY_MS) return null;
    }
    deadline = input.deadline;
  }
  return { name, amount: amount.toString(), deadline };
}

/**
 * Progress toward a goal from the guild vault's Solaris (the balance the guild bank page shows).
 * @param balance whole Solaris as a decimal string; anything unreadable counts as 0.
 */
export function goalProgress(goal: GuildBankGoal, balance: string, now: number): GuildBankGoalProgress {
  const target = BigInt(goal.amount);
  const have = /^\d{1,20}$/.test(balance) ? BigInt(balance) : 0n;
  const reached = have >= target;
  const percent = reached ? 100 : Number((have * 100n) / target);
  const deadlineAt = goal.deadline ? dayStart(goal.deadline) : null;
  return {
    percent,
    remaining: reached ? '0' : (target - have).toString(),
    reached,
    daysLeft: deadlineAt === null ? null : Math.round((deadlineAt - todayStart(now)) / DAY_MS),
  };
}
