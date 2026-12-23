import { describe, expect, it, vi } from 'vitest';
import {
  lotFor,
  recoverBankTransfers,
  resolveBankTransfer,
  startBankTransfer,
  type BankDeps,
  type GamePort,
  type InventoryRow,
  type VaultOperation,
} from '../../../src/features/bank/transfers/service';
import { canBankTransition, type BankItem, type BankTransfer } from '../../../src/features/bank/transfers/types';

const OWNER = 'member-1';
const PLAYER = '4242';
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
const row = (patch: Partial<InventoryRow> = {}): InventoryRow => ({
  id: '77',
  inventoryType: 0,
  stack: 40,
  item: spice,
  restorable: true,
  ...patch,
});

/** In-memory vault with the same rules as the Redis script: idempotent by key, holds, lots. */
function memoryVault() {
  const steps = new Set<string>();
  const state = { sol: 0n, lots: new Map<string, { item: BankItem; qty: number; held: number }>() };
  const holds = new Map<string, { lot?: string; amount: bigint }>();
  const fail = (code: string) => Object.assign(new Error(code), { code });
  const apply = vi.fn(async (_owner: string, op: VaultOperation) => {
    if (steps.has(op.key)) return;
    if (op.type === 'credit_solaris') state.sol += op.amount;
    else if (op.type === 'reserve_solaris') {
      if (state.sol < op.amount) throw fail('INSUFFICIENT_FUNDS');
      state.sol -= op.amount;
      holds.set(op.holdId, { amount: op.amount });
    } else if (op.type === 'credit_item') {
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

function memoryIntents() {
  const rows = new Map<string, BankTransfer>();
  return {
    rows,
    port: {
      async create(intent: BankTransfer) {
        const existing = rows.get(intent.id);
        if (existing) return { intent: existing, created: false };
        rows.set(intent.id, intent);
        return { intent, created: true };
      },
      async get(ref: { id: string }) {
        return rows.get(ref.id) ?? null;
      },
      async transition(intent: BankTransfer, to: BankTransfer['state'], patch: Partial<BankTransfer> = {}) {
        const current = rows.get(intent.id);
        if (!current || current.state !== intent.state)
          throw Object.assign(new Error('moved'), { code: 'STATE_CONFLICT' });
        if (!canBankTransition(current.state, to)) throw new Error('bad transition');
        const next = { ...current, ...patch, state: to };
        rows.set(intent.id, next);
        return next;
      },
      async listOpen() {
        return [...rows.values()]
          .filter((r) => r.state !== 'completed' && r.state !== 'failed')
          .map((r) => ({ owner: r.owner, id: r.id }));
      },
      async forget() {},
    },
  };
}

function harness(game: Partial<GamePort> = {}) {
  const vault = memoryVault();
  const intents = memoryIntents();
  const audit = vi.fn();
  let now = 1_000;
  const port: GamePort = {
    solarisBalance: vi.fn(async () => 5_000n),
    adjustSolaris: vi.fn(async () => 'applied' as const),
    readRow: vi.fn(async () => row()),
    takeItem: vi.fn(async () => 'applied' as const),
    giveItem: vi.fn(async () => ({ outcome: 'applied' as const })),
    ...game,
  };
  const deps: BankDeps = {
    game: port,
    vault: { apply: vault.apply },
    intents: intents.port,
    now: () => now,
    audit,
    assertEnabled: () => undefined,
  };
  return { deps, vault, intents, game: port, audit, advance: (ms: number) => (now += ms) };
}

const base = { owner: OWNER, playerId: PLAYER };

describe('bank Solaris', () => {
  it('deposits: takes exactly the amount from the character, then credits the bank', async () => {
    const h = harness();
    const done = await startBankTransfer(h.deps, {
      ...base,
      kind: 'deposit',
      asset: 'solaris',
      amount: '1200',
      idempotencyKey: 'key-00000001',
    });
    expect(done.state).toBe('completed');
    expect(h.game.adjustSolaris).toHaveBeenCalledWith(PLAYER, -1200n, 3800n);
    expect(h.vault.state.sol).toBe(1200n);
  });

  it('refuses a deposit bigger than what the character carries, sending nothing', async () => {
    const h = harness();
    const done = await startBankTransfer(h.deps, {
      ...base,
      kind: 'deposit',
      asset: 'solaris',
      amount: '9000',
      idempotencyKey: 'key-00000002',
    });
    expect(done).toMatchObject({ state: 'failed', failureCode: 'INSUFFICIENT_GAME_BALANCE' });
    expect(h.game.adjustSolaris).not.toHaveBeenCalled();
  });

  it('withdraws only what the bank holds and returns the reservation when the Console refuses', async () => {
    const h = harness({ adjustSolaris: vi.fn(async () => 'rejected' as const) });
    h.vault.state.sol = 500n;
    const tooMuch = await startBankTransfer(h.deps, {
      ...base,
      kind: 'withdrawal',
      asset: 'solaris',
      amount: '600',
      idempotencyKey: 'key-00000003',
    });
    expect(tooMuch).toMatchObject({ state: 'failed', failureCode: 'INSUFFICIENT_BANK_FUNDS' });
    const refused = await startBankTransfer(h.deps, {
      ...base,
      kind: 'withdrawal',
      asset: 'solaris',
      amount: '300',
      idempotencyKey: 'key-00000004',
    });
    expect(refused).toMatchObject({ state: 'failed', failureCode: 'CONSOLE_REJECTED' });
    expect(h.vault.state.sol).toBe(500n);
  });

  it('parks an uncertain withdrawal with the Solaris still reserved and never resends it', async () => {
    const h = harness({ adjustSolaris: vi.fn(async () => 'uncertain' as const) });
    h.vault.state.sol = 500n;
    const input = {
      ...base,
      kind: 'withdrawal' as const,
      asset: 'solaris' as const,
      amount: '300',
      idempotencyKey: 'key-00000005',
    };
    const parked = await startBankTransfer(h.deps, input);
    expect(parked.state).toBe('needs_reconciliation');
    expect(h.vault.state.sol).toBe(200n);
    const replay = await startBankTransfer(h.deps, input);
    expect(replay.state).toBe('needs_reconciliation');
    h.advance(600_000);
    await recoverBankTransfers(h.deps);
    expect(h.game.adjustSolaris).toHaveBeenCalledTimes(1);
  });
});

describe('bank items', () => {
  it('deposits part of a stack into a shared lot, reading the row from the Console', async () => {
    const h = harness();
    const done = await startBankTransfer(h.deps, {
      ...base,
      kind: 'deposit',
      asset: 'item',
      rowId: '77',
      quantity: 15,
      idempotencyKey: 'key-00000010',
    });
    expect(done).toMatchObject({ state: 'completed', lot: 's:SpiceMelange:0', sourceRow: '77' });
    expect(h.game.takeItem).toHaveBeenCalledWith(PLAYER, expect.objectContaining({ id: '77' }), 15);
    expect(h.vault.state.lots.get('s:SpiceMelange:0')).toMatchObject({ qty: 15 });
  });

  it('keeps each piece of gear in its own lot with its wear and augments', async () => {
    const h = harness({ readRow: vi.fn(async () => row({ id: '9', stack: 1, item: knife })) });
    const done = await startBankTransfer(h.deps, {
      ...base,
      kind: 'deposit',
      asset: 'item',
      rowId: '9',
      quantity: 1,
      idempotencyKey: 'key-00000011',
    });
    expect(done.lot).toBe(lotFor(knife, done.id, OWNER));
    expect(done.lot).toMatch(/^g:[a-f0-9]{32}$/);
    expect(h.vault.state.lots.get(done.lot!)?.item).toEqual(knife);
  });

  it('gives gear deposited under the same request key by two members different lots', async () => {
    // Gear lots move between vaults in trades and the guild bank; a shared id would merge two pieces into copies.
    expect(lotFor(knife, 'bdep_same-key-01', 'member-1')).not.toBe(lotFor(knife, 'bdep_same-key-01', 'member-2'));
    expect(lotFor(knife, 'bdep_same-key-01', 'member-1')).toBe(lotFor(knife, 'bdep_same-key-01', 'member-1'));
    expect(lotFor(spice, 'bdep_a', 'member-1')).toBe(lotFor(spice, 'bdep_b', 'member-2'));
  });

  it('refuses a deposit into a full bank before anything is taken from the character', async () => {
    const h = harness();
    h.deps.vault.hasRoom = vi.fn(async () => false);
    await expect(
      startBankTransfer(h.deps, {
        ...base,
        kind: 'deposit',
        asset: 'item',
        rowId: '77',
        quantity: 5,
        idempotencyKey: 'key-00000012',
      }),
    ).rejects.toMatchObject({ code: 'VAULT_FULL' });
    expect(h.game.takeItem).not.toHaveBeenCalled();
    expect(h.intents.rows.size).toBe(0);
  });

  it('refuses worn gear, unknown augments and items that changed before the take', async () => {
    const worn = harness({ readRow: vi.fn(async () => row({ inventoryType: 1 })) });
    await expect(
      startBankTransfer(worn.deps, {
        ...base,
        kind: 'deposit',
        asset: 'item',
        rowId: '77',
        quantity: 1,
        idempotencyKey: 'key-00000012',
      }),
    ).rejects.toMatchObject({ code: 'ITEM_NOT_IN_BACKPACK' });
    const unknown = harness({ readRow: vi.fn(async () => row({ restorable: false, item: knife, stack: 1 })) });
    await expect(
      startBankTransfer(unknown.deps, {
        ...base,
        kind: 'deposit',
        asset: 'item',
        rowId: '77',
        quantity: 1,
        idempotencyKey: 'key-00000013',
      }),
    ).rejects.toMatchObject({ code: 'ITEM_NOT_RESTORABLE' });
    const reads = [row(), row({ stack: 3 })];
    const changed = harness({ readRow: vi.fn(async () => reads.shift() ?? null) });
    const done = await startBankTransfer(changed.deps, {
      ...base,
      kind: 'deposit',
      asset: 'item',
      rowId: '77',
      quantity: 10,
      idempotencyKey: 'key-00000014',
    });
    expect(done).toMatchObject({ state: 'failed', failureCode: 'ITEM_CHANGED' });
    expect(changed.game.takeItem).not.toHaveBeenCalled();
  });

  it('parks an uncertain take and credits nothing until an administrator decides', async () => {
    const h = harness({ takeItem: vi.fn(async () => 'uncertain' as const) });
    const parked = await startBankTransfer(h.deps, {
      ...base,
      kind: 'deposit',
      asset: 'item',
      rowId: '77',
      quantity: 40,
      idempotencyKey: 'key-00000015',
    });
    expect(parked.state).toBe('needs_reconciliation');
    expect(h.vault.state.lots.size).toBe(0);
    const resolved = await resolveBankTransfer(h.deps, {
      ref: { owner: OWNER, id: parked.id },
      outcome: 'completed',
      admin: 'admin-1',
      reason: 'Console shows the spice gone',
      expectedState: 'needs_reconciliation',
    });
    expect(resolved.state).toBe('completed');
    expect(h.vault.state.lots.get('s:SpiceMelange:0')?.qty).toBe(40);
    expect(h.game.takeItem).toHaveBeenCalledTimes(1);
  });

  it('withdraws from a lot, keeps a restore note and removes the emptied lot', async () => {
    const h = harness({
      giveItem: vi.fn(async () => ({ outcome: 'applied' as const, note: 'maximum durability is 100, was 90' })),
    });
    h.vault.state.lots.set('g:bdep_x', { item: knife, qty: 1, held: 0 });
    const done = await startBankTransfer(h.deps, {
      ...base,
      kind: 'withdrawal',
      asset: 'item',
      lot: 'g:bdep_x',
      item: knife,
      quantity: 1,
      idempotencyKey: 'key-00000016',
    });
    expect(done).toMatchObject({ state: 'completed', restoreNote: 'maximum durability is 100, was 90' });
    expect(h.game.giveItem).toHaveBeenCalledWith(PLAYER, knife, 1);
    expect(h.vault.state.lots.has('g:bdep_x')).toBe(false);
  });

  it('returns a failed item withdrawal to the bank', async () => {
    const h = harness({ giveItem: vi.fn(async () => ({ outcome: 'rejected' as const })) });
    h.vault.state.lots.set('s:SpiceMelange:0', { item: spice, qty: 50, held: 0 });
    const done = await startBankTransfer(h.deps, {
      ...base,
      kind: 'withdrawal',
      asset: 'item',
      lot: 's:SpiceMelange:0',
      item: spice,
      quantity: 20,
      idempotencyKey: 'key-00000017',
    });
    expect(done.state).toBe('failed');
    expect(h.vault.state.lots.get('s:SpiceMelange:0')).toMatchObject({ qty: 50, held: 0 });
  });

  it('rejects a reused key with different options', async () => {
    const h = harness();
    await startBankTransfer(h.deps, {
      ...base,
      kind: 'deposit',
      asset: 'item',
      rowId: '77',
      quantity: 5,
      idempotencyKey: 'key-00000018',
    });
    await expect(
      startBankTransfer(h.deps, {
        ...base,
        kind: 'deposit',
        asset: 'item',
        rowId: '77',
        quantity: 6,
        idempotencyKey: 'key-00000018',
      }),
    ).rejects.toMatchObject({ code: 'IDEMPOTENCY_CONFLICT' });
    expect(h.game.takeItem).toHaveBeenCalledTimes(1);
  });
});

describe('recovery', () => {
  it('finishes a confirmed transfer and parks one interrupted mid-send', async () => {
    const h = harness();
    const now = 1_000;
    h.intents.rows.set('bdep_a', {
      id: 'bdep_a',
      kind: 'deposit',
      owner: OWNER,
      playerId: PLAYER,
      asset: { type: 'solaris', amount: '70' },
      state: 'game_applied',
      createdAt: now,
      updatedAt: now,
    });
    h.intents.rows.set('bwd_b', {
      id: 'bwd_b',
      kind: 'withdrawal',
      owner: OWNER,
      playerId: PLAYER,
      asset: { type: 'item', item: spice, quantity: 2 },
      lot: 's:SpiceMelange:0',
      state: 'credit_sent',
      createdAt: now,
      updatedAt: now,
    });
    h.vault.holds.set('bwd_b', { lot: 's:SpiceMelange:0', amount: 2n });
    h.advance(600_000);
    const summary = await recoverBankTransfers(h.deps);
    expect(summary).toMatchObject({ finished: 1, parked: 1 });
    expect(h.vault.state.sol).toBe(70n);
    expect(h.intents.rows.get('bwd_b')?.state).toBe('needs_reconciliation');
    expect(h.game.giveItem).not.toHaveBeenCalled();
  });

  it('resumes a transfer a request left unsent only once the character is offline again', async () => {
    const offline = vi.fn(async () => false);
    const h = harness({ isOffline: offline });
    h.vault.state.sol = 500n;
    h.intents.rows.set('bwd_c', {
      id: 'bwd_c',
      kind: 'withdrawal',
      owner: OWNER,
      playerId: PLAYER,
      asset: { type: 'solaris', amount: '100' },
      state: 'created',
      createdAt: 1_000,
      updatedAt: 1_000,
    });
    h.advance(600_000);
    expect(await recoverBankTransfers(h.deps)).toMatchObject({ resumed: 0 });
    expect(h.game.adjustSolaris).not.toHaveBeenCalled();
    expect(h.intents.rows.get('bwd_c')?.state).toBe('created');

    offline.mockResolvedValue(true);
    expect(await recoverBankTransfers(h.deps)).toMatchObject({ resumed: 1 });
    expect(h.game.adjustSolaris).toHaveBeenCalledTimes(1);
    expect(h.intents.rows.get('bwd_c')?.state).toBe('completed');
  });
});

describe('simultaneous bank requests (#235)', () => {
  it('sends one game change when the same request arrives twice at once', async () => {
    const h = harness();
    const input = {
      ...base,
      kind: 'deposit' as const,
      asset: 'solaris' as const,
      amount: '1200',
      idempotencyKey: 'key-00000090',
    };
    await Promise.allSettled([startBankTransfer(h.deps, input), startBankTransfer(h.deps, input)]);
    expect(h.game.adjustSolaris).toHaveBeenCalledTimes(1);
    expect(h.vault.state.sol).toBe(1200n);
  });

  it('never spends the same Solaris twice across two withdrawals made at once', async () => {
    const h = harness();
    h.vault.state.sol = 500n;
    const withdraw = (idempotencyKey: string) =>
      startBankTransfer(h.deps, { ...base, kind: 'withdrawal', asset: 'solaris', amount: '400', idempotencyKey });
    const results = await Promise.all([withdraw('key-00000091'), withdraw('key-00000092')]);
    expect(results.map((done) => done.state).sort()).toEqual(['completed', 'failed']);
    expect(h.vault.state.sol).toBe(100n);
    expect(h.game.adjustSolaris).toHaveBeenCalledTimes(1);
  });
});
