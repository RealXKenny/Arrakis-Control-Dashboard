import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import type { TradeDeps } from '../../src/features/bank/trades/service';
import type { BankItem } from '../../src/features/bank/transfers/types';

const target = integrationTarget();
configureApplication(target);
vi.mock('../../src/lib/assert-server', () => ({}));
let direct: Redis;
let vault: typeof import('../../src/features/bank/server/vault-store');
let store: typeof import('../../src/features/bank/server/trade-store');
let trades: typeof import('../../src/features/bank/trades/service');
const A = { owner: 'trade-a', name: 'Paul' };
const B = { owner: 'trade-b', name: 'Chani' };
const SPICE = 's:SpiceMelange:0';
const spice: BankItem = {
  templateId: 'SpiceMelange',
  name: 'Spice Melange',
  quality: 0,
  durability: null,
  augments: [],
};
let codes = 0;

function deps(): TradeDeps {
  return {
    vault: vault.vaultStore,
    trades: store.tradeStore,
    readLot: vault.readLot,
    now: () => Date.now(),
    newCode: () => `ABCDEF${'23456789'[Math.floor(codes / 8) % 8]}${'23456789'[codes++ % 8]}`,
    audit: vi.fn(),
    assertEnabled: () => undefined,
  };
}
const id = (n: number) => `tr_${n.toString(16).padStart(32, '0')}`;

function restartClient() {
  const globals = globalThis as { arrakisRedisClient?: { close(): void } };
  globals.arrakisRedisClient?.close();
  delete globals.arrakisRedisClient;
}
beforeAll(async () => {
  direct = connectDirect(target);
  vault = await import('../../src/features/bank/server/vault-store');
  store = await import('../../src/features/bank/server/trade-store');
  trades = await import('../../src/features/bank/trades/service');
});
beforeEach(async () => {
  await direct.flushdb();
  await vault.vaultStore.apply(A.owner, { type: 'credit_solaris', key: 'seed', amount: 1000n });
  await vault.vaultStore.apply(A.owner, { type: 'credit_item', key: 'seed-i', lot: SPICE, item: spice, quantity: 40 });
  await vault.vaultStore.apply(B.owner, { type: 'credit_solaris', key: 'seed', amount: 300n });
});
afterAll(async () => {
  await direct.quit();
  restartClient();
});

describe('real Redis bank trades', () => {
  it('reserves, settles and indexes a trade between two vaults', async () => {
    const d = deps();
    const open = await trades.createTrade(d, {
      id: id(1),
      proposer: A,
      offer: { solaris: '100', items: [{ lot: SPICE, quantity: 15 }] },
    });
    expect(await vault.readVault(A.owner)).toMatchObject({ solaris: '900', solarisReserved: '100' });
    expect((await vault.readVault(A.owner)).lots[0]).toMatchObject({ available: 25, reserved: 15 });
    const seen = await trades.findTradeByCode(d, B.owner, open.code);
    const answered = await trades.answerTrade(d, {
      code: open.code,
      partner: B,
      offer: { solaris: '300', items: [] },
      expectedRev: seen.rev,
    });
    expect((await store.tradeStore.listFor(B.owner)).map((t) => t.id)).toEqual([open.id]);
    const done = await trades.acceptTrade(d, { owner: A.owner, id: open.id, expectedRev: answered.rev });
    expect(done.state).toBe('completed');
    expect(await vault.readVault(A.owner)).toMatchObject({ solaris: '1200', solarisReserved: '0' });
    expect((await vault.readVault(A.owner)).lots[0]).toMatchObject({ available: 25, reserved: 0 });
    expect(await vault.readVault(B.owner)).toMatchObject({ solaris: '100', solarisReserved: '0' });
    expect((await vault.readVault(B.owner)).lots).toEqual([{ lot: SPICE, item: spice, available: 15, reserved: 0 }]);
    // Finished: code gone, out of the open set, record kept with a retention.
    expect(await store.tradeStore.idForCode(open.code)).toBeNull();
    expect(await store.tradeStore.listOpen()).toEqual([]);
    expect(await direct.ttl(`arrakis:{bank-trades}:trade:${open.id}`)).toBeGreaterThan(0);
  });

  it('lets only one of many concurrent accepts settle, and moves everything once', async () => {
    const d = deps();
    const open = await trades.createTrade(d, { id: id(2), proposer: A, offer: { solaris: '500', items: [] } });
    const answered = await trades.answerTrade(d, {
      code: open.code,
      partner: B,
      offer: { solaris: '300', items: [] },
      expectedRev: open.rev,
    });
    await Promise.allSettled(
      Array.from({ length: 10 }, () =>
        trades.acceptTrade(d, { owner: A.owner, id: open.id, expectedRev: answered.rev }),
      ),
    );
    await trades.recoverTrades(d);
    expect((await store.tradeStore.get(open.id))?.state).toBe('completed');
    expect((await vault.readVault(A.owner)).solaris).toBe('800');
    expect((await vault.readVault(B.owner)).solaris).toBe('500');
  });

  it('stores a large trade’s second confirmations through the revision check (#168)', async () => {
    const d = { ...deps(), largeTradeThreshold: async () => '800' };
    const open = await trades.createTrade(d, { id: id(20), proposer: A, offer: { solaris: '500', items: [] } });
    const answered = await trades.answerTrade(d, {
      code: open.code,
      partner: B,
      offer: { solaris: '300', items: [] },
      expectedRev: open.rev,
    });
    expect((await store.tradeStore.get(open.id))?.large).toEqual({ threshold: '800' });
    // Two tabs confirming at once: one stored change, the other a harmless repeat or a conflict.
    await Promise.allSettled(
      [1, 2].map(() => trades.confirmLargeTrade(d, { owner: B.owner, id: open.id, expectedRev: answered.rev })),
    );
    const confirmed = await store.tradeStore.get(open.id);
    expect(confirmed).toMatchObject({ state: 'answered', rev: answered.rev + 1 });
    expect(confirmed?.large?.partnerConfirmedAt).toEqual(expect.any(Number));
    const done = await trades.acceptTrade(d, {
      owner: A.owner,
      id: open.id,
      expectedRev: confirmed!.rev,
      confirmLarge: true,
    });
    expect(done.state).toBe('completed');
    expect((await vault.readVault(B.owner)).solaris).toBe('500');
  });

  it('lets only one of many concurrent answers claim the trade', async () => {
    const d = deps();
    const open = await trades.createTrade(d, { id: id(3), proposer: A, offer: { solaris: '10', items: [] } });
    const results = await Promise.allSettled(
      Array.from({ length: 8 }, (_, i) =>
        trades.answerTrade(d, {
          code: open.code,
          partner: { owner: `trade-x${i}`, name: `X${i}` },
          offer: { solaris: '0', items: [] },
          expectedRev: open.rev,
        }),
      ),
    );
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
  });

  it('refuses a stale revision and a taken code', async () => {
    const d = deps();
    const open = await trades.createTrade(d, { id: id(4), proposer: A, offer: { solaris: '10', items: [] } });
    await expect(store.tradeStore.save({ ...open, rev: open.rev - 1 }, 'cancelling')).rejects.toMatchObject({
      code: 'STATE_CONFLICT',
    });
    await expect(store.tradeStore.create({ ...open, id: id(5) })).rejects.toMatchObject({ code: 'CODE_TAKEN' });
  });

  it('lets a trade credit go past the lot limit by the allowance only', async () => {
    for (let i = 0; i < vault.MAX_LOTS; i += 1)
      await vault.vaultStore.apply(B.owner, {
        type: 'credit_item',
        key: `d${i}`,
        lot: `g:${i}`,
        item: spice,
        quantity: 1,
      });
    await vault.vaultStore.apply(B.owner, {
      type: 'credit_item',
      key: 'trade-1',
      lot: 'g:trade-1',
      item: spice,
      quantity: 1,
      allowance: 1,
    });
    await expect(
      vault.vaultStore.apply(B.owner, {
        type: 'credit_item',
        key: 'trade-2',
        lot: 'g:trade-2',
        item: spice,
        quantity: 1,
        allowance: 1,
      }),
    ).rejects.toMatchObject({ code: 'VAULT_FULL' });
  });
});
