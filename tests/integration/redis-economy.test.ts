import type { Cluster, Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);

let direct: Redis | Cluster;
import { economyDay } from '../../src/features/economy/model';
let economy: typeof import('../../src/features/economy/server/store');
let vault: typeof import('../../src/features/bank/server/vault-store');
let wallet: typeof import('../../src/features/casino/server/wallet-store');

beforeAll(async () => {
  direct = connectDirect(target);
  economy = await import('../../src/features/economy/server/store');
  vault = await import('../../src/features/bank/server/vault-store');
  wallet = await import('../../src/features/casino/server/wallet-store');
});
beforeEach(async () => {
  // The helper's flushdb asks every node for its current role. The client's cached `nodes('master')` list goes stale
  // after redis-cluster.test.ts fails a shard over, and a FLUSHDB sent to the demoted node fails with READONLY.
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('economy overview (#148) against a real Redis', () => {
  it('counts a tagged bank credit once, never its replay, and never an untagged credit', async () => {
    const credit = { type: 'credit_solaris', key: 'streak:c1:2027-03-14', amount: 2_500n, flow: 'streak' } as const;
    await vault.vaultStore.apply('member1', credit);
    await vault.vaultStore.apply('member1', credit);
    await vault.vaultStore.apply('member1', { type: 'credit_solaris', key: 'trade:t1:credit', amount: 900n });
    expect((await vault.readVault('member1')).solaris).toBe('3400');
    const view = await economy.readEconomyView();
    expect(view.totals.streak).toEqual({ count: 1, solari: '2500' });
    expect(view.created).toBe('2500');
  });

  it('counts a settled casino round as its stake and payout once, and deposits and withdrawals as movements', async () => {
    const op = (o: Parameters<typeof wallet.applyWalletOperation>[3]) =>
      wallet.applyWalletOperation('member2', 'server1', 'solaris', o);
    await op({ type: 'deposit_credit', key: 'dep1', amount: 10_000n });
    await op({ type: 'reserve', key: 'bet1', holdId: 'round1', purpose: 'wager', amount: 3_000n });
    await op({ type: 'settle', key: 'settle1', holdId: 'round1', payout: 4_500n });
    await op({ type: 'settle', key: 'settle1', holdId: 'round1', payout: 4_500n });
    await op({ type: 'reserve', key: 'bet2', holdId: 'round2', purpose: 'wager', amount: 1_000n });
    await op({ type: 'settle', key: 'settle2', holdId: 'round2', payout: 0n });
    await op({ type: 'reserve', key: 'wd1', holdId: 'wd1', purpose: 'withdrawal', amount: 2_000n });
    await op({ type: 'withdrawal_finalize', key: 'wdf1', holdId: 'wd1' });
    const view = await economy.readEconomyView();
    expect(view.totals['casino-stake']).toEqual({ count: 2, solari: '4000' });
    expect(view.totals['casino-payout']).toEqual({ count: 1, solari: '4500' });
    expect(view.totals['casino-deposit']).toEqual({ count: 1, solari: '10000' });
    expect(view.totals['casino-withdrawal']).toEqual({ count: 1, solari: '2000' });
    expect(view.net).toBe('500');
    // The wallet's own balance agrees: 10,000 in, 4,000 staked, 4,500 paid, 2,000 out.
    expect((await wallet.readWalletBalance('member2', 'server1', 'solaris')).available).toBe(8_500n);
  });

  it('keeps the newest circulation reading of the day and expires each day', async () => {
    const at = Date.now();
    expect(await economy.noteCirculation({ solari: '5000', players: 2, at })).toBe(true);
    expect(await economy.noteCirculation({ solari: '4000', players: 2, at: at - 1 })).toBe(false);
    expect((await economy.readEconomyView(at)).circulation).toEqual({ solari: '5000', players: 2, at });
    const ttl = await direct.ttl(economy.economyDayKey(economyDay(at)));
    expect(ttl).toBeGreaterThan(39 * 86_400);
  });
});
