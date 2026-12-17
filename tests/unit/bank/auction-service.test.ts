import { describe, expect, it, vi } from 'vitest';
import {
  MAX_ACTIVE_AUCTIONS,
  MIN_DURATION_MS,
  createAuction,
  nextMinimumBid,
  placeBid,
  tickAuctions,
  withdrawAuction,
  type AuctionDeps,
  type AuctionPort,
} from '../../../src/features/bank/auctions/service';
import { canAuctionTransition, type Auction } from '../../../src/features/bank/auctions/types';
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

/** In-memory auction store with the Redis store's rules: rev compare-and-set, owner lists, open set. */
function memoryAuctions(): AuctionPort & { all: Map<string, Auction> } {
  const all = new Map<string, Auction>();
  const lists = new Map<string, string[]>();
  const list = (owner: string, id: string) =>
    lists.set(owner, [id, ...(lists.get(owner) ?? []).filter((x) => x !== id)]);
  return {
    all,
    async create(auction) {
      const existing = all.get(auction.id);
      if (existing) return { auction: structuredClone(existing), created: false };
      all.set(auction.id, structuredClone(auction));
      list(auction.seller.owner, auction.id);
      return { auction, created: true };
    },
    async get(id) {
      const auction = all.get(id);
      return auction ? structuredClone(auction) : null;
    },
    async save(auction, to, patch = {}, options = {}) {
      const current = all.get(auction.id);
      if (!current) throw fail('AUCTION_NOT_FOUND');
      if (current.rev !== auction.rev) throw fail('STATE_CONFLICT');
      const next = JSON.parse(JSON.stringify({ ...auction, ...patch, state: to, rev: auction.rev + 1 })) as Auction;
      all.set(auction.id, next);
      if (options.listFor) list(options.listFor, auction.id);
      return structuredClone(next);
    },
    async listOpen() {
      return [...all.values()].filter((a) => a.state !== 'sold' && a.state !== 'closed').map((a) => a.id);
    },
    async listFor(owner) {
      return (lists.get(owner) ?? []).map((id) => structuredClone(all.get(id)!));
    },
  };
}

const HOUR = 3_600_000;
let idSeq = 0;
const nextId = () => `au_${(++idSeq).toString(16).padStart(32, '0')}`;

function harness() {
  const vault = memoryVaults();
  const auctions = memoryAuctions();
  let now = 1_000_000;
  let nonce = 0;
  const audit = vi.fn();
  const deps: AuctionDeps = {
    vault: { apply: vault.apply } as unknown as AuctionDeps['vault'],
    auctions,
    readLot: async (owner, lot) => vault.of(owner).lots.get(lot)?.item ?? null,
    now: () => now,
    nonce: () => (++nonce).toString(16),
    audit,
    assertEnabled: () => undefined,
  };
  vault.seed(A.owner, 0n, [
    [SPICE, spice, 50],
    [KNIFE, knife, 1],
  ]);
  vault.seed(B.owner, 10_000n);
  vault.seed(C.owner, 10_000n);
  const list = (listing: Partial<Parameters<typeof createAuction>[1]['listing']> = {}) =>
    createAuction(deps, {
      id: nextId(),
      seller: A,
      listing: { lot: KNIFE, quantity: 1, minBid: '1000', durationMs: 24 * HOUR, ...listing },
    });
  return {
    deps,
    vault,
    auctions,
    audit,
    list,
    advance: (ms: number) => (now += ms),
    heldSol: () => [...vault.holds.values()],
  };
}

describe('bank auctions (#147)', () => {
  it('only moves forward through its states', () => {
    expect(canAuctionTransition('listing', 'open')).toBe(true);
    expect(canAuctionTransition('open', 'open')).toBe(true);
    expect(canAuctionTransition('sold', 'open')).toBe(false);
    expect(canAuctionTransition('closed', 'closing')).toBe(false);
    expect(canAuctionTransition('settling', 'closing')).toBe(false);
  });

  it('asks for the minimum first, then 5% more (at least 1 Solaris)', () => {
    expect(nextMinimumBid({ bid: null, minBid: '1000' })).toBe(1000n);
    const bid = (amount: string) => ({ bidder: B, amount, seq: 1, hold: 'h', at: 0 });
    expect(nextMinimumBid({ bid: bid('1000'), minBid: '1' })).toBe(1050n);
    expect(nextMinimumBid({ bid: bid('1'), minBid: '1' })).toBe(2n);
    expect(nextMinimumBid({ bid: bid('1001'), minBid: '1' })).toBe(1052n);
  });

  it('reserves the listed item so it cannot be withdrawn or listed twice, and the request is idempotent', async () => {
    const h = harness();
    const auction = await h.list();
    expect(auction.state).toBe('open');
    expect(h.vault.units(A.owner, KNIFE)).toBe(0);
    expect(auction.item).toEqual(knife);
    const again = await createAuction(h.deps, {
      id: auction.id,
      seller: A,
      listing: { lot: KNIFE, quantity: 1, minBid: '1000', durationMs: 24 * HOUR },
    });
    expect(again.id).toBe(auction.id);
    await expect(h.list()).rejects.toMatchObject({ code: 'INSUFFICIENT_BANK_FUNDS' });
  });

  it('refuses bad listings', async () => {
    const h = harness();
    await expect(h.list({ durationMs: MIN_DURATION_MS - 1 })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    await expect(h.list({ quantity: 2 })).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    await expect(h.list({ minBid: '0' })).rejects.toBeTruthy();
    await expect(h.list({ lot: 's:Nothing:0' })).rejects.toMatchObject({ code: 'LOT_NOT_FOUND' });
    for (let i = 0; i < MAX_ACTIVE_AUCTIONS; i += 1) await h.list({ lot: SPICE, quantity: 1 });
    await expect(h.list({ lot: SPICE, quantity: 1 })).rejects.toMatchObject({ code: 'TOO_MANY_AUCTIONS' });
  });

  it('holds each bid until it is beaten, then gives it back', async () => {
    const h = harness();
    const auction = await h.list();
    await expect(
      placeBid(h.deps, { id: auction.id, bidder: A, amount: '5000', expectedRev: auction.rev }),
    ).rejects.toMatchObject({ code: 'AUCTION_OWN' });
    await expect(
      placeBid(h.deps, { id: auction.id, bidder: B, amount: '999', expectedRev: auction.rev }),
    ).rejects.toMatchObject({ code: 'BID_TOO_LOW' });
    const first = await placeBid(h.deps, { id: auction.id, bidder: B, amount: '1000', expectedRev: auction.rev });
    expect(h.vault.of(B.owner).sol).toBe(9_000n);
    await expect(
      placeBid(h.deps, { id: auction.id, bidder: C, amount: '1049', expectedRev: first.rev }),
    ).rejects.toMatchObject({ code: 'BID_TOO_LOW' });
    await expect(
      placeBid(h.deps, { id: auction.id, bidder: C, amount: '2000', expectedRev: auction.rev }),
    ).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
    const second = await placeBid(h.deps, { id: auction.id, bidder: C, amount: '2000', expectedRev: first.rev });
    expect(h.vault.of(B.owner).sol).toBe(10_000n);
    expect(h.vault.of(C.owner).sol).toBe(8_000n);
    expect(second.bid?.bidder.owner).toBe(C.owner);
    expect((await h.auctions.listFor(B.owner)).map((a) => a.id)).toContain(auction.id);
  });

  it('refuses a bid it cannot fund and a bid after the end', async () => {
    const h = harness();
    const auction = await h.list();
    await expect(
      placeBid(h.deps, { id: auction.id, bidder: B, amount: '20000', expectedRev: auction.rev }),
    ).rejects.toMatchObject({ code: 'INSUFFICIENT_BANK_FUNDS' });
    h.advance(24 * HOUR);
    await expect(
      placeBid(h.deps, { id: auction.id, bidder: B, amount: '1000', expectedRev: auction.rev }),
    ).rejects.toMatchObject({ code: 'AUCTION_ENDED' });
    expect(h.vault.of(B.owner).sol).toBe(10_000n);
  });

  it('gives a racing bid its reservation back when another bid was recorded first', async () => {
    const h = harness();
    const auction = await h.list();
    // Both read the same revision; B lands first, C's compare-and-set fails after C reserved.
    await placeBid(h.deps, { id: auction.id, bidder: B, amount: '1000', expectedRev: auction.rev });
    const stale = { ...auction };
    h.auctions.get = vi
      .fn()
      .mockResolvedValueOnce(stale)
      .mockImplementation((id: string) => Promise.resolve(structuredClone(h.auctions.all.get(id)!)));
    await expect(
      placeBid(h.deps, { id: auction.id, bidder: C, amount: '1500', expectedRev: auction.rev }),
    ).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
    expect(h.vault.of(C.owner).sol).toBe(10_000n);
    expect(h.vault.of(B.owner).sol).toBe(9_000n);
  });

  it('two requests from the same member racing never strip the recorded bid of its funds', async () => {
    const h = harness();
    const auction = await h.list();
    const stale = structuredClone(h.auctions.all.get(auction.id)!);
    await placeBid(h.deps, { id: auction.id, bidder: B, amount: '1000', expectedRev: auction.rev });
    h.auctions.get = vi
      .fn()
      .mockResolvedValueOnce(stale)
      .mockImplementation((id: string) => Promise.resolve(structuredClone(h.auctions.all.get(id)!)));
    await expect(
      placeBid(h.deps, { id: auction.id, bidder: B, amount: '1000', expectedRev: auction.rev }),
    ).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
    expect(h.vault.of(B.owner).sol).toBe(9_000n);
    h.advance(24 * HOUR);
    await tickAuctions(h.deps);
    expect(h.auctions.all.get(auction.id)!.state).toBe('sold');
    expect(h.vault.of(A.owner).sol).toBe(1_000n);
  });

  it('ends on time: the winner gets the item, the seller the Solaris, beaten bids go back, all recorded for both', async () => {
    const h = harness();
    const auction = await h.list();
    const one = await placeBid(h.deps, { id: auction.id, bidder: B, amount: '1000', expectedRev: auction.rev });
    await placeBid(h.deps, { id: auction.id, bidder: C, amount: '3000', expectedRev: one.rev });
    expect((await tickAuctions(h.deps)).sold).toBe(0);
    h.advance(24 * HOUR);
    expect(await tickAuctions(h.deps)).toMatchObject({ sold: 1, failed: 0 });
    expect(h.vault.units(C.owner, KNIFE)).toBe(1);
    expect(h.vault.of(C.owner).lots.get(KNIFE)!.item).toEqual(knife);
    expect(h.vault.of(A.owner).sol).toBe(3_000n);
    expect(h.vault.of(B.owner).sol).toBe(10_000n);
    expect(h.vault.of(C.owner).sol).toBe(7_000n);
    expect(h.heldSol()).toHaveLength(0);
    expect((await h.auctions.listFor(A.owner))[0]!.state).toBe('sold');
    expect((await h.auctions.listFor(C.owner))[0]!.state).toBe('sold');
    expect(h.audit).toHaveBeenCalledWith(expect.objectContaining({ event: 'bank.auction.sold' }));
    await tickAuctions(h.deps);
    expect(h.vault.of(A.owner).sol).toBe(3_000n);
  });

  it('returns the item when nobody bids, and lets the seller withdraw only before the first bid', async () => {
    const h = harness();
    const quiet = await h.list({ lot: SPICE, quantity: 10 });
    expect(h.vault.units(A.owner, SPICE)).toBe(40);
    h.advance(24 * HOUR);
    expect((await tickAuctions(h.deps)).closed).toBe(1);
    expect(h.vault.units(A.owner, SPICE)).toBe(50);
    expect(h.auctions.all.get(quiet.id)!.closedBy).toBe('expired');

    const busy = await h.list();
    await expect(withdrawAuction(h.deps, { owner: B.owner, id: busy.id })).rejects.toMatchObject({
      code: 'AUCTION_NOT_FOUND',
    });
    await placeBid(h.deps, { id: busy.id, bidder: B, amount: '1000', expectedRev: busy.rev });
    await expect(withdrawAuction(h.deps, { owner: A.owner, id: busy.id })).rejects.toMatchObject({
      code: 'AUCTION_HAS_BIDS',
    });
    const free = await h.list({ lot: SPICE, quantity: 5 });
    expect((await withdrawAuction(h.deps, { owner: A.owner, id: free.id })).state).toBe('closed');
    expect(h.vault.units(A.owner, SPICE)).toBe(50);
  });

  it('waits for room in a full bank and finishes later without moving anything twice', async () => {
    const h = harness();
    const auction = await h.list();
    await placeBid(h.deps, { id: auction.id, bidder: B, amount: '1000', expectedRev: auction.rev });
    h.advance(24 * HOUR);
    h.vault.failOnce((op) => (op.type === 'credit_item' ? fail('VAULT_FULL') : null));
    expect((await tickAuctions(h.deps)).waiting).toBe(1);
    expect(h.auctions.all.get(auction.id)!).toMatchObject({ state: 'settling', waitingOn: 'VAULT_FULL' });
    expect(h.vault.of(A.owner).sol).toBe(1_000n);
    expect((await tickAuctions(h.deps)).sold).toBe(1);
    expect(h.vault.of(A.owner).sol).toBe(1_000n);
    expect(h.vault.units(B.owner, KNIFE)).toBe(1);
  });

  it('closes a listing left behind by a request that died and gives the item back', async () => {
    const h = harness();
    h.vault.failOnce((op) => (op.type === 'reserve_item' ? new Error('redis down') : null));
    await expect(h.list()).rejects.toThrow('redis down');
    h.advance(5 * 60_000);
    expect((await tickAuctions(h.deps)).closed).toBe(1);
    expect(h.vault.units(A.owner, KNIFE)).toBe(1);
  });
});
