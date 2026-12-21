import { MAX_TRANSFER, formatAmount, parseAmount } from '../../casino/ledger/amount';
import { bankError, type VaultOperation } from '../transfers/service';

/**
 * One-off payments between member banks (#120, the bot's `/bank pay`), free of I/O. The payment is recorded before
 * anything moves and every vault step has a fixed key, so an interrupted payment is finished by repeating the same
 * steps and never pays twice.
 */

/** Without an owner-set large-trade amount (#168), payments from this size need a confirmation. */
export const DEFAULT_LARGE_PAYMENT = '100000';
export const PAY_NOTE_MAX = 200;

/** `returning`: the recipient's bank refused, so the only step left is giving the reservation back. */
export type PaymentState = 'pending' | 'returning' | 'completed' | 'failed';

export type Payment = {
  id: string;
  payer: string;
  recipient: string;
  amount: string;
  note?: string;
  state: PaymentState;
  failureCode?: 'INSUFFICIENT_BANK_FUNDS' | 'BALANCE_LIMIT';
  createdAt: number;
  updatedAt: number;
};

export type PaymentDeps = {
  store: {
    get(id: string): Promise<Payment | null>;
    /** Stores a new payment; false when the id already exists. */
    create(payment: Payment): Promise<boolean>;
    save(payment: Payment): Promise<void>;
    /** Ids of unfinished payments last touched before `before`. */
    listOpen(before: number, limit: number): Promise<string[]>;
  };
  memberVault(owner: string, op: VaultOperation): Promise<void>;
  now(): number;
  audit(event: { event: string; outcome: 'success' | 'failure'; actor?: string; data?: Record<string, unknown> }): void;
};

const codeOf = (error: unknown) => (error as { code?: unknown } | null)?.code;

export function paymentAmount(amount: string): string {
  return formatAmount(parseAmount(amount, MAX_TRANSFER));
}

async function move(deps: PaymentDeps, payment: Payment, next: Partial<Payment>): Promise<Payment> {
  const saved = { ...payment, ...next, updatedAt: deps.now() };
  await deps.store.save(saved);
  if (saved.state === 'completed' || saved.state === 'failed')
    deps.audit({
      event: saved.state === 'completed' ? 'bank.pay.completed' : 'bank.pay.failed',
      outcome: saved.state === 'completed' ? 'success' : 'failure',
      actor: saved.payer,
      data: { id: saved.id, recipient: saved.recipient, amount: saved.amount, reason: saved.failureCode },
    });
  return saved;
}

async function drive(deps: PaymentDeps, payment: Payment): Promise<Payment> {
  const holdId = `p:${payment.id}`;
  const key = (name: string) => `${holdId}:${name}`;
  const amount = BigInt(payment.amount);
  let current = payment;
  if (current.state === 'pending') {
    try {
      await deps.memberVault(current.payer, { type: 'reserve_solaris', key: key('reserve'), holdId, amount });
    } catch (error) {
      if (codeOf(error) !== 'INSUFFICIENT_FUNDS') throw error;
      return move(deps, current, { state: 'failed', failureCode: 'INSUFFICIENT_BANK_FUNDS' });
    }
    try {
      await deps.memberVault(current.recipient, { type: 'credit_solaris', key: key('credit'), amount });
    } catch (error) {
      if (codeOf(error) !== 'BALANCE_LIMIT') throw error;
      // Recorded before the release, so a retry can never credit after the money went back.
      current = await move(deps, current, { state: 'returning', failureCode: 'BALANCE_LIMIT' });
    }
  }
  if (current.state === 'returning') {
    try {
      await deps.memberVault(current.payer, { type: 'release', key: key('release'), holdId });
    } catch (error) {
      if (codeOf(error) !== 'HOLD_NOT_FOUND') throw error;
    }
    return move(deps, current, { state: 'failed' });
  }
  if (current.state === 'pending') {
    await deps.memberVault(current.payer, { type: 'finalize', key: key('finalize'), holdId });
    return move(deps, current, { state: 'completed' });
  }
  return current;
}

export async function payMember(
  deps: PaymentDeps,
  input: { payer: string; recipient: string; amount: string; note?: string; idempotencyKey: string },
): Promise<Payment> {
  if (input.payer === input.recipient) throw bankError('PAY_SELF', 'You cannot pay yourself');
  const amount = paymentAmount(input.amount);
  const note = input.note?.trim().slice(0, PAY_NOTE_MAX) || undefined;
  const id = `${input.payer}.${input.idempotencyKey}`;
  const now = deps.now();
  const fresh: Payment = {
    id,
    payer: input.payer,
    recipient: input.recipient,
    amount,
    ...(note ? { note } : {}),
    state: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  if (await deps.store.create(fresh)) return drive(deps, fresh);
  const existing = await deps.store.get(id);
  if (!existing || existing.recipient !== input.recipient || existing.amount !== amount)
    throw bankError('IDEMPOTENCY_CONFLICT', 'That request key was already used');
  return drive(deps, existing);
}

/** Finishes payments a crash or outage left open. The age limit keeps it clear of requests still running. */
export async function recoverPayments(deps: PaymentDeps, minAgeMs = 60_000, limit = 25): Promise<number> {
  let finished = 0;
  for (const id of await deps.store.listOpen(deps.now() - minAgeMs, limit)) {
    try {
      const payment = await deps.store.get(id);
      if (!payment) continue;
      const result = await drive(deps, payment);
      if (result.state === 'completed' || result.state === 'failed') finished += 1;
    } catch {
      // Left open: the next pass repeats the same steps.
    }
  }
  return finished;
}
