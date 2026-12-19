import '../../../lib/assert-server';
import { json, requireApiSession } from '../../../server/http';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { spendReadBudget } from '../../../server/read-budget';
import { loadItemCatalog } from '../../seasons/server/item-catalog';
import { summarizeLadder, type LadderView } from '../planner';
import { COMPARE_MIN, parseCompareItems, type CompareItem, type CompareKey, type CompareView } from '../compare';
import { lastThirtyDays, mergeDaily, dailyFromPoints, summarizeDaily } from '../daily-prices';
import { readDailyPrices, readPricePoints } from './planner-store';
import { ladderKey, readLadders, type Ladder } from './price-ladder';

function view(ladder: Ladder | undefined): LadderView {
  if (!ladder) return { status: 'unavailable', message: 'Not read.', readAt: new Date().toISOString() };
  if (ladder.status !== 'ok') return ladder;
  return {
    status: 'ok',
    summary: summarizeLadder(ladder.orders),
    rejected: ladder.rejected,
    truncated: ladder.truncated,
    readAt: ladder.readAt,
  };
}

/** 30-day low/high from the stored day entries plus recent readings; unreadable history is unknown, not an error. */
async function daily(templateId: string, grade: number | null, now: number) {
  const [points, stored] = await Promise.all([
    readPricePoints(templateId, grade).catch(() => null),
    readDailyPrices(templateId, grade).catch(() => null),
  ]);
  if (!points && !stored) return null;
  return summarizeDaily(lastThirtyDays(mergeDaily(stored?.days ?? [], dailyFromPoints(points?.points ?? [])), now));
}

/**
 * Read one comparison (#169) for a signed-in member: 20 per account per minute plus the shared read budget. Reads
 * only: the Console's item catalog (shared cache), the current listing ladders (shared 15-second cache, three at a
 * time) and the dashboard's own observed daily prices. Seller identities never leave the server; only ladder
 * summaries do. Used by the page and the API, so both enforce the same limits.
 */
export async function readComparison(userId: string, keys: CompareKey[], signal?: AbortSignal): Promise<CompareView> {
  const limit = await checkRateLimit(`v2:market-compare:${userId}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) throw new AppError('Comparison limit reached. Try again shortly.', 429, 'RATE_LIMITED', true);
  if (keys.length < COMPARE_MIN)
    throw new AppError('Pick two to four different items to compare.', 400, 'INVALID_COMPARE', true);
  const budget = await spendReadBudget();
  if (!budget.allowed)
    throw new AppError('Market read capacity reached. Try again shortly.', 429, 'RATE_LIMITED', true);
  const now = Date.now();
  const [catalog, ladders, history] = await Promise.all([
    loadItemCatalog(),
    readLadders(keys, signal),
    Promise.all(keys.map((key) => daily(key.templateId, key.grade, now))),
  ]);
  const byId = new Map((catalog?.items ?? []).map((item) => [item.id.toLowerCase(), item]));
  const items: CompareItem[] = keys.map((key, index) => {
    const row = byId.get(key.templateId.toLowerCase());
    return {
      ...key,
      name: row?.name ?? null,
      category: row && row.category !== 'unknown' ? row.category : null,
      source: row?.source ?? null,
      stackSize: row?.stackSize ?? null,
      requiredDlc: row?.requiredDlc ?? null,
      ladder: view(ladders.get(ladderKey(key.templateId, key.grade))),
      daily: history[index] ?? null,
    };
  });
  return {
    readAt: new Date(now).toISOString(),
    items,
    catalog: catalog === undefined ? 'not-configured' : catalog === null ? 'unavailable' : 'ok',
  };
}

/** `GET /api/v2/market/compare?items=<template>[:<grade>],…` (#169). */
export async function getMarketCompare(request: Request) {
  const session = await requireApiSession();
  const keys = parseCompareItems(new URL(request.url).searchParams.get('items'));
  return json(await readComparison(session.user.id, keys, request.signal));
}
