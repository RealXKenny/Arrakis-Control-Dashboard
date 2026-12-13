import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import type { GuildBankDeps } from '../../src/features/bank/guild/moves';
import type { BankItem } from '../../src/features/bank/transfers/types';

const target = integrationTarget();
configureApplication(target);
vi.mock('../../src/lib/assert-server', () => ({}));
let direct: Redis;
let vault: typeof import('../../src/features/bank/server/vault-store');
let store: typeof import('../../src/features/bank/server/guild-store');
let moves: typeof import('../../src/features/bank/guild/moves');
const OWNER = 'guild-bank-member';
const GUILD = 'guild-42';
const spice: BankItem = {
  templateId: 'SpiceMelange',
  name: 'Spice Melange',
  quality: 0,
  durability: null,
  augments: [],
};

function deps(): GuildBankDeps {
  return {
    memberVault: (owner, op) => vault.vaultStore.apply(owner, op),
    guildVault: store.applyGuildVaultStep,
    moves: store.guildMoveStore,
    now: () => Date.now(),
    audit: vi.fn(),
  };
}
const base = { guildId: GUILD, member: OWNER, memberName: 'Paul', actor: OWNER, actorName: 'Paul' } as const;

function restartClient() {
  const globals = globalThis as { arrakisRedisClient?: { close(): void } };
  globals.arrakisRedisClient?.close();
  delete globals.arrakisRedisClient;
}
beforeAll(async () => {
  direct = connectDirect(target);
  vault = await import('../../src/features/bank/server/vault-store');
  store = await import('../../src/features/bank/server/guild-store');
  moves = await import('../../src/features/bank/guild/moves');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  restartClient();
});

describe('guild bank on Redis', () => {
  it('moves Solaris and items between a member bank and the guild bank, and logs each move', async () => {
    await vault.vaultStore.apply(OWNER, { type: 'credit_solaris', key: 'seed.sol', amount: 1_000n });
    await vault.vaultStore.apply(OWNER, {
      type: 'credit_item',
      key: 'seed.item',
      lot: 's:SpiceMelange:0',
      item: spice,
      quantity: 30,
    });
    const deposit = await moves.startGuildMove(deps(), {
      ...base,
      kind: 'deposit',
      asset: 'solaris',
      amount: '400',
      idempotencyKey: 'key-dep-1',
    });
    expect(deposit.state).toBe('completed');
    const items = await moves.startGuildMove(deps(), {
      ...base,
      kind: 'deposit',
      asset: 'item',
      lot: 's:SpiceMelange:0',
      item: spice,
      quantity: 30,
      idempotencyKey: 'key-dep-2',
    });
    expect(items.state).toBe('completed');
    const back = await moves.startGuildMove(deps(), {
      ...base,
      kind: 'withdrawal',
      asset: 'solaris',
      amount: '150',
      idempotencyKey: 'key-wd-1',
    });
    expect(back.state).toBe('completed');

    const guild = await store.readGuildVault(GUILD);
    expect(guild).toMatchObject({ solaris: '250', solarisReserved: '0' });
    expect(guild.lots).toEqual([{ lot: 's:SpiceMelange:0', item: spice, available: 30, reserved: 0 }]);
    const mine = await vault.readVault(OWNER);
    expect(mine.solaris).toBe('750');
    expect(mine.lots).toEqual([]);
    expect((await store.listGuildMoves(GUILD)).map((row) => row.id)).toEqual([
      'gb-key-wd-1',
      'gb-key-dep-2',
      'gb-key-dep-1',
    ]);
    expect(await store.guildMoveStore.listOpen()).toEqual([]);
    expect(await store.guildVaultEmpty(GUILD)).toBe(false);
  });

  it('refuses a withdrawal the guild cannot cover and repeats a request key without moving twice', async () => {
    const refused = await moves.startGuildMove(deps(), {
      ...base,
      kind: 'withdrawal',
      asset: 'solaris',
      amount: '5',
      idempotencyKey: 'key-wd-2',
    });
    expect(refused).toMatchObject({ state: 'failed', failureCode: 'INSUFFICIENT_GUILD_FUNDS' });
    await store.applyGuildVaultStep(GUILD, { type: 'credit_solaris', key: 'seed.guild', amount: 10n });
    const input = { ...base, kind: 'withdrawal', asset: 'solaris', amount: '10', idempotencyKey: 'key-wd-3' } as const;
    await moves.startGuildMove(deps(), input);
    await moves.startGuildMove(deps(), input);
    expect((await vault.readVault(OWNER)).solaris).toBe('10');
    expect(await store.guildVaultEmpty(GUILD)).toBe(true);
  });

  it('takes one driving lock per move', async () => {
    const release = await store.guildMoveStore.lock({ guildId: GUILD, id: 'gb-key-lock-1' });
    expect(release).not.toBeNull();
    expect(await store.guildMoveStore.lock({ guildId: GUILD, id: 'gb-key-lock-1' })).toBeNull();
    await release!();
    expect(await store.guildMoveStore.lock({ guildId: GUILD, id: 'gb-key-lock-1' })).not.toBeNull();
  });

  it('limits open requests per member and per guild, and decides each request once', async () => {
    const request = (id: string, requester = OWNER) => ({
      id,
      requester,
      requesterMemberId: '7',
      requesterName: 'Paul',
      asset: { type: 'solaris' as const, amount: '5' },
      status: 'pending' as const,
      createdAt: Date.now(),
    });
    for (const id of ['r1', 'r2', 'r3']) await store.createGuildRequest(GUILD, request(id));
    await expect(store.createGuildRequest(GUILD, request('r4'))).rejects.toMatchObject({
      code: 'MEMBER_PENDING_LIMIT',
    });
    await store.createGuildRequest(GUILD, request('r5', 'someone-else'));
    const first = (await store.readGuildRequest(GUILD, 'r1'))!;
    await store.updateGuildRequest(GUILD, 'pending', { ...first, status: 'denied' });
    await expect(store.updateGuildRequest(GUILD, 'pending', { ...first, status: 'approved' })).rejects.toMatchObject({
      code: 'STATE_CONFLICT',
    });
    await store.createGuildRequest(GUILD, request('r6'));
    expect((await store.readGuildRequests(GUILD)).map((row) => row.status).sort()).toEqual([
      'denied',
      'pending',
      'pending',
      'pending',
      'pending',
    ]);
  });
});
