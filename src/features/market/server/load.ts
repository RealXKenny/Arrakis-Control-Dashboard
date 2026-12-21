import '../../../lib/assert-server';
import { getDuneClient } from '../../../server/integrations/dune';
import { ReadCache } from '../../../lib/cache/read-cache';
import { LastGood, type StaleReading } from '../../../lib/cache/last-good';
import { AppError } from '../../../lib/errors';
import { logger } from '../../../lib/logger';
import type { DashboardSession } from '../../auth/server/session-store';
import { MARKET_PAGE_SIZE, normalizeMarketPage, type MarketPage, type MarketQuery } from '../normalize';
import { itemImage } from '../../player/item-image';
import { ownMarketItems } from './my-listings';
import { spendReadBudget } from '../../../server/read-budget';
import { recordMarketSamples, withTrends } from './market-trends';

export type MarketResult =
  | { status: 'ok'; data: MarketPage; stale?: StaleReading }
  | { status: 'limited'; retryAfter: number }
  | { status: 'unavailable'; message: string };

const SORTS: Record<MarketQuery['sort'], [column: string, direction: 'asc' | 'desc']> = {
  listed: ['listing_count', 'desc'],
  price: ['lowest_price', 'asc'],
  name: ['display_name', 'asc'],
};

// Shared listings are identical for every viewer, so one short-lived cache absorbs bursts of 100
// concurrent readers into a single upstream call per distinct query.
const sharedPages = new ReadCache<MarketPage | null>(
  (value) => JSON.stringify(value).length,
  (value) => value !== null,
  { ttlMs: 15_000, maxEntries: 200 },
);

// A failed refresh shows the last good page for the same query with an "as of" time instead of an empty box.
const lastPages = new LastGood<MarketPage>({ maxEntries: 300 });

function upstreamQuery(query: MarketQuery, owner: 'all' | 'player'): URLSearchParams {
  const [sortColumn, sortDirection] = SORTS[query.sort];
  return new URLSearchParams({
    page: String(query.page - 1),
    pageSize: String(MARKET_PAGE_SIZE),
    q: query.q,
    owner,
    sortColumn,
    sortDirection,
  });
}

export async function loadMarket(query: MarketQuery, session: DashboardSession): Promise<MarketResult> {
  const budget = await spendReadBudget();
  if (!budget.allowed) return { status: 'limited', retryAfter: budget.retryAfter };

  const lastKey = `${query.owner === 'mine' ? `mine:${session.user.id}` : 'all'}:${query.sort}:${query.page}:${query.q.toLowerCase()}`;
  const fallback = (message: string): MarketResult => {
    const last = lastPages.recall(lastKey);
    return last
      ? { status: 'ok', data: last.data, stale: { savedAt: last.savedAt, message } }
      : { status: 'unavailable', message };
  };
  try {
    let page: MarketPage | null;
    if (query.owner === 'mine') {
      // Personal listings depend on who is asking, so they bypass the shared cache.
      const raw = await ownMarketItems(session, upstreamQuery(query, 'player'));
      page = normalizeMarketPage(raw, query, itemImage);
    } else {
      const key = `market:${query.sort}:${query.page}:${query.q.toLowerCase()}`;
      const entry = await sharedPages.get(key, async () => {
        const raw = await getDuneClient().request('GET', `/api/exchange/items?${upstreamQuery(query, 'all')}`);
        const fresh = normalizeMarketPage(raw, query, itemImage);
        // Best effort and off the page's path: a store hiccup never slows or breaks the market.
        if (fresh) void recordMarketSamples(fresh.items).catch(() => undefined);
        return fresh;
      });
      page = entry.data;
    }
    if (!page) return fallback('The market returned data we could not read.');
    page = { ...page, items: await withTrends(page.items) };
    lastPages.remember(lastKey, page);
    return { status: 'ok', data: page };
  } catch (error) {
    if (error instanceof AppError && error.expose) return fallback(error.message);
    logger.error('Unable to load market', error);
    return fallback('The market is unreachable right now. Try again shortly.');
  }
}
