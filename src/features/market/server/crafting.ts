import '../../../lib/assert-server';
import { json, requireApiSession } from '../../../server/http';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { spendReadBudget } from '../../../server/read-budget';
import { loadItemCatalog } from '../../seasons/server/item-catalog';
import { craftingTotals, parseCraftingRecipe, priceLine, type CraftingRecipe, type CraftingView } from '../crafting';
import { ladderKey, readLadders } from './price-ladder';

/**
 * Price one crafting calculation (#142) for a signed-in member: 20 per account per minute plus the shared read
 * budget, both checked before any upstream read. Reads only the Console's item catalog (shared cache, for names) and
 * the current listing ladders of the item and its materials (shared 15-second cache, three at a time), at most
 * 13 ladders. Seller identities never leave the server; only quantities and costs do. Used by the page and the API,
 * so both enforce the same limits.
 *
 * @throws AppError 429 when the account limit or read budget is spent, 400 without an item or materials.
 */
export async function readCraftingCost(
  userId: string,
  recipe: CraftingRecipe,
  signal?: AbortSignal,
): Promise<CraftingView> {
  const limit = await checkRateLimit(`v2:market-crafting:${userId}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) throw new AppError('Calculation limit reached. Try again shortly.', 429, 'RATE_LIMITED', true);
  const item = recipe.item;
  if (!item || !recipe.materials.length)
    throw new AppError('Pick an item and at least one material.', 400, 'INVALID_RECIPE', true);
  const budget = await spendReadBudget();
  if (!budget.allowed)
    throw new AppError('Market read capacity reached. Try again shortly.', 429, 'RATE_LIMITED', true);
  const materialKeys = recipe.materials.map((entry) => ({ templateId: entry.templateId, grade: null }));
  const [catalog, ladders] = await Promise.all([loadItemCatalog(), readLadders([item, ...materialKeys], signal)]);
  const names = new Map((catalog?.items ?? []).map((row) => [row.id.toLowerCase(), row.name]));
  const nameOf = (templateId: string) => names.get(templateId.toLowerCase()) ?? null;
  const count = BigInt(recipe.count);
  const itemLine = priceLine(
    { templateId: item.templateId, grade: item.grade, name: nameOf(item.templateId) },
    count,
    ladders.get(ladderKey(item.templateId, item.grade)),
  );
  const materials = recipe.materials.map((entry) =>
    priceLine(
      { templateId: entry.templateId, grade: null, name: nameOf(entry.templateId) },
      BigInt(entry.quantity) * count,
      ladders.get(ladderKey(entry.templateId, null)),
    ),
  );
  return {
    readAt: new Date().toISOString(),
    count: recipe.count,
    item: itemLine,
    materials,
    totals: craftingTotals(itemLine, materials),
    catalog: catalog === undefined ? 'not-configured' : catalog === null ? 'unavailable' : 'ok',
  };
}

/** `GET /api/v2/market/crafting?item=<template>[:<grade>]&n=<count>&materials=<template>*<quantity>,…` (#142). */
export async function getMarketCrafting(request: Request) {
  const session = await requireApiSession();
  const params = Object.fromEntries(new URL(request.url).searchParams);
  return json(await readCraftingCost(session.user.id, parseCraftingRecipe(params), request.signal));
}
