import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import type { RecurringDeps } from '../../src/features/bank/recurring/service';

const target = integrationTarget();
configureApplication(target);
vi.mock('../../src/lib/assert-server', () => ({}));
let direct: Redis;
let vault: typeof import('../../src/features/bank/server/vault-store');
let store: typeof import('../../src/features/bank/server/recurring-store');
let recurring: typeof import('../../src/features/bank/recurring/service');
let guildStore: typeof import('../../src/features/bank/server/guild-store');
let moves: typeof import('../../src/features/bank/guild/moves');
const A = { owner: 'recurring-a', name: 'Paul' };
const B = { owner: 'recurring-b', name: 'Chani' };
let now = Date.UTC(2027, 3, 1, 12);
let ids = 0;

/** Real Redis store, member vaults and guild bank moves; only the Console roster read is stubbed. */
function deps(onRoster: boolean | null = true): RecurringDeps {
  const guildDeps = () => ({
    memberVault: (owner: string, op: Parameters<typeof vault.vaultStore.apply>[1]) => vault.vaultStore.apply(owner, op),
    guildVault: guildStore.applyGuildVaultStep,
    moves: guildStore.guildMoveStore,
    now: () => now,
    audit: vi.fn(),
  });
  return {
    store: store.recurringStore,
    memberVault: (owner, op) => vault.vaultStore.apply(owner, op),
    async payGuild(order, key) {
      if (order.target.type !== 'guild') throw new Error('not a guild');
      const move = await moves.startGuildMove(guildDeps(), {
        guildId: order.target.guildId,
        kind: 'deposit',
        member: order.payer.owner,
        memberName: order.payer.name,
        actor: order.payer.owner,
        actorName: order.payer.name,
        idempotencyKey: key,
        note: 'Recurring transfer',
        asset: 'solaris',
        amount: order.amount,
      });
      if (move.state === 'completed') return { outcome: 'paid' };
      if (move.state !== 'failed') return { outcome: 'busy' };
      return { outcome: 'skipped', reason: 'INSUFFICIENT_FUNDS' };
    },
    onGuildRoster: async () => onRoster,
    now: () => now,
    newId: () => `rt_${(++ids).toString(16).padStart(32, '0')}`,
    newCode: () => `CODEAB${'23456789'[Math.floor(ids / 8) % 8]}${'23456789'[ids % 8]}`,
    audit: vi.fn(),
  };
}

function restartClient() {
  const globals = globalThis as { arrakisRedisClient?: { close(): void } };
  globals.arrakisRedisClient?.close();
  delete globals.arrakisRedisClient;
}
beforeAll(async () => {
  direct = connectDirect(target);
  vault = await import('../../src/features/bank/server/vault-store');
  store = await import('../../src/features/bank/server/recurring-store');
  recurring = await import('../../src/features/bank/recurring/service');
  guildStore = await import('../../src/features/bank/server/guild-store');
  moves = await import('../../src/features/bank/guild/moves');
});
beforeEach(async () => {
  await direct.flushdb();
  await vault.vaultStore.apply(A.owner, { type: 'credit_solaris', key: 'seed', amount: 1000n });
});
afterAll(async () => {
  await direct.quit();
  restartClient();
});

describe('recurring bank transfers on Redis (#167)', () => {
  it('accepts by code, pays on schedule, skips when short and lists for both members', async () => {
    const d = deps();
    const pending = await recurring.createMemberRecurring(d, { payer: A, amount: '400', every: 'week' });
    expect(await store.recurringStore.byCode(pending.code!)).toMatchObject({ id: pending.id });
    const order = await recurring.acceptRecurring(d, { recipient: B, code: pending.code! });
    // The code is gone once accepted.
    expect(await store.recurringStore.byCode(pending.code!)).toBeNull();
    expect((await store.recurringStore.listFor(B.owner)).map((row) => row.id)).toEqual([order.id]);

    expect(await store.recurringStore.listDue(now, 10)).toEqual([order.id]);
    expect(await recurring.tickRecurring(d)).toMatchObject({ paid: 1 });
    expect((await vault.readVault(A.owner)).solaris).toBe('600');
    expect((await vault.readVault(B.owner)).solaris).toBe('400');
    // Not due until next week.
    expect(await store.recurringStore.listDue(now, 10)).toEqual([]);

    now += 7 * 86_400_000;
    expect(await recurring.tickRecurring(d)).toMatchObject({ paid: 1 });
    now += 7 * 86_400_000;
    expect(await recurring.tickRecurring(d)).toMatchObject({ skipped: 1 });
    expect((await vault.readVault(A.owner)).solaris).toBe('200');
    expect((await vault.readVault(A.owner)).solarisReserved).toBe('0');
    const stored = await store.recurringStore.get(order.id);
    expect(stored?.history.map((run) => run.outcome)).toEqual(['skipped', 'paid', 'paid']);
  });

  it('removes paused and cancelled transfers from the due index and rejects stale revisions', async () => {
    const d = deps();
    const pending = await recurring.createMemberRecurring(d, { payer: A, amount: '10', every: 'month' });
    const order = await recurring.acceptRecurring(d, { recipient: B, code: pending.code! });
    await recurring.pauseRecurring(d, { owner: A.owner, id: order.id });
    expect(await store.recurringStore.listDue(now + 365 * 86_400_000, 10)).toEqual([]);
    await expect(store.recurringStore.save(order, { note: 'stale' })).rejects.toMatchObject({ code: 'STATE_CONFLICT' });
    await recurring.cancelRecurring(d, { owner: B.owner, id: order.id });
    expect(await direct.ttl(`arrakis:{bank-recurring}:order:${order.id}`)).toBeGreaterThan(0);
  });

  it('pays into a guild bank as a deposit, once per payment even when repeated', async () => {
    const d = deps();
    const order = await recurring.createGuildRecurring(d, {
      payer: A,
      guildId: 'guild-1',
      guildName: 'House Atreides',
      memberId: 'member-1',
      amount: '250',
      every: 'month',
    });
    expect(await recurring.runRecurring(d, order.id)).toBe('paid');
    // Repeating the same payment key never moves anything again.
    const again = await d.payGuild((await store.recurringStore.get(order.id))!, recurring.guildPaymentKey(order, 1));
    expect(again.outcome).toBe('paid');
    expect((await vault.readVault(A.owner)).solaris).toBe('750');
    expect((await guildStore.readGuildVault('guild-1')).solaris).toBe('250');
  });

  it('pauses a guild transfer when the payer left the guild', async () => {
    const order = await recurring.createGuildRecurring(deps(), {
      payer: A,
      guildId: 'guild-1',
      guildName: 'House Atreides',
      memberId: 'member-1',
      amount: '250',
      every: 'week',
    });
    expect(await recurring.runRecurring(deps(false), order.id)).toBe('skipped');
    expect(await store.recurringStore.get(order.id)).toMatchObject({ state: 'paused', pausedReason: 'LEFT_GUILD' });
    expect((await vault.readVault(A.owner)).solaris).toBe('1000');
  });
});
