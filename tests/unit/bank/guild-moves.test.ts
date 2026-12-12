import { describe, expect, it, vi } from 'vitest';
import {
  recoverGuildMoves,
  startGuildMove,
  type GuildBankDeps,
  type GuildMove,
  type GuildMoveState,
} from '../../../src/features/bank/guild/moves';
import type { VaultOperation } from '../../../src/features/bank/transfers/service';
import type { BankItem } from '../../../src/features/bank/transfers/types';

const GUILD = 'guild-7';
const MEMBER = 'member-1';
const spice: BankItem = {
  templateId: 'SpiceMelange',
  name: 'Spice Melange',
  quality: 0,
  durability: null,
  augments: [],
};
const knife: BankItem = {
  templateId: 'Knife_T5',
  name: 'Kindjal',
  quality: 3,
  durability: { current: 40, max: 100 },
  augments: [{ id: 'Aug_Sharp', quality: 2 }],
};

const fail = (code: string) => Object.assign(new Error(code), { code });

/** In-memory vault with the Redis script's rules: idempotent by step key, holds, lots, a lot limit. */
function memoryVault(maxLots = 200, maxSolaris = 10n ** 15n) {
  const steps = new Set<string>();
  const state = { sol: 0n, lots: new Map<string, { item: BankItem; qty: number; held: number }>() };
  const holds = new Map<string, { lot?: string; amount: bigint }>();
  const apply = vi.fn(async (op: VaultOperation) => {
    if (steps.has(op.key)) return;
    if (op.type === 'credit_solaris') {
      if (state.sol + op.amount > maxSolaris) throw fail('BALANCE_LIMIT');
      state.sol += op.amount;
    } else if (op.type === 'reserve_solaris') {
      if (state.sol < op.amount) throw fail('INSUFFICIENT_FUNDS');
      state.sol -= op.amount;
      holds.set(op.holdId, { amount: op.amount });
    } else if (op.type === 'credit_item') {
      if (!state.lots.has(op.lot) && state.lots.size >= maxLots) throw fail('VAULT_FULL');
      const lot = state.lots.get(op.lot) ?? { item: op.item, qty: 0, held: 0 };
      lot.qty += op.quantity;
      state.lots.set(op.lot, lot);
    } else if (op.type === 'reserve_item') {
      const lot = state.lots.get(op.lot);
      if (!lot) throw fail('LOT_NOT_FOUND');
      if (lot.qty < op.quantity) throw fail('INSUFFICIENT_FUNDS');
      lot.qty -= op.quantity;
      lot.held += op.quantity;
      holds.set(op.holdId, { lot: op.lot, amount: BigInt(op.quantity) });
    } else {
      const hold = holds.get(op.holdId);
      if (!hold) throw fail('HOLD_NOT_FOUND');
      holds.delete(op.holdId);
      if (!hold.lot) {
        if (op.type === 'release') state.sol += hold.amount;
      } else {
        const lot = state.lots.get(hold.lot)!;
        lot.held -= Number(hold.amount);
        if (op.type === 'release') lot.qty += Number(hold.amount);
        if (lot.qty === 0 && lot.held === 0) state.lots.delete(hold.lot);
      }
    }
    steps.add(op.key);
  });
  return { apply, state, holds };
}

function setup(options: { guildMaxLots?: number; memberMaxSolaris?: bigint } = {}) {
  const member = memoryVault(200, options.memberMaxSolaris);
  const guild = memoryVault(options.guildMaxLots ?? 500);
  const rows = new Map<string, GuildMove>();
  const locks = new Set<string>();
  const audit = vi.fn();
  let failNextTransitionTo: GuildMoveState | null = null;
  const deps: GuildBankDeps = {
    memberVault: async (owner, op) => {
      expect(owner).toBe(MEMBER);
      await member.apply(op);
    },
    guildVault: async (guildId, op) => {
      expect(guildId).toBe(GUILD);
      await guild.apply(op);
    },
    moves: {
      async create(move) {
        const existing = rows.get(move.id);
        if (existing) return { move: existing, created: false };
        rows.set(move.id, move);
        return { move, created: true };
      },
      async get(ref) {
        return rows.get(ref.id) ?? null;
      },
      async transition(move, to, patch = {}) {
        if (failNextTransitionTo === to) {
          failNextTransitionTo = null;
          throw new Error('Redis went away');
        }
        const current = rows.get(move.id);
        if (!current || current.state !== move.state) throw fail('STATE_CONFLICT');
        const next = { ...current, ...patch, state: to };
        rows.set(move.id, next);
        return next;
      },
      async listOpen() {
        return [...rows.values()]
          .filter((row) => row.state !== 'completed' && row.state !== 'failed')
          .map((row) => ({ guildId: row.guildId, id: row.id }));
      },
      async lock(ref) {
        if (locks.has(ref.id)) return null;
        locks.add(ref.id);
        return async () => {
          locks.delete(ref.id);
        };
      },
    },
    now: () => 1_000,
    audit,
  };
  return {
    deps,
    member,
    guild,
    rows,
    locks,
    audit,
    breakNextTransition: (to: GuildMoveState) => (failNextTransitionTo = to),
  };
}

const base = {
  guildId: GUILD,
  member: MEMBER,
  memberName: 'Paul',
  actor: MEMBER,
  actorName: 'Paul',
} as const;

describe('guild bank moves', () => {
  it('deposits Solaris from the member bank into the guild bank', async () => {
    const t = setup();
    t.member.state.sol = 500n;
    const move = await startGuildMove(t.deps, {
      ...base,
      kind: 'deposit',
      asset: 'solaris',
      amount: '200',
      idempotencyKey: 'key-00001',
      note: '  for the thopter fund  ',
    });
    expect(move.state).toBe('completed');
    expect(move.note).toBe('for the thopter fund');
    expect(t.member.state.sol).toBe(300n);
    expect(t.guild.state.sol).toBe(200n);
    expect(t.member.holds.size).toBe(0);
    expect(t.audit).toHaveBeenCalledWith(expect.objectContaining({ event: 'guild_bank.deposit.completed' }));
  });

  it('refuses a deposit the member bank cannot cover and moves nothing', async () => {
    const t = setup();
    t.member.state.sol = 50n;
    const move = await startGuildMove(t.deps, {
      ...base,
      kind: 'deposit',
      asset: 'solaris',
      amount: '200',
      idempotencyKey: 'key-00002',
    });
    expect(move).toMatchObject({ state: 'failed', failureCode: 'INSUFFICIENT_BANK_FUNDS' });
    expect(t.member.state.sol).toBe(50n);
    expect(t.guild.state.sol).toBe(0n);
  });

  it('withdraws part of a stack to the member bank under the same lot', async () => {
    const t = setup();
    t.guild.state.lots.set('s:SpiceMelange:0', { item: spice, qty: 40, held: 0 });
    const move = await startGuildMove(t.deps, {
      ...base,
      kind: 'withdrawal',
      asset: 'item',
      lot: 's:SpiceMelange:0',
      item: spice,
      quantity: 15,
      idempotencyKey: 'key-00003',
    });
    expect(move.state).toBe('completed');
    expect(t.guild.state.lots.get('s:SpiceMelange:0')).toMatchObject({ qty: 25, held: 0 });
    expect(t.member.state.lots.get('s:SpiceMelange:0')).toMatchObject({ qty: 15 });
  });

  it('keeps a piece of gear, with its wear and augments, under its own lot', async () => {
    const t = setup();
    t.member.state.lots.set('g:abc', { item: knife, qty: 1, held: 0 });
    const move = await startGuildMove(t.deps, {
      ...base,
      kind: 'deposit',
      asset: 'item',
      lot: 'g:abc',
      item: knife,
      quantity: 1,
      idempotencyKey: 'key-00004',
    });
    expect(move.state).toBe('completed');
    expect(t.member.state.lots.has('g:abc')).toBe(false);
    expect(t.guild.state.lots.get('g:abc')).toEqual({ item: knife, qty: 1, held: 0 });
  });

  it('gives the reservation back when the destination is full', async () => {
    const t = setup({ guildMaxLots: 0 });
    t.member.state.lots.set('s:SpiceMelange:0', { item: spice, qty: 10, held: 0 });
    const move = await startGuildMove(t.deps, {
      ...base,
      kind: 'deposit',
      asset: 'item',
      lot: 's:SpiceMelange:0',
      item: spice,
      quantity: 10,
      idempotencyKey: 'key-00005',
    });
    expect(move).toMatchObject({ state: 'failed', failureCode: 'GUILD_VAULT_FULL' });
    expect(t.member.state.lots.get('s:SpiceMelange:0')).toMatchObject({ qty: 10, held: 0 });
    expect(t.member.holds.size).toBe(0);
  });

  it('reports a member bank that cannot hold the Solaris', async () => {
    const t = setup({ memberMaxSolaris: 100n });
    t.guild.state.sol = 500n;
    const move = await startGuildMove(t.deps, {
      ...base,
      kind: 'withdrawal',
      asset: 'solaris',
      amount: '200',
      idempotencyKey: 'key-00006',
    });
    expect(move).toMatchObject({ state: 'failed', failureCode: 'MEMBER_BALANCE_LIMIT' });
    expect(t.guild.state.sol).toBe(500n);
  });

  it('never moves twice for a repeated request key, and refuses the key with other options', async () => {
    const t = setup();
    t.member.state.sol = 500n;
    const input = { ...base, kind: 'deposit', asset: 'solaris', amount: '100', idempotencyKey: 'key-00007' } as const;
    await startGuildMove(t.deps, input);
    const again = await startGuildMove(t.deps, input);
    expect(again.state).toBe('completed');
    expect(t.member.state.sol).toBe(400n);
    expect(t.guild.state.sol).toBe(100n);
    await expect(startGuildMove(t.deps, { ...input, amount: '101' })).rejects.toMatchObject({
      code: 'IDEMPOTENCY_CONFLICT',
    });
  });

  it('finishes a move interrupted after the reservation exactly once', async () => {
    const t = setup();
    t.member.state.sol = 500n;
    t.breakNextTransition('completed');
    await expect(
      startGuildMove(t.deps, {
        ...base,
        kind: 'deposit',
        asset: 'solaris',
        amount: '200',
        idempotencyKey: 'key-00008',
      }),
    ).rejects.toThrow('Redis went away');
    // The credit and the finalize already ran; the record still says reserved.
    expect(t.rows.get('gb-key-00008')?.state).toBe('reserved');
    expect(await recoverGuildMoves(t.deps)).toBe(1);
    expect(t.rows.get('gb-key-00008')?.state).toBe('completed');
    expect(t.member.state.sol).toBe(300n);
    expect(t.guild.state.sol).toBe(200n);
  });

  it('leaves a move alone while another caller drives it', async () => {
    const t = setup();
    t.member.state.sol = 500n;
    t.locks.add('gb-key-00009');
    const move = await startGuildMove(t.deps, {
      ...base,
      kind: 'deposit',
      asset: 'solaris',
      amount: '200',
      idempotencyKey: 'key-00009',
    });
    expect(move.state).toBe('created');
    expect(t.member.state.sol).toBe(500n);
  });

  it('rejects bad amounts, quantities and keys before recording anything', async () => {
    const t = setup();
    await expect(
      startGuildMove(t.deps, { ...base, kind: 'deposit', asset: 'solaris', amount: '-5', idempotencyKey: 'key-00010' }),
    ).rejects.toBeTruthy();
    await expect(
      startGuildMove(t.deps, {
        ...base,
        kind: 'deposit',
        asset: 'item',
        lot: 's:SpiceMelange:0',
        item: spice,
        quantity: 0,
        idempotencyKey: 'key-00011',
      }),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    await expect(
      startGuildMove(t.deps, { ...base, kind: 'deposit', asset: 'solaris', amount: '5', idempotencyKey: 'short' }),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    expect(t.rows.size).toBe(0);
  });
});
