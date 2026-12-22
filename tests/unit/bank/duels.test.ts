import { describe, expect, it, vi } from 'vitest';
import { playDuel, recoverDuels, type Duel, type DuelDeps } from '../../../src/features/bank/duels/service';
import type { VaultOperation } from '../../../src/features/bank/transfers/service';

const A = '100000000000000001';
const B = '100000000000000002';

/** A vault like the Redis one: every step key applies once, a hold keeps the reserved Solaris. */
function world(balances: Record<string, bigint>, random: number[] = [0]) {
  const duels = new Map<string, Duel>();
  const steps = new Set<string>();
  const holds = new Map<string, bigint>();
  const claims = new Set<string>();
  const failures: Record<string, string> = {};
  let draws = 0;
  let now = 1_000;
  const deps: DuelDeps = {
    store: {
      get: async (id) => duels.get(id) ?? null,
      create: async (duel) => (duels.has(duel.id) ? false : (duels.set(duel.id, duel), true)),
      save: async (duel) => void duels.set(duel.id, duel),
      listOpen: async (before) =>
        [...duels.values()]
          .filter((duel) => (duel.state === 'pending' || duel.state === 'returning') && duel.updatedAt <= before)
          .map((duel) => duel.id),
    },
    memberVault: async (owner: string, op: VaultOperation) => {
      const fail = failures[`${op.type}:${owner}`];
      if (fail) throw Object.assign(new Error(fail), { code: fail });
      const step = `${owner}/${op.key}`;
      if (steps.has(step)) return;
      const hold = 'holdId' in op ? `${owner}/${op.holdId}` : '';
      if (op.type === 'reserve_solaris') {
        if ((balances[owner] ?? 0n) < op.amount)
          throw Object.assign(new Error('short'), { code: 'INSUFFICIENT_FUNDS' });
        balances[owner] -= op.amount;
        holds.set(hold, op.amount);
      } else if (op.type === 'credit_solaris') balances[owner] += op.amount;
      else {
        const held = holds.get(hold);
        if (held === undefined) throw Object.assign(new Error('none'), { code: 'HOLD_NOT_FOUND' });
        holds.delete(hold);
        if (op.type === 'release') balances[owner] += held;
      }
      steps.add(step);
    },
    stakes: {
      claim: async (owner, key) => {
        if (failures[`claim:${owner}`]) throw Object.assign(new Error('limit'), { code: 'DAILY_LIMIT' });
        claims.add(key);
      },
      release: async (_owner, key) => void claims.delete(key),
    },
    random: () => random[Math.min(draws++, random.length - 1)]!,
    now: () => (now += 1),
    audit: vi.fn(),
  };
  return { deps, balances, holds, claims, failures, duels };
}

const coin = { challenger: A, opponent: B, amount: '100', game: 'coin' as const, idempotencyKey: 'challenge-1' };

describe('duels', () => {
  it('moves the stake from the loser to the winner and holds nothing afterwards', async () => {
    const w = world({ [A]: 500n, [B]: 500n }, [1]);
    const duel = await playDuel(w.deps, coin);
    expect(duel).toMatchObject({ state: 'completed', winner: B });
    expect(w.balances).toEqual({ [A]: 400n, [B]: 600n });
    expect(w.holds.size).toBe(0);
    expect(w.claims.size).toBe(2);
  });

  it('answers a repeated request from the record without moving money again', async () => {
    const w = world({ [A]: 500n, [B]: 500n }, [0, 1]);
    await playDuel(w.deps, coin);
    expect(await playDuel(w.deps, coin)).toMatchObject({ winner: A });
    expect(w.balances).toEqual({ [A]: 600n, [B]: 400n });
    await expect(playDuel(w.deps, { ...coin, amount: '200' })).rejects.toMatchObject({ code: 'IDEMPOTENCY_CONFLICT' });
  });

  it('throws tied dice again', async () => {
    const w = world({ [A]: 500n, [B]: 500n }, [2, 2, 5, 0]);
    const duel = await playDuel(w.deps, { ...coin, game: 'dice' });
    expect(duel.rolls).toEqual([
      [3, 3],
      [6, 1],
    ]);
    expect(duel.winner).toBe(A);
  });

  it.each([
    ['the challenger', A],
    ['the opponent', B],
  ])('gives every stake back when %s cannot cover it, whoever would have won', async (_name, poor) => {
    const w = world({ [A]: 500n, [B]: 500n, [poor]: 50n });
    const duel = await playDuel(w.deps, coin);
    expect(duel).toMatchObject({ state: 'failed', failureCode: 'INSUFFICIENT_BANK_FUNDS', failedUser: poor });
    expect(w.balances[poor]).toBe(50n);
    expect(w.balances[poor === A ? B : A]).toBe(500n);
    expect(w.holds.size).toBe(0);
    expect(w.claims.size).toBe(0);
  });

  it('stops at a daily casino limit and at a full bank without moving money', async () => {
    const limited = world({ [A]: 500n, [B]: 500n });
    limited.failures[`claim:${B}`] = 'yes';
    expect(await playDuel(limited.deps, coin)).toMatchObject({ state: 'failed', failureCode: 'DAILY_LIMIT' });
    expect(limited.balances).toEqual({ [A]: 500n, [B]: 500n });
    expect(limited.claims.size).toBe(0);

    const full = world({ [A]: 500n, [B]: 500n });
    full.failures[`credit_solaris:${A}`] = 'BALANCE_LIMIT';
    expect(await playDuel(full.deps, coin)).toMatchObject({ state: 'failed', failureCode: 'BALANCE_LIMIT' });
    expect(full.balances).toEqual({ [A]: 500n, [B]: 500n });
    expect(full.holds.size).toBe(0);
  });

  it('finishes an interrupted duel with the same result, paying once', async () => {
    const w = world({ [A]: 500n, [B]: 500n });
    w.failures[`finalize:${B}`] = 'STORAGE_UNAVAILABLE';
    await expect(playDuel(w.deps, coin)).rejects.toMatchObject({ code: 'STORAGE_UNAVAILABLE' });
    delete w.failures[`finalize:${B}`];
    expect(await recoverDuels(w.deps, 0)).toBe(1);
    expect(w.balances).toEqual({ [A]: 600n, [B]: 400n });
    expect(w.holds.size).toBe(0);
  });

  it('refuses a duel with yourself', async () => {
    await expect(playDuel(world({}).deps, { ...coin, opponent: A })).rejects.toMatchObject({ code: 'DUEL_SELF' });
  });
});
