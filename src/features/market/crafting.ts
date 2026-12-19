/**
 * Crafting cost calculator (#142). Browser-safe: the link format, its parser and the cost arithmetic.
 *
 * The Console publishes no recipes (see `compare.ts`), and a guessed recipe would be worse than none, so the member
 * enters the materials one item takes. The calculator then prices those materials and the item itself against the
 * exchange's current sell orders, cheapest first, and says which is cheaper. Like a comparison, a calculation is only
 * its link, `/market/crafting?item=<template>[:<grade>]&n=<count>&materials=<template>*<quantity>,...`, so sharing
 * the address shares the calculation and nothing is stored.
 *
 * Unknown is never zero: a material with no readable listings, no listings at all or too few units listed makes the
 * materials total unknown, and the page shows the part that could be priced separately.
 */
import { compareParam, parseCompareItems, type CompareKey } from './compare';
import { PROJECT_MATERIAL_LIMIT, TEMPLATE_ID, estimatePurchase, type Order } from './planner';

/** Most materials in one recipe; the same bound as a planner project, so a project always fits. */
export const CRAFT_MATERIAL_MAX = PROJECT_MATERIAL_LIMIT;
/** Largest quantity of one material per item, and the largest number of items. */
export const CRAFT_QUANTITY_MAX = 10_000;
export const CRAFT_COUNT_MAX = 1_000;

export type CraftMaterial = { templateId: string; quantity: number };
export type CraftingRecipe = {
  /** The item to craft, or null while the member has not picked one. */
  item: CompareKey | null;
  /** How many of the item to craft; every material quantity is multiplied by it. */
  count: number;
  /** What one item takes. Materials are priced at any grade. */
  materials: CraftMaterial[];
};

type Params = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';
const all = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value : value === undefined ? [] : [value];

function boundedWhole(text: string, max: number): number | null {
  if (!/^[0-9]{1,7}$/.test(text.trim())) return null;
  const value = Number(text.trim());
  return value >= 1 && value <= max ? value : null;
}

/**
 * Read a recipe from the page's query. The shareable form is `materials=<template>*<quantity>,...`; the page's
 * no-JavaScript form posts the same materials as repeated `m` (template) and `qty` (quantity) pairs, which win when
 * present so an edited quantity is not overwritten by the old link. Invalid entries are dropped, a template listed
 * twice keeps its first quantity, the item itself is never its own material, and at most
 * {@link CRAFT_MATERIAL_MAX} materials survive, so a hostile link can never widen the read.
 */
export function parseCraftingRecipe(params: Params): CraftingRecipe {
  const item = parseCompareItems(first(params.item).split(',')[0] ?? '')[0] ?? null;
  const count = boundedWhole(first(params.n), CRAFT_COUNT_MAX) ?? 1;
  const pairs: [string, string][] = [];
  const formTemplates = all(params.m);
  if (formTemplates.length) {
    const quantities = all(params.qty);
    formTemplates.slice(0, 50).forEach((templateId, index) => pairs.push([templateId, quantities[index] ?? '']));
  } else {
    for (const part of first(params.materials).slice(0, 2000).split(',')) {
      const star = part.lastIndexOf('*');
      if (star > 0) pairs.push([part.slice(0, star), part.slice(star + 1)]);
    }
  }
  const materials: CraftMaterial[] = [];
  const seen = new Set<string>(item ? [item.templateId.toLowerCase()] : []);
  for (const [rawTemplate, rawQuantity] of pairs) {
    const templateId = rawTemplate.trim();
    const quantity = boundedWhole(rawQuantity, CRAFT_QUANTITY_MAX);
    // Dev note: `*` and `,` are the link separators, so a template containing them could never round-trip.
    if (!TEMPLATE_ID.test(templateId) || quantity === null) continue;
    if (seen.has(templateId.toLowerCase())) continue;
    seen.add(templateId.toLowerCase());
    materials.push({ templateId, quantity });
    if (materials.length === CRAFT_MATERIAL_MAX) break;
  }
  return { item, count, materials };
}

/** The shareable address of a calculation. Empty parts are left out. */
export function craftingHref(recipe: CraftingRecipe): string {
  const params = new URLSearchParams();
  if (recipe.item) params.set('item', compareParam([recipe.item]));
  if (recipe.count !== 1) params.set('n', String(recipe.count));
  if (recipe.materials.length)
    params.set('materials', recipe.materials.map((entry) => `${entry.templateId}*${entry.quantity}`).join(','));
  const query = params.toString();
  return query ? `/market/crafting?${query}` : '/market/crafting';
}

/** Add a material (quantity 1 unless given), or change its quantity if it is already listed. */
export function withMaterial(recipe: CraftingRecipe, templateId: string, quantity = 1): CraftingRecipe {
  if (recipe.item && recipe.item.templateId.toLowerCase() === templateId.toLowerCase()) return recipe;
  const known = recipe.materials.some((entry) => entry.templateId.toLowerCase() === templateId.toLowerCase());
  const materials = known
    ? recipe.materials.map((entry) =>
        entry.templateId.toLowerCase() === templateId.toLowerCase() ? { ...entry, quantity } : entry,
      )
    : [...recipe.materials, { templateId, quantity }].slice(0, CRAFT_MATERIAL_MAX);
  return { ...recipe, materials };
}

export function withoutMaterial(recipe: CraftingRecipe, templateId: string): CraftingRecipe {
  return {
    ...recipe,
    materials: recipe.materials.filter((entry) => entry.templateId.toLowerCase() !== templateId.toLowerCase()),
  };
}

/** Pick the item to craft; it leaves the materials list if it was there. */
export function withCraftItem(recipe: CraftingRecipe, item: CompareKey): CraftingRecipe {
  return withoutMaterial({ ...recipe, item }, item.templateId);
}

// ---------------------------------------------------------------------------------------------------------------
// Pricing

/** A ladder as the server reads it, structurally, so this module stays free of server imports. */
export type CraftLadder = { status: 'ok'; orders: Order[]; truncated: boolean } | { status: 'unavailable' };

/**
 * - `priced`: enough units are listed; `cost` is what buying them cheapest first would cost.
 * - `short`: fewer units are listed than needed; `listedCost` prices the `listed` units only.
 * - `none`: the exchange lists none.
 * - `unknown`: the listings could not be read, or there were more than the dashboard reads at once, so the
 *   cheapest ones may be missing.
 */
export type PriceStatus = 'priced' | 'short' | 'none' | 'unknown';

export type PriceLine = {
  templateId: string;
  grade: number | null;
  name: string | null;
  /** Units needed, as a decimal string. */
  quantity: string;
  status: PriceStatus;
  /** Lowest listed unit price, null when unknown or nothing is listed. */
  lowest: string | null;
  /** Full cost of `quantity`, only when `priced`. */
  cost: string | null;
  /** Units listed and their cost, when `short`. */
  listed: string | null;
  listedCost: string | null;
};

const minPrice = (orders: Order[]) =>
  orders.reduce<bigint | null>(
    (low, order) => (low === null || BigInt(order.price) < low ? BigInt(order.price) : low),
    null,
  );

/** Price `quantity` units against one ladder. Never turns an unreadable or empty ladder into zero. */
export function priceLine(
  key: { templateId: string; grade: number | null; name: string | null },
  quantity: bigint,
  ladder: CraftLadder | undefined,
): PriceLine {
  const base = { ...key, quantity: quantity.toString(), lowest: null, cost: null, listed: null, listedCost: null };
  if (!ladder || ladder.status !== 'ok' || ladder.truncated) return { ...base, status: 'unknown' };
  if (!ladder.orders.length) return { ...base, status: 'none' };
  const lowest = minPrice(ladder.orders)?.toString() ?? null;
  const estimate = estimatePurchase(ladder.orders, quantity.toString());
  if (estimate.shortfall !== '0')
    return { ...base, lowest, status: 'short', listed: estimate.filled, listedCost: estimate.cost };
  return { ...base, lowest, status: 'priced', cost: estimate.cost };
}

export type CraftingTotals = {
  /** Every material priced: their sum. Otherwise null. */
  materials: string | null;
  /** Sum of the materials that could be fully priced. */
  pricedMaterials: string;
  /** Materials that are short, unlisted or unreadable. */
  unpricedMaterials: number;
  /** Buying the items outright, when enough are listed. */
  buy: string | null;
  /** buy − materials when both are known; negative means buying is cheaper. */
  saving: string | null;
  cheaper: 'craft' | 'buy' | 'same' | null;
};

export function craftingTotals(item: PriceLine | null, materials: PriceLine[]): CraftingTotals {
  const priced = materials.filter((line) => line.status === 'priced');
  const pricedSum = priced.reduce((sum, line) => sum + BigInt(line.cost!), 0n);
  const complete = materials.length > 0 && priced.length === materials.length;
  const buy = item?.status === 'priced' ? BigInt(item.cost!) : null;
  const saving = complete && buy !== null ? buy - pricedSum : null;
  return {
    materials: complete ? pricedSum.toString() : null,
    pricedMaterials: pricedSum.toString(),
    unpricedMaterials: materials.length - priced.length,
    buy: buy === null ? null : buy.toString(),
    saving: saving === null ? null : saving.toString(),
    cheaper: saving === null ? null : saving > 0n ? 'craft' : saving < 0n ? 'buy' : 'same',
  };
}

export type CraftingView = {
  readAt: string;
  count: number;
  item: PriceLine;
  /** Quantities here are already multiplied by `count`. */
  materials: PriceLine[];
  totals: CraftingTotals;
  catalog: 'ok' | 'unavailable' | 'not-configured';
};
