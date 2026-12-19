import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import type { AuctionDeps } from '../../src/features/bank/auctions/service';
import type { BankItem } from '../../src/features/bank/transfers/types';

const target = integrationTarget();
configureApplication(target);
vi.mock('../../src/lib/assert-server', () => ({}));
let direct: Redis;
let vault: typeof import('../../src/features/bank/server/vault-store');
let store: typeof import('../../src/features/bank/server/auction-store');
let auctions: typeof import('../../src/features/bank/auctions/service');
const A = { owner: 'auction-a', name: 'Paul' };
const B = { owner: 'auction-b', name: 'Chani' };
const C = { owner: 'auction-c', name: 'Stilgar' };
const SPICE = 's:SpiceMelange:0';
const spice: BankItem = {
  templateId: 'SpiceMelange',
  name: 'Spice Melange',
  quality: 0,
  durability: null,
  augments: [],
};
let clock = Date.now();
let nonce = 0;

function deps(): AuctionDeps {
  return {
    vault: vault.vaultStore,
    auctions: store.auctionStore,
    readLot: vault.readLot,
    now: () => clock,
    nonce: () => `n${++nonce}`,
    audit: vi.fn(),
    assertEnabled: () => undefined,
  };
}
const id = (n: number) => `au_${n.toString(16).padStart(32, '0')}`;

function restartClient() {
  const globals = globalThis as { arrakisRedisClient?: { close(): void } };
  globals.arrakisRedisClient?.close();
  delete globals.arrakisRedisClient;
}
beforeAll(async () => {
  direct = connectDirect(target);
  vault = await import('../../src/features/bank/server/vault-store');
  store = await import('../../src/features/bank/server/auction-store');
  auctions = await import('../../src/features/bank/auctions/service');
});
beforeEach(async () => {
  await direct.flushdb();
  clock = Date.now();
  await vault.vaultStore.apply(A.owner, { type: 'credit_item', key: 'seed-i', lot: SPICE, item: spice, quantity: 40 });
  await vault.vaultStore.apply(B.owner, { type: 'credit_solaris', key: 'seed', amount: 5000n });
  await vault.vaultStore.apply(C.owner, { type: 'credit_solaris', key: 'seed', amount: 5000n });
});
afterAll(async () => {
  await direct.quit();
  restartClient();
});

describe('real Redis bank auctions', () => {
  it('holds the item and each winning bid, then settles once between the vaults', async () => {
    const d = deps();
    const listed = await auctions.createAuction(d, {
      id: id(1),
      seller: A,
      listing: { lot: SPICE, quantity: 15, minBid: '1000', durationMs: 3_600_000 },
    });
    expect((await vault.readVault(A.owner)).lots[0]).toMatchObject({ available: 25, reserved: 15 });
    const first = await auctions.placeBid(d, { id: listed.id, bidder: B, amount: '1000', expectedRev: listed.rev });
    expect(await vault.readVault(B.owner)).toMatchObject({ solaris: '4000', solarisReserved: '1000' });
    await auctions.placeBid(d, { id: listed.id, bidder: C, amount: '2000', expectedRev: first.rev });
    expect(await vault.readVault(B.owner)).toMatchObject({ solaris: '5000', solarisReserved: '0' });
    expect((await store.auctionStore.listFor(B.owner)).map((a) => a.id)).toEqual([listed.id]);
    expect(await store.auctionStore.listOpen()).toEqual([listed.id]);

    clock += 3_600_000;
    expect(await auctions.tickAuctions(d)).toMatchObject({ sold: 1, failed: 0 });
    expect(await vault.readVault(A.owner)).toMatchObject({ solaris: '2000', solarisReserved: '0' });
    expect((await vault.readVault(A.owner)).lots[0]).toMatchObject({ available: 25, reserved: 0 });
    expect(await vault.readVault(C.owner)).toMatchObject({ solaris: '3000', solarisReserved: '0' });
    expect((await vault.readVault(C.owner)).lots).toEqual([{ lot: SPICE, item: spice, available: 15, reserved: 0 }]);
    expect(await store.auctionStore.listOpen()).toEqual([]);
    expect(await direct.ttl(`arrakis:{bank-auctions}:auction:${listed.id}`)).toBeGreaterThan(0);
    // A second pass changes nothing.
    await auctions.tickAuctions(d);
    expect(await vault.readVault(A.owner)).toMatchObject({ solaris: '2000' });
  });

  it('lets only one of two racing bids on the same revision through and gives the other its Solaris back', async () => {
    const d = deps();
    const listed = await auctions.createAuction(d, {
      id: id(2),
      seller: A,
      listing: { lot: SPICE, quantity: 1, minBid: '100', durationMs: 3_600_000 },
    });
    const results = await Promise.allSettled([
      auctions.placeBid(d, { id: listed.id, bidder: B, amount: '500', expectedRev: listed.rev }),
      auctions.placeBid(d, { id: listed.id, bidder: C, amount: '600', expectedRev: listed.rev }),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const reserved = [await vault.readVault(B.owner), await vault.readVault(C.owner)].map((v) => v.solarisReserved);
    expect(reserved.filter((value) => value !== '0')).toHaveLength(1);
    const stored = await store.auctionStore.get(listed.id);
    expect(stored?.bids).toBe(1);
  });
});
