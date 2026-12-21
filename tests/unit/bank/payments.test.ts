import { describe, expect, it } from 'vitest';
import { payMember, recoverPayments, type Payment, type PaymentDeps } from '../../../src/features/bank/pay/service';
import type { VaultOperation } from '../../../src/features/bank/transfers/service';

function world(balances: Record<string, bigint>, options: { full?: string; crashOn?: string } = {}) {
  const payments = new Map<string, Payment>();
  const steps = new Set<string>();
  const holds = new Map<string, bigint>();
  let crash = options.crashOn;
  const fail = (code: string) => Object.assign(new Error(code), { code });
  const deps: PaymentDeps = {
    store: {
      get: async (id) => payments.get(id) ?? null,
      create: async (payment) => {
        if (payments.has(payment.id)) return false;
        payments.set(payment.id, payment);
        return true;
      },
      save: async (payment) => void payments.set(payment.id, payment),
      listOpen: async () => [...payments.values()].filter((p) => p.state === 'pending').map((p) => p.id),
    },
    memberVault: async (owner, op: VaultOperation) => {
      if (crash === op.type) {
        crash = undefined;
        throw new Error('crash');
      }
      if (steps.has(op.key)) return;
      if (op.type === 'reserve_solaris') {
        if ((balances[owner] ?? 0n) < op.amount) throw fail('INSUFFICIENT_FUNDS');
        balances[owner] -= op.amount;
        holds.set(op.holdId, op.amount);
      } else if (op.type === 'credit_solaris') {
        if (options.full === owner) throw fail('BALANCE_LIMIT');
        balances[owner] = (balances[owner] ?? 0n) + op.amount;
      } else if (op.type === 'release') {
        balances[owner] += holds.get(op.holdId) ?? 0n;
        holds.delete(op.holdId);
      } else if (op.type === 'finalize') holds.delete(op.holdId);
      steps.add(op.key);
    },
    now: () => 1_000_000,
    audit: () => undefined,
  };
  return { deps, balances, payments };
}

const request = { payer: 'a', recipient: 'b', amount: '300', idempotencyKey: 'discord-12345678' };

describe('member payments', () => {
  it('moves the amount once, however often the request repeats', async () => {
    const { deps, balances } = world({ a: 1000n, b: 0n });
    expect((await payMember(deps, request)).state).toBe('completed');
    expect((await payMember(deps, request)).state).toBe('completed');
    expect(balances).toEqual({ a: 700n, b: 300n });
  });

  it('refuses paying yourself and a reused key with other details', async () => {
    const { deps } = world({ a: 1000n });
    await expect(payMember(deps, { ...request, recipient: 'a' })).rejects.toMatchObject({ code: 'PAY_SELF' });
    await payMember(deps, request);
    await expect(payMember(deps, { ...request, amount: '1' })).rejects.toMatchObject({ code: 'IDEMPOTENCY_CONFLICT' });
  });

  it('fails without moving anything when the payer is short, and returns the money when the bank is full', async () => {
    const short = world({ a: 100n });
    expect((await payMember(short.deps, request)).failureCode).toBe('INSUFFICIENT_BANK_FUNDS');
    expect(short.balances).toEqual({ a: 100n });
    const full = world({ a: 1000n, b: 5n }, { full: 'b' });
    expect((await payMember(full.deps, request)).failureCode).toBe('BALANCE_LIMIT');
    expect(full.balances).toEqual({ a: 1000n, b: 5n });
  });

  it('finishes an interrupted payment without paying twice', async () => {
    const { deps, balances, payments } = world({ a: 1000n, b: 0n }, { crashOn: 'finalize' });
    await expect(payMember(deps, request)).rejects.toThrow('crash');
    expect(await recoverPayments(deps)).toBe(1);
    expect(balances).toEqual({ a: 700n, b: 300n });
    expect([...payments.values()][0].state).toBe('completed');
  });
});
