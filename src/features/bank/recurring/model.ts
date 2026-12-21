/**
 * Recurring bank transfers (#167): a member pays the same amount of Solaris from their player bank every week or
 * every month, either into a guild bank (guild dues) or into another member's bank (shared costs). Browser-safe: the
 * types, the schedule arithmetic and the public view shape are shared by the server, the API and the bank page.
 *
 * Lifecycle of one recurring transfer:
 *
 *   pending    to another member only: waiting for them to enter the share code (7 days, then cancelled)
 *   active     the worker pays on `nextRunAt`, then moves `nextRunAt` one period on
 *   paused     nothing is paid; resuming continues from the next date after now (missed dates are not paid)
 *   cancelled  terminal; kept 90 days so both members still see it
 *
 * A payment that cannot be made (not enough Solaris in the bank, the receiving bank is at its Solaris limit, the payer
 * left the guild) is skipped, never retried later in the same period, and the payer is told on the bank page and in
 * the inbox. Leaving the guild also pauses the transfer, because every later payment would be skipped too.
 */

export type RecurringEvery = 'week' | 'month';
export type RecurringState = 'pending' | 'active' | 'paused' | 'cancelled';
export const RECURRING_TERMINAL: ReadonlySet<RecurringState> = new Set(['cancelled']);

/** Why a payment was skipped. */
export type RecurringSkipReason =
  /** The payer's bank did not hold the amount. */
  | 'INSUFFICIENT_FUNDS'
  /** The payer is no longer on the guild's roster (the transfer is paused as well). */
  | 'LEFT_GUILD'
  /** The guild's membership could not be checked for six hours after the payment was due. */
  | 'UNVERIFIED'
  /** The receiving bank (a member's or the guild's) is at its Solaris limit. */
  | 'RECEIVER_LIMIT';

export type RecurringRun = { n: number; at: number; outcome: 'paid' | 'skipped'; reason?: RecurringSkipReason };

export type RecurringTarget =
  /** `memberId` is the payer's own guild member id when they set it up, checked against the roster on every payment. */
  | { type: 'guild'; guildId: string; guildName: string; memberId: string }
  /** `owner` and `name` stay null until the recipient enters the share code. `owner` never reaches the browser. */
  | { type: 'member'; owner: string | null; name: string | null };

export type RecurringTransfer = {
  /** `rt_` and 32 hex characters. */
  id: string;
  rev: number;
  state: RecurringState;
  /** Dashboard account (Discord user id, server-only) and display name of the member who pays. */
  payer: { owner: string; name: string };
  target: RecurringTarget;
  /** Whole Solaris per payment, as a decimal string. */
  amount: string;
  every: RecurringEvery;
  note?: string;
  /** Share code while pending (transfers to a member only). */
  code?: string;
  codeExpiresAt?: number;
  /** Day of month (1-31, UTC) monthly payments keep, so a transfer set up on the 31st pays on the last day of shorter months and on the 31st again after them. */
  anchorDay: number;
  /** Next payment (active), or the payment the transfer was waiting for when it was paused. */
  nextRunAt: number;
  /** Payments finished so far, paid or skipped. The next payment is number `runs + 1`. */
  runs: number;
  /** A payment that started and has not finished; the worker finishes it with the same idempotent steps. */
  current?: { n: number; since: number };
  /** Newest first, at most `RECURRING_HISTORY`. */
  history: RecurringRun[];
  /** Set when the transfer was paused by the system rather than the payer. */
  pausedReason?: 'LEFT_GUILD';
  cancelledBy?: 'payer' | 'recipient' | 'system';
  createdAt: number;
  updatedAt: number;
};

/** Recurring transfers one member may pay at once (pending, active or paused). */
export const RECURRING_MAX_PER_PAYER = 5;
/** Recurring transfers one member may receive at once. */
export const RECURRING_MAX_PER_RECIPIENT = 20;
export const RECURRING_HISTORY = 10;
export const RECURRING_CODE_MS = 7 * 86_400_000;
/** How long after the due time a guild payment may wait for the roster to become readable before it is skipped. */
export const RECURRING_VERIFY_GRACE_MS = 6 * 3_600_000;
/** Skipped payments stay in the payer's inbox this long. */
export const RECURRING_ALERT_MS = 7 * 86_400_000;
export const RECURRING_NOTE_MAX = 120;

const DAY = 86_400_000;

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/**
 * The payment after one made at `at`: seven days later, or the next month on `anchorDay` (clamped to the month's
 * last day) at the same UTC time of day.
 */
export function followingRun(at: number, every: RecurringEvery, anchorDay: number): number {
  if (every === 'week') return at + 7 * DAY;
  const date = new Date(at);
  const year = date.getUTCFullYear() + (date.getUTCMonth() === 11 ? 1 : 0);
  const month = (date.getUTCMonth() + 1) % 12;
  const day = Math.min(anchorDay, daysInMonth(year, month));
  return Date.UTC(
    year,
    month,
    day,
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
    date.getUTCMilliseconds(),
  );
}

/**
 * The first payment date after `now`, counting from `from` in whole periods. Used after a payment and on resume, so
 * a transfer that was paused, or a worker that was down for a while, never pays the dates it missed.
 */
export function nextRunAfter(from: number, now: number, every: RecurringEvery, anchorDay: number): number {
  let next = from;
  // Bounded: even a transfer paused for years catches up in a few hundred steps at most.
  for (let i = 0; next <= now && i < 1000; i += 1) next = followingRun(next, every, anchorDay);
  return next;
}

export type PublicRecurringRun = { at: number; outcome: 'paid' | 'skipped'; reason: RecurringSkipReason | null };

/** What the bank page sees. Account ids never leave the server; the other side is a name. */
export type PublicRecurring = {
  id: string;
  /** Whether the viewer pays or receives. */
  role: 'payer' | 'recipient';
  state: RecurringState;
  target: 'guild' | 'member';
  /** The guild's name (guild target), the recipient's name for the payer, or the payer's name for the recipient. */
  otherName: string | null;
  amount: string;
  every: RecurringEvery;
  note: string | null;
  /** The share code, for the payer of a pending transfer only. */
  code: string | null;
  codeExpiresAt: number | null;
  /** The next payment while active; null otherwise. */
  nextRunAt: number | null;
  pausedReason: 'LEFT_GUILD' | null;
  cancelledBy: 'payer' | 'recipient' | 'system' | null;
  history: PublicRecurringRun[];
  canPause: boolean;
  canResume: boolean;
  canCancel: boolean;
  createdAt: number;
};

export function publicRecurring(order: RecurringTransfer, viewer: string): PublicRecurring {
  const payer = order.payer.owner === viewer;
  const open = !RECURRING_TERMINAL.has(order.state);
  return {
    id: order.id,
    role: payer ? 'payer' : 'recipient',
    state: order.state,
    target: order.target.type,
    otherName: !payer ? order.payer.name : order.target.type === 'guild' ? order.target.guildName : order.target.name,
    amount: order.amount,
    every: order.every,
    note: order.note ?? null,
    code: payer && order.state === 'pending' ? (order.code ?? null) : null,
    codeExpiresAt: payer && order.state === 'pending' ? (order.codeExpiresAt ?? null) : null,
    nextRunAt: order.state === 'active' ? order.nextRunAt : null,
    pausedReason: order.state === 'paused' ? (order.pausedReason ?? null) : null,
    cancelledBy: order.cancelledBy ?? null,
    history: order.history.map((run) => ({ at: run.at, outcome: run.outcome, reason: run.reason ?? null })),
    canPause: payer && order.state === 'active',
    canResume: payer && order.state === 'paused',
    // Either side can stop it: the recipient may not want the payments any more.
    canCancel: open,
    createdAt: order.createdAt,
  };
}

/** The words the page and the inbox use for a skipped payment. */
export const RECURRING_SKIP_TEXT: Record<RecurringSkipReason, string> = {
  INSUFFICIENT_FUNDS: 'Your bank did not hold enough Solaris.',
  LEFT_GUILD: 'You are no longer in the guild, so the transfer was paused.',
  UNVERIFIED: 'The guild roster could not be checked in time.',
  RECEIVER_LIMIT: 'The receiving bank could not hold more Solaris.',
};
