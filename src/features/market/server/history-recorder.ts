import '../../../lib/assert-server';
import { getDuneClient } from '../../../server/integrations/dune';
import { MARKET_PAGE_SIZE, normalizeMarketPage } from '../normalize';
import { recordMarketSamples } from './market-trends';

/**
 * Background market price recorder. Every run walks the shared market listing (most listed first) and records one
 * observed lowest ask per listed item and grade, so price charts and trends fill in for every item even when no
 * member opens it. The price store already keeps at most one point per item every 10 minutes, so overlapping reads
 * from members browsing never double-count. Console GET reads only; never buys, lists or changes game state.
 */
export const MARKET_HISTORY_MAX_PAGES = 20;

export type MarketHistoryRun = { pages: number; items: number; recorded: number; failed: number };

type PageReader = (page: number) => Promise<unknown>;

export const readConsolePage: PageReader = (page) =>
  getDuneClient().request(
    'GET',
    `/api/exchange/items?${new URLSearchParams({
      page: String(page - 1),
      pageSize: String(MARKET_PAGE_SIZE),
      q: '',
      owner: 'all',
      sortColumn: 'listing_count',
      sortDirection: 'desc',
    })}`,
  );

export async function runMarketHistoryRecorder(
  readPage: PageReader = readConsolePage,
  record: typeof recordMarketSamples = recordMarketSamples,
  maxPages = MARKET_HISTORY_MAX_PAGES,
): Promise<MarketHistoryRun> {
  const run: MarketHistoryRun = { pages: 0, items: 0, recorded: 0, failed: 0 };
  const readAt = new Date().toISOString();
  for (let page = 1; page <= maxPages; page += 1) {
    const data = normalizeMarketPage(await readPage(page), { page });
    // An unreadable page ends the walk: later pages would shift under a different sort anyway.
    if (!data) {
      run.failed += 1;
      break;
    }
    run.pages += 1;
    run.items += data.items.length;
    run.recorded += data.items.filter((item) => item.templateId && item.lowestPrice !== null).length;
    await record(data.items, readAt);
    if (page >= data.pageCount || data.items.length < MARKET_PAGE_SIZE) break;
  }
  return run;
}
