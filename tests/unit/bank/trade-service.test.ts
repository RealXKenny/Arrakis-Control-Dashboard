import { describe, expect, it, vi } from 'vitest';
import {
  TRADE_TTL_MS,
  acceptTrade,
  answerTrade,
  cancelTrade,
  createTrade,
  findTradeByCode,
  recoverTrades,
  type TradeDeps,
  type TradePort,
  confirmLargeTrade,
} from '../../../src/features/bank/trades/service';
import { canTradeTransition, type Trade } from '../../../src/features/bank/trades/types';
import type { VaultOperation } from '../../../src/features/bank/transfers/service';
import type { BankItem } from '../../../src/features/bank/transfers/types';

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
const A = { owner: 'member-a', name: 'Paul' };
const B = { owner: 'member-b', name: 'Chani' };
const C = { owner: 'member-c', name: 'Stilgar' };
const SPICE = 's:SpiceMelange:0';
const KNIFE = 'g:bdep_knife0001';
const fail = (code: string) => Object.assign(new Error(code), { code });

type Vault = { sol: bigint; lots: Map<string, { item: BankItem; qty: number; held: number }>; lotCount: number };

/** In-memory vaults with the same rules as the Redis script: idempotent by key per owner, holds, lot limit. */
function memoryVaults(maxLots = 200) {
  const vaults = new Map<string, Vault>();
  const steps = new Set<string>();
  const holds = new Map<string, { lot?: string; amount: bigint }>();
  const of = (owner: string) => {
    if (!vaults.has(owner)) vaults.set(owner, { sol: 0n, lots: new Map(), lotCount: 0 });
    return vaults.get(owner)!;
  };
  let failNext: ((op: VaultOperation) => Error | null) | null = null;
  const apply = vi.fn(async (owner: string, op: VaultOperation) => {
    const injected = failNext?.(op);
    if (injected) {
      failNext = null;
      throw injected;
    }
    const v = of(owner);
    if (steps.has(`${owner}|${op.key}`)) return;
    if (op.type === 'credit_solaris') v.sol += op.amount;
    else if (op.type === 'reserve_solaris') {
      if (holds.has(`${owner}|${op.holdId}`)) return;
      if (v.sol < op.amount) throw fail('INSUFFICIENT_FUNDS');
      v.sol -= op.amount;
      holds.set(`${owner}|${op.holdId}`, { amount: op.amount });
    } else if (op.type === 'credit_item') {
      if (!v.lots.has(op.lot)) {
        if (v.lotCount >= maxLots + (op.allowance ?? 0)) throw fail('VAULT_FULL');
        v.lots.set(op.lot, { item: op.item, qty: 0, held: 0 });
        v.lotCount += 1;
      }
      v.lots.get(op.lot)!.qty += op.quantity;
    } else if (op.type === 'reserve_item') {
      if (holds.has(`${owner}|${op.holdId}`)) return;
      const lot = v.lots.get(op.lot);
      if (!lot) throw fail('LOT_NOT_FOUND');
      if (lot.qty < op.quantity) throw fail('INSUFFICIENT_FUNDS');
      lot.qty -= op.quantity;
      lot.held += op.quantity;
      holds.set(`${owner}|${op.holdId}`, { lot: op.lot, amount: BigInt(op.quantity) });
    } else {
      const held = holds.get(`${owner}|${op.holdId}`);
      if (!held) throw fail('HOLD_NOT_FOUND');
      holds.delete(`${owner}|${op.holdId}`);
      if (!held.lot) {
        if (op.type === 'release') v.sol += held.amount;
      } else {
        const lot = v.lots.get(held.lot)!;
        lot.held -= Number(held.amount);
        if (op.type === 'release') lot.qty += Number(held.amount);
        if (lot.qty === 0 && lot.held === 0) {
          v.lots.delete(held.lot);
          v.lotCount -= 1;
        }
      }
    }
    steps.add(`${owner}|${op.key}`);
  });
  const units = (owner: string, lot: string) => of(owner).lots.get(lot)?.qty ?? 0;
  return {
    apply,
    of,
    holds,
    units,
    seed(owner: string, sol: bigint, lots: Array<[string, BankItem, number]> = []) {
      const v = of(owner);
      v.sol = sol;
      for (const [id, item, qty] of lots) {
        v.lots.set(id, { item, qty, held: 0 });
        v.lotCount += 1;
      }
    },
    failOnce(match: (op: VaultOperation) => Error | null) {
      failNext = match;
    },
  };
}

/** In-memory trade store with the Redis store's rules: rev compare-and-set, codes only while unfinished. */
function memoryTrades(): TradePort & { all: Map<string, Trade> } {
  const all = new Map<string, Trade>();
  const codes = new Map<string, string>();
  const lists = new Map<string, string[]>();
  const list = (owner: string, id: string) =>
    lists.set(owner, [id, ...(lists.get(owner) ?? []).filter((x) => x !== id)]);
  const port: TradePort & { all: Map<string, Trade> } = {
    all,
    async create(trade) {
      const existing = all.get(trade.id);
      if (existing) return { trade: structuredClone(existing), created: false };
      if (codes.has(trade.code)) throw fail('CODE_TAKEN');
      codes.set(trade.code, trade.id);
      all.set(trade.id, structuredClone(trade));
      list(trade.proposer.owner, trade.id);
      return { trade, created: true };
    },
    async get(id) {
      const trade = all.get(id);
      return trade ? structuredClone(trade) : null;
    },
    async idForCode(code) {
      return codes.get(code) ?? null;
    },
    async save(trade, to, patch = {}, options = {}) {
      const current = all.get(trade.id);
      if (!current) throw fail('TRADE_NOT_FOUND');
      if (current.rev !== trade.rev) throw fail('STATE_CONFLICT');
      const next = JSON.parse(JSON.stringify({ ...trade, ...patch, state: to, rev: trade.rev + 1 })) as Trade;
      all.set(trade.id, next);
      if (to === 'completed' || to === 'cancelled') codes.delete(trade.code);
      if (options.addPartner && next.partner) list(next.partner.owner, trade.id);
      return structuredClone(next);
    },
    async listOpen() {
      return [...all.values()].filter((t) => t.state !== 'completed' && t.state !== 'cancelled').map((t) => t.id);
    },
    async listFor(owner) {
      return (lists.get(owner) ?? [])
        .map((id) => all.get(id)!)
        .filter((t) => t.proposer.owner === owner || t.partner?.owner === owner)
        .map((t) => structuredClone(t));
    },
  };
  return port;
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let codeSeq = 0;
function harness(maxLots = 200) {
  const vault = memoryVaults(maxLots);
  const trades = memoryTrades();
  let now = 1_000_000;
  const deps: TradeDeps = {
    vault: { apply: vault.apply },
    trades,
    readLot: async (owner, lot) => vault.of(owner).lots.get(lot)?.item ?? null,
    now: () => now,
    newCode: () => {
      let n = codeSeq++;
      let code = '';
      for (let i = 0; i < 8; i += 1, n = Math.floor(n / ALPHABET.length)) code += ALPHABET[n % ALPHABET.length];
      return code;
    },
    audit: vi.fn(),
    assertEnabled: () => undefined,
  };
  return { deps, vault, trades, advance: (ms: number) => (now += ms) };
}

let keySeq = 0;
const newId = () => `tr_${(keySeq++).toString(16).padStart(32, '0')}`;

async function openTrade(
  h: ReturnType<typeof harness>,
  offer = { solaris: '500', items: [{ lot: SPICE, quantity: 10 }] },
) {
  return createTrade(h.deps, { id: newId(), proposer: A, offer });
}

describe('bank trades', () => {
  it('moves both sides between the banks once both members confirm', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n, [[SPICE, spice, 40]]);
    h.vault.seed(B.owner, 0n, [[KNIFE, knife, 1]]);
    const open = await openTrade(h);
    expect(open.state).toBe('open');
    // Reserved in A's bank, so it cannot be withdrawn or offered twice.
    expect(h.vault.of(A.owner).sol).toBe(500n);
    expect(h.vault.units(A.owner, SPICE)).toBe(30);

    const seen = await findTradeByCode(h.deps, B.owner, open.code.toLowerCase());
    const answered = await answerTrade(h.deps, {
      code: open.code,
      partner: B,
      offer: { solaris: '0', items: [{ lot: KNIFE, quantity: 1 }] },
      expectedRev: seen.rev,
    });
    expect(answered.state).toBe('answered');
    expect(h.vault.units(B.owner, KNIFE)).toBe(0);

    const done = await acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: answered.rev });
    expect(done.state).toBe('completed');
    expect(h.vault.of(A.owner).sol).toBe(500n);
    expect(h.vault.units(A.owner, SPICE)).toBe(30);
    expect(h.vault.of(A.owner).lots.get(KNIFE)?.item).toEqual(knife);
    expect(h.vault.of(B.owner).sol).toBe(500n);
    expect(h.vault.units(B.owner, SPICE)).toBe(10);
    expect(h.vault.of(B.owner).lots.has(KNIFE)).toBe(false);
    expect(h.vault.holds.size).toBe(0);
    // The code stops working once the trade is finished.
    await expect(findTradeByCode(h.deps, C.owner, open.code)).rejects.toMatchObject({ code: 'TRADE_NOT_FOUND' });
  });

  it('refuses to offer more than is free in the bank and leaves nothing reserved', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n, [[SPICE, spice, 40]]);
    await openTrade(h);
    await expect(openTrade(h, { solaris: '600', items: [] })).rejects.toMatchObject({
      code: 'INSUFFICIENT_BANK_FUNDS',
    });
    expect(h.vault.of(A.owner).sol).toBe(500n);
    expect([...h.trades.all.values()].map((t) => t.state).sort()).toEqual(['cancelled', 'open']);
  });

  it('takes item descriptions from the giver’s own bank and gear one piece at a time', async () => {
    const h = harness();
    h.vault.seed(A.owner, 0n, [[KNIFE, knife, 1]]);
    await expect(openTrade(h, { solaris: '0', items: [{ lot: KNIFE, quantity: 2 }] })).rejects.toMatchObject({
      code: 'INVALID_REQUEST',
    });
    await expect(openTrade(h, { solaris: '0', items: [{ lot: SPICE, quantity: 1 }] })).rejects.toMatchObject({
      code: 'LOT_NOT_FOUND',
    });
    await expect(
      openTrade(h, {
        solaris: '0',
        items: [
          { lot: KNIFE, quantity: 1 },
          { lot: KNIFE, quantity: 1 },
        ],
      }),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
  });

  it('returns the same trade for a retried proposal', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n);
    const id = newId();
    const first = await createTrade(h.deps, { id, proposer: A, offer: { solaris: '100', items: [] } });
    const again = await createTrade(h.deps, { id, proposer: A, offer: { solaris: '100', items: [] } });
    expect(again.id).toBe(first.id);
    expect(h.vault.of(A.owner).sol).toBe(900n);
  });

  it('does not let a member answer their own trade or guess codes', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n);
    const open = await openTrade(h, { solaris: '100', items: [] });
    await expect(findTradeByCode(h.deps, A.owner, open.code)).rejects.toMatchObject({ code: 'TRADE_OWN' });
    await expect(findTradeByCode(h.deps, B.owner, 'ZZZZZZZZ')).rejects.toMatchObject({ code: 'TRADE_NOT_FOUND' });
    await expect(findTradeByCode(h.deps, B.owner, 'not a code')).rejects.toMatchObject({ code: 'TRADE_NOT_FOUND' });
  });

  it('accepts only the revision the proposer reviewed', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n);
    h.vault.seed(B.owner, 50n);
    const open = await openTrade(h, { solaris: '100', items: [] });
    const answered = await answerTrade(h.deps, {
      code: open.code,
      partner: B,
      offer: { solaris: '50', items: [] },
      expectedRev: open.rev,
    });
    await expect(
      acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: answered.rev - 1 }),
    ).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
    // Only the proposer accepts.
    await expect(acceptTrade(h.deps, { owner: B.owner, id: open.id, expectedRev: answered.rev })).rejects.toMatchObject(
      { code: 'TRADE_NOT_FOUND' },
    );
    // A stranger cannot see or touch it.
    await expect(cancelTrade(h.deps, { owner: C.owner, id: open.id })).rejects.toMatchObject({
      code: 'TRADE_NOT_FOUND',
    });
  });

  it('gives everything back when either side cancels', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n, [[SPICE, spice, 40]]);
    h.vault.seed(B.owner, 0n, [[KNIFE, knife, 1]]);
    const open = await openTrade(h);
    await answerTrade(h.deps, {
      code: open.code,
      partner: B,
      offer: { solaris: '0', items: [{ lot: KNIFE, quantity: 1 }] },
      expectedRev: open.rev,
    });
    const cancelled = await cancelTrade(h.deps, { owner: B.owner, id: open.id });
    expect(cancelled).toMatchObject({ state: 'cancelled', cancelledBy: 'partner' });
    expect(h.vault.of(A.owner).sol).toBe(1000n);
    expect(h.vault.units(A.owner, SPICE)).toBe(40);
    expect(h.vault.units(B.owner, KNIFE)).toBe(1);
    expect(h.vault.holds.size).toBe(0);
    // Cancelling twice is harmless.
    expect((await cancelTrade(h.deps, { owner: A.owner, id: open.id })).state).toBe('cancelled');
  });

  it('lets only the proposer cancel before an answer, and returns the reservation', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n);
    const open = await openTrade(h, { solaris: '300', items: [] });
    expect((await cancelTrade(h.deps, { owner: A.owner, id: open.id })).cancelledBy).toBe('proposer');
    expect(h.vault.of(A.owner).sol).toBe(1000n);
  });

  it('reopens the trade when the partner cannot cover their side', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n);
    h.vault.seed(B.owner, 10n);
    const open = await openTrade(h, { solaris: '100', items: [] });
    await expect(
      answerTrade(h.deps, { code: open.code, partner: B, offer: { solaris: '50', items: [] }, expectedRev: open.rev }),
    ).rejects.toMatchObject({ code: 'INSUFFICIENT_BANK_FUNDS' });
    const again = await findTradeByCode(h.deps, C.owner, open.code);
    expect(again).toMatchObject({ state: 'open', partner: null });
    expect(h.vault.of(B.owner).sol).toBe(10n);
  });

  it('refuses a trade with nothing on either side', async () => {
    const h = harness();
    const open = await openTrade(h, { solaris: '0', items: [] });
    await expect(
      answerTrade(h.deps, { code: open.code, partner: B, offer: { solaris: '0', items: [] }, expectedRev: open.rev }),
    ).rejects.toMatchObject({ code: 'TRADE_EMPTY' });
  });

  it('finishes an interrupted settlement exactly once from the sweep', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n, [[SPICE, spice, 40]]);
    h.vault.seed(B.owner, 200n);
    const open = await openTrade(h);
    const answered = await answerTrade(h.deps, {
      code: open.code,
      partner: B,
      offer: { solaris: '200', items: [] },
      expectedRev: open.rev,
    });
    // The process dies right after crediting B's spice, before A's reservation is spent.
    h.vault.failOnce((op) => (op.type === 'finalize' && op.holdId.endsWith(':a:0') ? new Error('crash') : null));
    await expect(acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: answered.rev })).rejects.toThrow(
      'crash',
    );
    expect(h.trades.all.get(open.id)?.state).toBe('settling');
    expect(await recoverTrades(h.deps)).toMatchObject({ settled: 1 });
    expect(await recoverTrades(h.deps)).toMatchObject({ settled: 0 });
    expect(h.vault.units(B.owner, SPICE)).toBe(10);
    expect(h.vault.units(A.owner, SPICE)).toBe(30);
    expect(h.vault.of(A.owner).sol).toBe(700n);
    expect(h.vault.of(B.owner).sol).toBe(500n);
    expect(h.vault.holds.size).toBe(0);
  });

  it('waits for room in a full bank instead of losing or duplicating anything', async () => {
    const h = harness(1);
    h.vault.seed(A.owner, 0n, [[KNIFE, knife, 1]]);
    // B's bank is over its limit plus the trade allowance.
    h.vault.seed(
      B.owner,
      100n,
      Array.from(
        { length: 30 },
        (_, i) => [`s:Junk${i}:0`, { ...spice, templateId: `Junk${i}` }, 1] as [string, BankItem, number],
      ),
    );
    const open = await openTrade(h, { solaris: '0', items: [{ lot: KNIFE, quantity: 1 }] });
    const answered = await answerTrade(h.deps, {
      code: open.code,
      partner: B,
      offer: { solaris: '100', items: [] },
      expectedRev: open.rev,
    });
    const waiting = await acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: answered.rev });
    expect(waiting).toMatchObject({ state: 'settling', waitingOn: 'VAULT_FULL' });
    expect(h.vault.of(B.owner).lots.has(KNIFE)).toBe(false);
    for (let i = 0; i < 15; i += 1) h.vault.of(B.owner).lots.delete(`s:Junk${i}:0`);
    h.vault.of(B.owner).lotCount -= 15;
    expect(await recoverTrades(h.deps)).toMatchObject({ settled: 1 });
    expect(h.vault.units(B.owner, KNIFE)).toBe(1);
    expect(h.vault.of(A.owner).lots.has(KNIFE)).toBe(false);
    expect(h.vault.of(A.owner).sol).toBe(100n);
  });

  it('expires unanswered and unaccepted trades and returns everything', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n);
    h.vault.seed(B.owner, 100n);
    const first = await openTrade(h, { solaris: '100', items: [] });
    const second = await openTrade(h, { solaris: '200', items: [] });
    await answerTrade(h.deps, {
      code: second.code,
      partner: B,
      offer: { solaris: '100', items: [] },
      expectedRev: second.rev,
    });
    h.advance(TRADE_TTL_MS + 1);
    expect(await recoverTrades(h.deps)).toMatchObject({ cancelled: 2 });
    expect(h.trades.all.get(first.id)).toMatchObject({ state: 'cancelled', cancelledBy: 'expired' });
    expect(h.trades.all.get(second.id)).toMatchObject({ state: 'cancelled', cancelledBy: 'expired' });
    expect(h.vault.of(A.owner).sol).toBe(1000n);
    expect(h.vault.of(B.owner).sol).toBe(100n);
  });

  it('reopens a trade whose answer was abandoned, and a late answer cannot land', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n);
    h.vault.seed(B.owner, 100n);
    const open = await openTrade(h, { solaris: '100', items: [] });
    // B's request dies after claiming the trade and reserving, before finishing.
    const claimed = await h.trades.save(
      open,
      'answering',
      { partner: B, take: { solaris: '100', items: [] }, attempt: 1 },
      { addPartner: true },
    );
    await h.deps.vault.apply(B.owner, {
      type: 'reserve_solaris',
      key: `t:${open.id}:b1:reserve:s`,
      holdId: `t:${open.id}:b1:s`,
      amount: 100n,
    });
    h.advance(120_000);
    expect(await recoverTrades(h.deps)).toMatchObject({ reopened: 1 });
    expect(h.vault.of(B.owner).sol).toBe(100n);
    await expect(h.trades.save(claimed, 'answered')).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
    // Another member can answer now, with fresh reservations.
    const reopened = await findTradeByCode(h.deps, C.owner, open.code);
    h.vault.seed(C.owner, 5n);
    const answered = await answerTrade(h.deps, {
      code: open.code,
      partner: C,
      offer: { solaris: '5', items: [] },
      expectedRev: reopened.rev,
    });
    expect(answered).toMatchObject({ state: 'answered', attempt: 2, partner: C });
  });

  it('cancels a proposal left half-reserved by a request that died', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n);
    await h.trades.create({
      id: newId(),
      code: 'HALFDONE',
      rev: 1,
      proposer: A,
      give: { solaris: '100', items: [] },
      partner: null,
      take: null,
      attempt: 0,
      state: 'offering',
      createdAt: 0,
      updatedAt: 0,
      expiresAt: TRADE_TTL_MS,
    });
    const [id] = [...h.trades.all.keys()];
    await h.deps.vault.apply(A.owner, {
      type: 'reserve_solaris',
      key: `t:${id}:a:reserve:s`,
      holdId: `t:${id}:a:s`,
      amount: 100n,
    });
    expect(h.vault.of(A.owner).sol).toBe(900n);
    expect(await recoverTrades(h.deps)).toMatchObject({ cancelled: 1 });
    expect(h.vault.of(A.owner).sol).toBe(1000n);
  });

  it('uses reservation names a bank transfer id can never take', async () => {
    const h = harness();
    h.vault.seed(A.owner, 1000n);
    await openTrade(h, { solaris: '100', items: [] });
    const holdIds = h.vault.apply.mock.calls.map(([, op]) => ('holdId' in op ? op.holdId : op.key));
    // Bank transfer ids are `bdep_`/`bwd_` + [A-Za-z0-9_.-]: never a colon.
    for (const id of holdIds) expect(id).toMatch(/^t:tr_[a-f0-9]{32}:/);
  });

  describe('large trades (#168)', () => {
    async function answeredLarge(threshold: string | null) {
      const h = harness();
      h.deps.largeTradeThreshold = async () => threshold;
      h.vault.seed(A.owner, 1000n, [[SPICE, spice, 40]]);
      h.vault.seed(B.owner, 300n, [[KNIFE, knife, 1]]);
      const open = await openTrade(h);
      const answered = await answerTrade(h.deps, {
        code: open.code,
        partner: B,
        offer: { solaris: '300', items: [{ lot: KNIFE, quantity: 1 }] },
        expectedRev: open.rev,
      });
      return { h, open, answered };
    }

    it('leaves trades below the threshold, or with no threshold, as before', async () => {
      for (const threshold of [null, '801']) {
        const { h, open, answered } = await answeredLarge(threshold);
        expect(answered.large).toBeUndefined();
        const done = await acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: answered.rev });
        expect(done.state).toBe('completed');
      }
    });

    it('needs the partner’s second confirmation, then the proposer’s, counting Solaris on both sides', async () => {
      // 500 offered + 300 answered = 800 reaches the threshold exactly.
      const { h, open, answered } = await answeredLarge('800');
      expect(answered.large).toEqual({ threshold: '800' });
      await expect(
        acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: answered.rev, confirmLarge: true }),
      ).rejects.toMatchObject({ code: 'TRADE_AWAITING_CONFIRMATION' });
      // Only the partner confirms, and only the revision they saw.
      await expect(
        confirmLargeTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: answered.rev }),
      ).rejects.toMatchObject({ code: 'TRADE_NOT_FOUND' });
      await expect(confirmLargeTrade(h.deps, { owner: B.owner, id: open.id, expectedRev: 1 })).rejects.toMatchObject({
        code: 'STATE_CONFLICT',
      });
      const confirmed = await confirmLargeTrade(h.deps, { owner: B.owner, id: open.id, expectedRev: answered.rev });
      expect(confirmed.state).toBe('answered');
      expect(confirmed.rev).toBe(answered.rev + 1);
      expect(confirmed.large?.partnerConfirmedAt).toEqual(expect.any(Number));
      // Repeating it changes nothing.
      expect((await confirmLargeTrade(h.deps, { owner: B.owner, id: open.id, expectedRev: answered.rev })).rev).toBe(
        confirmed.rev,
      );
      // The proposer's plain accept is not enough, and the old revision is refused.
      await expect(
        acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: confirmed.rev }),
      ).rejects.toMatchObject({ code: 'TRADE_CONFIRM_REQUIRED' });
      await expect(
        acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: answered.rev, confirmLarge: true }),
      ).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
      const done = await acceptTrade(h.deps, {
        owner: A.owner,
        id: open.id,
        expectedRev: confirmed.rev,
        confirmLarge: true,
      });
      expect(done.state).toBe('completed');
      expect(h.vault.of(B.owner).sol).toBe(500n);
      const events = vi.mocked(h.deps.audit).mock.calls.map(([event]) => event);
      expect(
        events.filter((event) => event.event === 'bank.trade.large_confirmed').map((event) => event.data?.role),
      ).toEqual(['partner', 'proposer']);
    });

    it('keeps the threshold a trade was answered under, and forgets it when the answer is undone', async () => {
      const { h, open, answered } = await answeredLarge('800');
      h.deps.largeTradeThreshold = async () => null;
      expect((await h.trades.get(open.id))?.large).toEqual({ threshold: '800' });
      await expect(
        acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: answered.rev, confirmLarge: true }),
      ).rejects.toMatchObject({ code: 'TRADE_AWAITING_CONFIRMATION' });
      const cancelled = await cancelTrade(h.deps, { owner: B.owner, id: open.id });
      expect(cancelled.state).toBe('cancelled');
    });

    it('can still be cancelled by either side while waiting for confirmations', async () => {
      const { h, open, answered } = await answeredLarge('1');
      await confirmLargeTrade(h.deps, { owner: B.owner, id: open.id, expectedRev: answered.rev });
      expect((await cancelTrade(h.deps, { owner: A.owner, id: open.id })).state).toBe('cancelled');
      expect(h.vault.of(A.owner).sol).toBe(1000n);
      expect(h.vault.of(B.owner).sol).toBe(300n);
    });
  });

  it('only allows the documented state changes', () => {
    expect(canTradeTransition('open', 'settling')).toBe(false);
    expect(canTradeTransition('answered', 'settling')).toBe(true);
    expect(canTradeTransition('settling', 'cancelling')).toBe(false);
    expect(canTradeTransition('completed', 'cancelling')).toBe(false);
  });
});

describe('simultaneous trade requests (#235)', () => {
  async function answered(h: ReturnType<typeof harness>) {
    h.vault.seed(A.owner, 1000n);
    h.vault.seed(B.owner, 300n);
    const open = await openTrade(h, { solaris: '500', items: [] });
    const reply = await answerTrade(h.deps, {
      code: open.code,
      partner: B,
      offer: { solaris: '100', items: [] },
      expectedRev: (await findTradeByCode(h.deps, B.owner, open.code)).rev,
    });
    return { open, reply };
  }

  it('pays each side once when the trade is accepted twice at once', async () => {
    const h = harness();
    const { open, reply } = await answered(h);
    const accept = () => acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: reply.rev });
    await Promise.allSettled([accept(), accept()]);
    expect(h.vault.of(A.owner).sol).toBe(600n);
    expect(h.vault.of(B.owner).sol).toBe(700n);
    expect(h.vault.holds.size).toBe(0);
  });

  it('never both settles and cancels when accept and cancel arrive together', async () => {
    const h = harness();
    const { open, reply } = await answered(h);
    await Promise.allSettled([
      acceptTrade(h.deps, { owner: A.owner, id: open.id, expectedRev: reply.rev }),
      cancelTrade(h.deps, { owner: B.owner, id: open.id }),
    ]);
    // Whichever won, no Solaris was created or lost and nothing stays reserved.
    expect(h.vault.of(A.owner).sol + h.vault.of(B.owner).sol).toBe(1300n);
    expect(h.vault.holds.size).toBe(0);
    expect(['completed', 'cancelled']).toContain(h.trades.all.get(open.id)!.state);
  });
});
