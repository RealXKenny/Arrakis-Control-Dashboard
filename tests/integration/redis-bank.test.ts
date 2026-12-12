import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import type { BankDeps, GamePort } from '../../src/features/bank/transfers/service';
import type { BankItem } from '../../src/features/bank/transfers/types';

const target = integrationTarget();
configureApplication(target);
vi.mock('../../src/lib/assert-server', () => ({}));
let direct: Redis;
let vault: typeof import('../../src/features/bank/server/vault-store');
let store: typeof import('../../src/features/bank/server/transfer-store');
let service: typeof import('../../src/features/bank/transfers/service');
const O = 'bank-owner';
const spice: BankItem = {
  templateId: 'SpiceMelange',
  name: 'Spice Melange',
  quality: 0,
  durability: null,
  augments: [],
};

function harness(game: Partial<GamePort> = {}) {
  const port: GamePort = {
    solarisBalance: vi.fn(async () => 10_000n),
    adjustSolaris: vi.fn(async () => 'applied' as const),
    readRow: vi.fn(async () => ({ id: '77', inventoryType: 0, stack: 40, item: spice, restorable: true })),
    takeItem: vi.fn(async () => 'applied' as const),
    giveItem: vi.fn(async () => ({ outcome: 'applied' as const })),
    ...game,
  };
  const deps: BankDeps = {
    game: port,
    vault: vault.vaultStore,
    intents: store.bankTransferStore,
    now: () => Date.now(),
    audit: vi.fn(),
    assertEnabled: () => undefined,
  };
  return { deps, game: port };
}
function restartClient() {
  const globals = globalThis as { arrakisRedisClient?: { close(): void } };
  globals.arrakisRedisClient?.close();
  delete globals.arrakisRedisClient;
}
beforeAll(async () => {
  direct = connectDirect(target);
  vault = await import('../../src/features/bank/server/vault-store');
  store = await import('../../src/features/bank/server/transfer-store');
  service = await import('../../src/features/bank/transfers/service');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  restartClient();
});

describe('real Redis bank vault', () => {
  it('applies each step once and keeps Solaris holds exact', async () => {
    await vault.vaultStore.apply(O, { type: 'credit_solaris', key: 'fund', amount: 500n });
    await vault.vaultStore.apply(O, { type: 'credit_solaris', key: 'fund', amount: 500n });
    await vault.vaultStore.apply(O, { type: 'reserve_solaris', key: 'w1.reserve', holdId: 'w1', amount: 200n });
    expect(await vault.readVault(O)).toMatchObject({ solaris: '300', solarisReserved: '200' });
    await expect(
      vault.vaultStore.apply(O, { type: 'reserve_solaris', key: 'w2.reserve', holdId: 'w2', amount: 400n }),
    ).rejects.toMatchObject({ code: 'INSUFFICIENT_FUNDS' });
    await vault.vaultStore.apply(O, { type: 'release', key: 'w1.release', holdId: 'w1' });
    await expect(
      vault.vaultStore.apply(O, { type: 'finalize', key: 'w1.finalize', holdId: 'w1' }),
    ).rejects.toMatchObject({ code: 'HOLD_NOT_FOUND' });
    expect(await vault.readVault(O)).toMatchObject({ solaris: '500', solarisReserved: '0' });
  });

  it('merges stackable lots, reserves units and drops a lot once it is fully withdrawn', async () => {
    await vault.vaultStore.apply(O, {
      type: 'credit_item',
      key: 'd1',
      lot: 's:SpiceMelange:0',
      item: spice,
      quantity: 10,
    });
    await vault.vaultStore.apply(O, {
      type: 'credit_item',
      key: 'd2',
      lot: 's:SpiceMelange:0',
      item: spice,
      quantity: 5,
    });
    await vault.vaultStore.apply(O, {
      type: 'reserve_item',
      key: 'w.reserve',
      holdId: 'w',
      lot: 's:SpiceMelange:0',
      quantity: 15,
    });
    expect((await vault.readVault(O)).lots).toEqual([
      { lot: 's:SpiceMelange:0', item: spice, available: 0, reserved: 15 },
    ]);
    await vault.vaultStore.apply(O, { type: 'finalize', key: 'w.finalize', holdId: 'w' });
    expect((await vault.readVault(O)).lots).toEqual([]);
    expect(await vault.readLot(O, 's:SpiceMelange:0')).toBeNull();
  });

  it('refuses a new lot once the bank is full', async () => {
    for (let i = 0; i < vault.MAX_LOTS; i += 1)
      await vault.vaultStore.apply(O, {
        type: 'credit_item',
        key: `d${i}`,
        lot: `s:T${i}:0`,
        item: spice,
        quantity: 1,
      });
    expect(await vault.vaultStore.hasRoom!(O, 'g:extra')).toBe(false);
    expect(await vault.vaultStore.hasRoom!(O, 's:T0:0')).toBe(true);
    await expect(
      vault.vaultStore.apply(O, { type: 'credit_item', key: 'extra', lot: 'g:extra', item: spice, quantity: 1 }),
    ).rejects.toMatchObject({ code: 'VAULT_FULL' });
    await vault.vaultStore.apply(O, { type: 'credit_item', key: 'more', lot: 's:T0:0', item: spice, quantity: 1 });
  });

  it('never merges a second piece of gear into an existing gear lot', async () => {
    const knife: BankItem = { ...spice, templateId: 'Knife', durability: { current: 5, max: 10 } };
    await vault.vaultStore.apply(O, { type: 'credit_item', key: 'g1', lot: 'g:same', item: knife, quantity: 1 });
    await vault.vaultStore.apply(O, { type: 'credit_item', key: 'g1', lot: 'g:same', item: knife, quantity: 1 });
    await expect(
      vault.vaultStore.apply(O, { type: 'credit_item', key: 'g2', lot: 'g:same', item: knife, quantity: 1 }),
    ).rejects.toMatchObject({ code: 'LOT_TAKEN' });
    expect(await vault.vaultStore.hasRoom!(O, 'g:same')).toBe(false);
    expect((await vault.readVault(O)).lots).toEqual([{ lot: 'g:same', item: knife, available: 1, reserved: 0 }]);
  });

  it('sends one take under concurrent deposits and one grant under concurrent withdrawals', async () => {
    const { deps, game } = harness();
    const deposit = {
      owner: O,
      playerId: '4242',
      kind: 'deposit' as const,
      asset: 'item' as const,
      rowId: '77',
      quantity: 12,
      idempotencyKey: 'deposit-0001',
    };
    await Promise.allSettled(Array.from({ length: 10 }, () => service.startBankTransfer(deps, deposit)));
    expect(game.takeItem).toHaveBeenCalledTimes(1);
    const withdrawal = {
      owner: O,
      playerId: '4242',
      kind: 'withdrawal' as const,
      asset: 'item' as const,
      lot: 's:SpiceMelange:0',
      item: spice,
      quantity: 12,
      idempotencyKey: 'withdraw-0001',
    };
    await Promise.allSettled(Array.from({ length: 10 }, () => service.startBankTransfer(deps, withdrawal)));
    expect(game.giveItem).toHaveBeenCalledTimes(1);
    expect((await vault.readVault(O)).lots).toEqual([]);
    expect(await store.bankTransferStore.listOpen()).toEqual([]);
    expect((await store.listBankTransfers(O)).map((row) => row.state)).toEqual(['completed', 'completed']);
  });
});
