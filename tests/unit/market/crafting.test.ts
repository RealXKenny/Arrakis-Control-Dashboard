import { describe, expect, it } from 'vitest';
import {
  CRAFT_MATERIAL_MAX,
  craftingHref,
  craftingTotals,
  parseCraftingRecipe,
  priceLine,
  withCraftItem,
  withMaterial,
  withoutMaterial,
} from '../../../src/features/market/crafting';

/* #142: crafting cost calculator link format and arithmetic. */
const order = (price: string, stock: string) => ({ price, stock, party: 'player' as const });
const key = { templateId: 'Plastanium', grade: null, name: 'Plastanium' };

describe('crafting link', () => {
  it('reads the shareable form and round-trips it', () => {
    const recipe = parseCraftingRecipe({ item: 'Blade:3', n: '2', materials: 'Steel*4,Plastanium*10' });
    expect(recipe).toEqual({
      item: { templateId: 'Blade', grade: 3 },
      count: 2,
      materials: [
        { templateId: 'Steel', quantity: 4 },
        { templateId: 'Plastanium', quantity: 10 },
      ],
    });
    expect(parseCraftingRecipe(Object.fromEntries(new URL(`http://x${craftingHref(recipe)}`).searchParams))).toEqual(
      recipe,
    );
  });

  it('prefers the form pairs, and drops bad, duplicate and self entries', () => {
    const recipe = parseCraftingRecipe({
      item: 'Blade',
      materials: 'Steel*1',
      m: ['Steel', 'steel', 'Blade', 'bad id!', 'Water', 'Spice'],
      qty: ['7', '9', '1', '1', '0', '10001'],
    });
    expect(recipe.materials).toEqual([{ templateId: 'Steel', quantity: 7 }]);
    expect(parseCraftingRecipe({ n: '0' }).count).toBe(1);
    expect(parseCraftingRecipe({ n: '1001' }).count).toBe(1);
  });

  it(`keeps at most ${CRAFT_MATERIAL_MAX} materials`, () => {
    const materials = Array.from({ length: 20 }, (_, index) => `M${index}*1`).join(',');
    expect(parseCraftingRecipe({ materials }).materials).toHaveLength(CRAFT_MATERIAL_MAX);
  });

  it('adds, changes and removes materials, and keeps the item out of them', () => {
    let recipe = parseCraftingRecipe({});
    recipe = withMaterial(recipe, 'Steel');
    recipe = withMaterial(recipe, 'steel', 5);
    expect(recipe.materials).toEqual([{ templateId: 'Steel', quantity: 5 }]);
    recipe = withCraftItem(recipe, { templateId: 'Steel', grade: null });
    expect(recipe.materials).toEqual([]);
    expect(withMaterial(recipe, 'STEEL')).toBe(recipe);
    expect(withoutMaterial(withMaterial(recipe, 'Water'), 'water').materials).toEqual([]);
    expect(craftingHref(parseCraftingRecipe({}))).toBe('/market/crafting');
  });
});

describe('crafting prices', () => {
  it('walks the cheapest orders first', () => {
    const line = priceLine(key, 5n, { status: 'ok', truncated: false, orders: [order('10', '3'), order('4', '2')] });
    expect(line).toMatchObject({ status: 'priced', lowest: '4', cost: String(2 * 4 + 3 * 10) });
  });

  it('never prices unknown, unlisted or short materials as zero', () => {
    expect(priceLine(key, 1n, undefined)).toMatchObject({ status: 'unknown', cost: null, lowest: null });
    expect(priceLine(key, 1n, { status: 'unavailable' })).toMatchObject({ status: 'unknown', cost: null });
    expect(priceLine(key, 1n, { status: 'ok', truncated: true, orders: [order('1', '9')] })).toMatchObject({
      status: 'unknown',
    });
    expect(priceLine(key, 1n, { status: 'ok', truncated: false, orders: [] })).toMatchObject({
      status: 'none',
      cost: null,
    });
    expect(priceLine(key, 5n, { status: 'ok', truncated: false, orders: [order('3', '2')] })).toMatchObject({
      status: 'short',
      cost: null,
      listed: '2',
      listedCost: '6',
    });
  });

  it('compares crafting with buying only when every price is known', () => {
    const ok = (cost: number) =>
      priceLine(key, 1n, { status: 'ok', truncated: false, orders: [order(String(cost), '1')] });
    expect(craftingTotals(ok(100), [ok(30), ok(20)])).toMatchObject({
      materials: '50',
      buy: '100',
      saving: '50',
      cheaper: 'craft',
    });
    expect(craftingTotals(ok(40), [ok(30), ok(20)])).toMatchObject({ saving: '-10', cheaper: 'buy' });
    expect(craftingTotals(ok(50), [ok(50)]).cheaper).toBe('same');
    const partial = craftingTotals(ok(100), [ok(30), priceLine(key, 1n, undefined)]);
    expect(partial).toMatchObject({ materials: null, pricedMaterials: '30', unpricedMaterials: 1, cheaper: null });
    expect(craftingTotals(priceLine(key, 1n, undefined), [ok(1)])).toMatchObject({ buy: null, cheaper: null });
  });
});
