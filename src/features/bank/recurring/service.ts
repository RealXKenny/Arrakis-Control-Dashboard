import { MAX_TRANSFER, formatAmount, parseAmount } from '../../casino/ledger/amount';
import { bankError, type VaultOperation } from '../transfers/service';
import {
  RECURRING_CODE_MS,
  RECURRING_HISTORY,
  RECURRING_MAX_PER_PAYER,
  RECURRING_MAX_PER_RECIPIENT,
  RECURRING_NOTE_MAX,
  RECURRING_TERMINAL,
  RECURRING_VERIFY_GRACE_MS,
  nextRunAfter,
  type RecurringEvery,
  type RecurringRun,
  type RecurringSkipReason,
  type RecurringTransfer,
} from './model';

/**
 * Recurring bank transfers (#167), free of I/O so every path is unit-testable. The server wires the Redis store, the
 * member vaults, the guild bank moves and the guild roster in through `RecurringDeps`.
 *
 * One payment is number `n = runs + 1`. Before anything moves, the transfer records `current = { n }` by revision
 * compare-and-set, so only one caller ever drives that payment. Every vault step of payment `n` has a fixed key
 * (`r:<id>:<n>:<step>`, or the guild move id `gb-rt-<id>-<n>`), so a payment interrupted by a crash is finished by
 * repeating the same steps: nothing is ever paid twice, and a skipped payment never leaves anything reserved.
 */

export type GuildPayment =
  { outcome: 'paid' } | { outcome: 'skipped'; reason: RecurringSkipReason } | { outcome: 'busy' };

export type RecurringDeps = {
  store: {
    /** Store a new transfer (and its share code); throws CODE_TAKEN when the code is already in use. */
    create(order: RecurringTransfer): Promise<void>;
    get(id: string): Promise<RecurringTransfer | null>;
    /** Revision compare-and-set; throws STATE_CONFLICT when it moved. `listFor` also lists it for that account. */
    save(
      order: RecurringTransfer,
      patch: Partial<RecurringTransfer>,
      options?: { listFor?: string },
    ): Promise<RecurringTransfer>;
    byCode(code: string): Promise<RecurringTransfer | null>;
    listFor(owner: string): Promise<RecurringTransfer[]>;
    /** Ids whose due time (next payment, or code expiry) is at or before `now`. */
    listDue(now: number, limit: number): Promise<string[]>;
  };
  /** Apply one step to a member's bank vault (`vaultStore.apply`). */
  memberVault(owner: string, op: VaultOperation): Promise<void>;
  /** Pay one payment into the guild bank as a guild bank deposit with the given idempotency key. */
  payGuild(order: RecurringTransfer, key: string): Promise<GuildPayment>;
  /** Whether `memberId` is on the guild's roster now; null when the roster cannot be read. */
  onGuildRoster(guildId: string, memberId: string): Promise<boolean | null>;
  now(): number;
  newId(): string;
  newCode(): string;
  audit(event: { event: string; outcome: 'success' | 'failure'; actor?: string; data?: Record<string, unknown> }): void;
};

export type RecurringSetup = { amount: string; every: RecurringEvery; note?: string };
export type Payer = { owner: string; name: string };

const codeOf = (error: unknown) => (error as { code?: unknown } | null)?.code;
const isOpen = (order: RecurringTransfer) => !RECURRING_TERMINAL.has(order.state);

function cleanSetup(input: RecurringSetup) {
  if (input.every !== 'week' && input.every !== 'month') throw bankError('INVALID_REQUEST', 'Choose weekly or monthly');
  const amount = formatAmount(parseAmount(input.amount, MAX_TRANSFER));
  const note = input.note?.trim().slice(0, RECURRING_NOTE_MAX) || undefined;
  return { amount, every: input.every, note };
}

async function assertRoom(deps: RecurringDeps, owner: string) {
  const mine = (await deps.store.listFor(owner)).filter((order) => order.payer.owner === owner && isOpen(order));
  if (mine.length >= RECURRING_MAX_PER_PAYER) throw bankError('RECURRING_LIMIT', 'Too many recurring transfers');
}

function draft(deps: RecurringDeps, payer: Payer, setup: ReturnType<typeof cleanSetup>) {
  const now = deps.now();
  return {
    id: deps.newId(),
    rev: 1,
    payer,
    amount: setup.amount,
    every: setup.every,
    ...(setup.note ? { note: setup.note } : {}),
    anchorDay: new Date(now).getUTCDate(),
    runs: 0,
    history: [],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * A recurring transfer into a guild bank. The caller has verified the session and fresh guild membership and passes
 * the payer's roster member id and the guild's name from the server. The first payment is due straight away.
 */
export async function createGuildRecurring(
  deps: RecurringDeps,
  input: { payer: Payer; guildId: string; guildName: string; memberId: string } & RecurringSetup,
): Promise<RecurringTransfer> {
  const setup = cleanSetup(input);
  await assertRoom(deps, input.payer.owner);
  const base = draft(deps, input.payer, setup);
  const order: RecurringTransfer = {
    ...base,
    state: 'active',
    target: {
      type: 'guild',
      guildId: input.guildId,
      guildName: input.guildName.slice(0, 64),
      memberId: input.memberId,
    },
    nextRunAt: base.createdAt,
  };
  await deps.store.create(order);
  deps.audit({
    event: 'bank.recurring.created',
    outcome: 'success',
    actor: input.payer.owner,
    data: { id: order.id, target: 'guild', guildId: input.guildId, amount: order.amount, every: order.every },
  });
  return order;
}

/**
 * A recurring transfer to another member. It waits, with a share code, until that member enters the code; the code
 * names nobody, so the payer never needs to know the recipient's account and nobody receives payments they did not
 * accept.
 */
export async function createMemberRecurring(
  deps: RecurringDeps,
  input: { payer: Payer } & RecurringSetup,
): Promise<RecurringTransfer> {
  const setup = cleanSetup(input);
  await assertRoom(deps, input.payer.owner);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const base = draft(deps, input.payer, setup);
    const expiresAt = base.createdAt + RECURRING_CODE_MS;
    const order: RecurringTransfer = {
      ...base,
      state: 'pending',
      target: { type: 'member', owner: null, name: null },
      code: deps.newCode(),
      codeExpiresAt: expiresAt,
      nextRunAt: expiresAt,
    };
    try {
      await deps.store.create(order);
    } catch (error) {
      if (codeOf(error) === 'CODE_TAKEN') continue;
      throw error;
    }
    deps.audit({
      event: 'bank.recurring.created',
      outcome: 'success',
      actor: input.payer.owner,
      data: { id: order.id, target: 'member', amount: order.amount, every: order.every },
    });
    return order;
  }
  throw bankError('STATE_CONFLICT', 'Could not create a share code');
}

/** The recipient enters the share code: they become the recipient and the first payment is due straight away. */
export async function acceptRecurring(
  deps: RecurringDeps,
  input: { recipient: Payer; code: string },
): Promise<RecurringTransfer> {
  const code = input.code.trim().toUpperCase();
  if (!/^[A-Z2-9]{8}$/.test(code)) throw bankError('RECURRING_NOT_FOUND', 'Unknown code');
  const order = await deps.store.byCode(code);
  const now = deps.now();
  if (!order || order.state !== 'pending' || order.code !== code || (order.codeExpiresAt ?? 0) <= now)
    throw bankError('RECURRING_NOT_FOUND', 'Unknown code');
  if (order.payer.owner === input.recipient.owner) throw bankError('RECURRING_OWN', 'That is your own transfer');
  const receiving = (await deps.store.listFor(input.recipient.owner)).filter(
    (row) => isOpen(row) && row.target.type === 'member' && row.target.owner === input.recipient.owner,
  );
  if (receiving.length >= RECURRING_MAX_PER_RECIPIENT)
    throw bankError('RECURRING_LIMIT', 'Too many recurring transfers');
  const accepted = await deps.store.save(
    order,
    {
      state: 'active',
      target: { type: 'member', owner: input.recipient.owner, name: input.recipient.name },
      code: undefined,
      codeExpiresAt: undefined,
      anchorDay: new Date(now).getUTCDate(),
      nextRunAt: now,
      updatedAt: now,
    },
    { listFor: input.recipient.owner },
  );
  deps.audit({
    event: 'bank.recurring.accepted',
    outcome: 'success',
    actor: input.recipient.owner,
    data: { id: order.id },
  });
  return accepted;
}

async function own(deps: RecurringDeps, owner: string, id: string) {
  const order = await deps.store.get(id);
  if (!order) throw bankError('RECURRING_NOT_FOUND', 'Unknown recurring transfer');
  const payer = order.payer.owner === owner;
  const recipient = order.target.type === 'member' && order.target.owner === owner;
  if (!payer && !recipient) throw bankError('RECURRING_NOT_FOUND', 'Unknown recurring transfer');
  return { order, payer };
}

/** Pause (payer only). A payment already under way finishes first; nothing is paid after it until resumed. */
export async function pauseRecurring(deps: RecurringDeps, input: { owner: string; id: string }) {
  const { order, payer } = await own(deps, input.owner, input.id);
  if (!payer) throw bankError('RECURRING_NOT_FOUND', 'Unknown recurring transfer');
  if (order.state === 'paused') return order;
  if (order.state !== 'active') throw bankError('STATE_CONFLICT', 'The recurring transfer changed');
  const paused = await deps.store.save(order, { state: 'paused', pausedReason: undefined, updatedAt: deps.now() });
  deps.audit({ event: 'bank.recurring.paused', outcome: 'success', actor: input.owner, data: { id: order.id } });
  return paused;
}

/** Resume (payer only): the next payment is the first scheduled date after now; missed dates are not paid. */
export async function resumeRecurring(deps: RecurringDeps, input: { owner: string; id: string }) {
  const { order, payer } = await own(deps, input.owner, input.id);
  if (!payer) throw bankError('RECURRING_NOT_FOUND', 'Unknown recurring transfer');
  if (order.state === 'active') return order;
  if (order.state !== 'paused') throw bankError('STATE_CONFLICT', 'The recurring transfer changed');
  const now = deps.now();
  const nextRunAt =
    order.nextRunAt > now ? order.nextRunAt : nextRunAfter(order.nextRunAt, now, order.every, order.anchorDay);
  const resumed = await deps.store.save(order, {
    state: 'active',
    pausedReason: undefined,
    nextRunAt,
    updatedAt: now,
  });
  deps.audit({ event: 'bank.recurring.resumed', outcome: 'success', actor: input.owner, data: { id: order.id } });
  return resumed;
}

/**
 * Cancel, by the payer or the recipient. A payment already under way (`current`) is finished by the worker before the
 * transfer can end, so cancelling then answers STATE_CONFLICT and the member tries again a moment later.
 */
export async function cancelRecurring(deps: RecurringDeps, input: { owner: string; id: string }) {
  const { order, payer } = await own(deps, input.owner, input.id);
  if (order.state === 'cancelled') return order;
  if (order.current) throw bankError('STATE_CONFLICT', 'A payment is being made. Try again in a moment.');
  const cancelled = await deps.store.save(order, {
    state: 'cancelled',
    cancelledBy: payer ? 'payer' : 'recipient',
    code: undefined,
    updatedAt: deps.now(),
  });
  deps.audit({
    event: 'bank.recurring.cancelled',
    outcome: 'success',
    actor: input.owner,
    data: { id: order.id, by: payer ? 'payer' : 'recipient' },
  });
  return cancelled;
}

const step = (order: RecurringTransfer, n: number, name: string) => `r:${order.id}:${n}:${name}`;

/** Payment `n` to another member: reserve at the payer, credit the recipient, spend the reservation. */
async function payMember(deps: RecurringDeps, order: RecurringTransfer, n: number): Promise<GuildPayment> {
  const recipient = order.target.type === 'member' ? order.target.owner : null;
  if (!recipient) throw bankError('STATE_CONFLICT', 'No recipient');
  const holdId = `r:${order.id}:${n}`;
  const amount = BigInt(order.amount);
  try {
    await deps.memberVault(order.payer.owner, {
      type: 'reserve_solaris',
      key: step(order, n, 'reserve'),
      holdId,
      amount,
    });
  } catch (error) {
    if (codeOf(error) === 'INSUFFICIENT_FUNDS') return { outcome: 'skipped', reason: 'INSUFFICIENT_FUNDS' };
    throw error;
  }
  try {
    await deps.memberVault(recipient, { type: 'credit_solaris', key: step(order, n, 'credit'), amount });
  } catch (error) {
    if (codeOf(error) !== 'BALANCE_LIMIT') throw error;
    // The recipient's bank refused and changed nothing: give the reservation back.
    try {
      await deps.memberVault(order.payer.owner, { type: 'release', key: step(order, n, 'release'), holdId });
    } catch (releaseError) {
      if (codeOf(releaseError) !== 'HOLD_NOT_FOUND') throw releaseError;
    }
    return { outcome: 'skipped', reason: 'RECEIVER_LIMIT' };
  }
  await deps.memberVault(order.payer.owner, { type: 'finalize', key: step(order, n, 'finalize'), holdId });
  return { outcome: 'paid' };
}

/** The guild move's idempotency key for payment `n` (`gb-` is added by the guild bank). */
export const guildPaymentKey = (order: RecurringTransfer, n: number) => `rt-${order.id.slice(3)}-${n}`;

async function finish(
  deps: RecurringDeps,
  order: RecurringTransfer,
  n: number,
  result: { outcome: 'paid' } | { outcome: 'skipped'; reason: RecurringSkipReason },
): Promise<RecurringTransfer> {
  const now = deps.now();
  const run: RecurringRun =
    result.outcome === 'paid'
      ? { n, at: now, outcome: 'paid' }
      : { n, at: now, outcome: 'skipped', reason: result.reason };
  const pause = result.outcome === 'skipped' && result.reason === 'LEFT_GUILD';
  const saved = await deps.store.save(order, {
    runs: n,
    current: undefined,
    history: [run, ...order.history].slice(0, RECURRING_HISTORY),
    nextRunAt: nextRunAfter(order.nextRunAt, now, order.every, order.anchorDay),
    ...(pause ? { state: 'paused' as const, pausedReason: 'LEFT_GUILD' as const } : {}),
    updatedAt: now,
  });
  deps.audit({
    event: result.outcome === 'paid' ? 'bank.recurring.paid' : 'bank.recurring.skipped',
    outcome: result.outcome === 'paid' ? 'success' : 'failure',
    actor: order.payer.owner,
    data: {
      id: order.id,
      n,
      amount: order.amount,
      target: order.target.type,
      ...(result.outcome === 'skipped' ? { reason: result.reason } : {}),
    },
  });
  return saved;
}

export type RecurringTickResult = { paid: number; skipped: number; expired: number; waiting: number };

/**
 * Handle one transfer the worker found due: expire an unaccepted code, or make (or finish) the payment that is due.
 * Safe to call at any time for any id; anything not due is left alone.
 */
export async function runRecurring(
  deps: RecurringDeps,
  id: string,
): Promise<'paid' | 'skipped' | 'expired' | 'waiting' | 'idle'> {
  let order = await deps.store.get(id);
  const now = deps.now();
  if (!order) return 'idle';
  if (order.state === 'pending') {
    if ((order.codeExpiresAt ?? 0) > now) return 'idle';
    await deps.store.save(order, { state: 'cancelled', cancelledBy: 'system', code: undefined, updatedAt: now });
    return 'expired';
  }
  // A paused or cancelled transfer may still hold an unfinished payment (paused mid-payment): finish it.
  if (!order.current && (order.state !== 'active' || order.nextRunAt > now)) return 'idle';

  const n = order.current?.n ?? order.runs + 1;
  if (!order.current) {
    if (order.target.type === 'guild') {
      // Membership is checked before anything moves; an interrupted payment is finished without asking again.
      const member = await deps.onGuildRoster(order.target.guildId, order.target.memberId);
      if (member === false) {
        await finish(deps, order, n, { outcome: 'skipped', reason: 'LEFT_GUILD' });
        return 'skipped';
      }
      if (member === null) {
        if (now - order.nextRunAt < RECURRING_VERIFY_GRACE_MS) return 'waiting';
        await finish(deps, order, n, { outcome: 'skipped', reason: 'UNVERIFIED' });
        return 'skipped';
      }
    }
    order = await deps.store.save(order, { current: { n, since: now }, updatedAt: now });
  }
  const result =
    order.target.type === 'guild'
      ? await deps.payGuild(order, guildPaymentKey(order, n))
      : await payMember(deps, order, n);
  if (result.outcome === 'busy') return 'waiting';
  await finish(deps, order, n, result);
  return result.outcome;
}

/** One worker pass: every transfer due now, oldest first, at most `limit`. One failure never stops the others. */
export async function tickRecurring(deps: RecurringDeps, limit = 25): Promise<RecurringTickResult> {
  const result: RecurringTickResult = { paid: 0, skipped: 0, expired: 0, waiting: 0 };
  for (const id of await deps.store.listDue(deps.now(), limit)) {
    try {
      const outcome = await runRecurring(deps, id);
      if (outcome !== 'idle') result[outcome] += 1;
    } catch {
      // Left as it is (with `current` set when a payment started): the next pass repeats the same steps.
      result.waiting += 1;
    }
  }
  return result;
}
