import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/assert-server', () => ({}));
const { FakeConsoleError } = vi.hoisted(() => {
  class FakeConsoleError extends Error {
    constructor(
      message: string,
      readonly status = 0,
    ) {
      super(message);
    }
  }
  return { FakeConsoleError };
});
const request = vi.hoisted(() => vi.fn());
vi.mock('../../../src/server/integrations/dune', () => ({
  DuneConsoleApiError: FakeConsoleError,
  getDuneClient: () => ({ request }),
}));

import { countOf, parseInventory, parseInventoryRow } from '../../../src/features/bank/inventory';
import { bankConfirmTiming, bankGame } from '../../../src/features/bank/server/game-gateway';
import type { BankItem } from '../../../src/features/bank/transfers/types';

const PLAYER = '4242';
const spiceRow = (stack: number, id: number | string = 77) => ({
  id,
  template_id: 'SpiceMelange',
  display_name: 'Spice Melange',
  inventory_type: 0,
  stack_size: String(stack),
  quality_level: 0,
});
const knifeRow = (patch: Record<string, unknown> = {}) => ({
  id: 9,
  template_id: 'Knife_T5',
  display_name: 'Kindjal',
  inventory_type: 0,
  stack_size: 1,
  quality_level: 3,
  current_durability: 40,
  max_durability: 100,
  augments: [{ template_id: 'Aug_Sharp', quality: 2 }],
  ...patch,
});
const inventory = (...rows: unknown[]) => ({ rows });
const knife: BankItem = {
  templateId: 'Knife_T5',
  name: 'Kindjal',
  quality: 3,
  durability: { current: 40, max: 100 },
  augments: [{ id: 'Aug_Sharp', quality: 2 }],
};

/** Route Console calls to handlers by method + path suffix. */
function routes(handlers: Record<string, (body: unknown) => unknown>) {
  request.mockImplementation(async (method: string, path: string, options: { body?: unknown } = {}) => {
    const key = Object.keys(handlers).find((k) => `${method} ${path}`.endsWith(k));
    if (!key) throw new Error(`unexpected ${method} ${path}`);
    return handlers[key]!(options.body);
  });
}

beforeEach(() => {
  request.mockReset();
  bankConfirmTiming.delaysMs = [0, 0];
});

describe('reading inventory rows', () => {
  it('reads stackables and gear exactly, accepting string numbers', () => {
    expect(parseInventoryRow(spiceRow(40))).toMatchObject({
      id: '77',
      stack: 40,
      restorable: true,
      item: { templateId: 'SpiceMelange', quality: 0, durability: null, augments: [] },
    });
    expect(parseInventoryRow(knifeRow())).toMatchObject({ restorable: true, item: knife });
  });

  it('treats 0/0 wear as no wear and refuses rows it cannot read exactly', () => {
    expect(parseInventoryRow({ ...spiceRow(1), current_durability: 0, max_durability: 0 })?.item.durability).toBeNull();
    expect(parseInventoryRow({ ...spiceRow(1), stack_size: 'lots' })).toBeNull();
    expect(parseInventoryRow({ ...spiceRow(1), quality_level: 9 })).toBeNull();
    expect(parseInventoryRow(knifeRow({ current_durability: 120 }))).toBeNull();
    expect(parseInventoryRow(knifeRow({ augments: 'sharp' }))).toBeNull();
  });

  it('marks gear that does not report augments, or mixes augment grades, as not restorable', () => {
    const { augments: _drop, ...silent } = knifeRow();
    expect(parseInventoryRow(silent)?.restorable).toBe(false);
    expect(
      parseInventoryRow(
        knifeRow({
          augments: [
            { template_id: 'A', quality: 1 },
            { template_id: 'B', quality: 3 },
          ],
        }),
      )?.restorable,
    ).toBe(false);
  });

  it('counts units by template and grade', () => {
    const rows = parseInventory(inventory(spiceRow(10, 1), spiceRow(5, 2), knifeRow()));
    expect(countOf(rows, 'SpiceMelange', 0)).toBe(15);
    expect(() => parseInventory({})).toThrow();
  });
});

describe('taking an item', () => {
  it('deletes a whole row and confirms it is gone', async () => {
    let rows: unknown[] = [spiceRow(40)];
    routes({
      'GET /api/players/4242/inventory': () => inventory(...rows),
      'DELETE /api/players/4242/inventory/77': (body) => {
        expect(body).toEqual({ confirmation: 'DELETE ITEM' });
        rows = [];
        return { ok: true };
      },
    });
    const row = parseInventoryRow(spiceRow(40))!;
    await expect(bankGame.takeItem(PLAYER, row, 40)).resolves.toBe('applied');
  });

  it('shrinks part of a stack and checks the exact units left', async () => {
    let rows: unknown[] = [spiceRow(40)];
    routes({
      'GET /api/players/4242/inventory': () => inventory(...rows),
      'PATCH /api/players/4242/inventory/77': (body) => {
        expect(body).toEqual({ confirmation: 'SAVE ITEM', values: { stack_size: 25 } });
        rows = [spiceRow(25)];
        return { ok: true };
      },
    });
    await expect(bankGame.takeItem(PLAYER, parseInventoryRow(spiceRow(40))!, 15)).resolves.toBe('applied');
  });

  it('calls a refused take with the row untouched a rejection, and a lost reply uncertain', async () => {
    routes({
      'GET /api/players/4242/inventory': () => inventory(spiceRow(40)),
      'DELETE /api/players/4242/inventory/77': () => {
        throw new FakeConsoleError('nope', 409);
      },
    });
    await expect(bankGame.takeItem(PLAYER, parseInventoryRow(spiceRow(40))!, 40)).resolves.toBe('rejected');
    request.mockReset();
    routes({
      'GET /api/players/4242/inventory': () => inventory(spiceRow(40)),
      'DELETE /api/players/4242/inventory/77': () => {
        throw new FakeConsoleError('timeout', 0);
      },
    });
    await expect(bankGame.takeItem(PLAYER, parseInventoryRow(spiceRow(40))!, 40)).resolves.toBe('uncertain');
    expect(request.mock.calls.filter(([method]) => method === 'DELETE')).toHaveLength(1);
  });
});

describe('giving an item back', () => {
  it('grants gear with its grade and augments, then puts its wear back', async () => {
    let rows: unknown[] = [];
    const patches: unknown[] = [];
    routes({
      'GET /api/players/4242/inventory': () => inventory(...rows),
      'POST /api/players/4242/give-item-id': (body) => {
        expect(body).toEqual({
          itemId: 'Knife_T5',
          quantity: 1,
          quality: 3,
          augments: ['Aug_Sharp'],
          augmentQuality: 2,
        });
        rows = [knifeRow({ id: 501, current_durability: 100 })];
        return {
          ok: true,
          operation: 'dbGiveItemToPlayer',
          item: { itemId: 'Knife_T5', quantity: 1, quality: 3 },
          result: {
            ok: true,
            playerId: PLAYER,
            insertedStacks: [{ id: 501, template_id: 'Knife_T5', quality_level: 3, stack_size: 1 }],
          },
        };
      },
      'PATCH /api/players/4242/inventory/501': (body) => {
        patches.push(body);
        rows = [knifeRow({ id: 501 })];
        return { ok: true };
      },
    });
    await expect(bankGame.giveItem(PLAYER, knife, 1)).resolves.toEqual({ outcome: 'applied' });
    expect(patches).toEqual([{ confirmation: 'SAVE ITEM', values: { current_durability: 40 } }]);
  });

  it('confirms an unproven grant by counting, notes wear it could not restore, and never grants twice', async () => {
    let rows: unknown[] = [];
    routes({
      'GET /api/players/4242/inventory': () => inventory(...rows),
      'POST /api/players/4242/give-item-id': () => {
        rows = [knifeRow({ id: 501, current_durability: 100 })];
        throw new FakeConsoleError('gateway timeout', 504);
      },
      'PATCH /api/players/4242/inventory/501': () => {
        throw new FakeConsoleError('nope', 400);
      },
    });
    await expect(bankGame.giveItem(PLAYER, knife, 1)).resolves.toEqual({
      outcome: 'applied',
      note: 'durability not restored',
    });
    expect(request.mock.calls.filter(([method]) => method === 'POST')).toHaveLength(1);
  });

  it('reports uncertain when nothing proves the grant, and sends nothing if the first read fails', async () => {
    routes({
      'GET /api/players/4242/inventory': () => inventory(),
      'POST /api/players/4242/give-item-id': () => ({ ok: true, operation: 'somethingElse' }),
    });
    await expect(bankGame.giveItem(PLAYER, knife, 1)).resolves.toEqual({ outcome: 'uncertain' });
    request.mockReset();
    request.mockRejectedValue(new FakeConsoleError('down', 503));
    await expect(bankGame.giveItem(PLAYER, knife, 1)).resolves.toEqual({ outcome: 'rejected' });
    expect(request.mock.calls.filter(([method]) => method === 'POST')).toHaveLength(0);
  });
});
