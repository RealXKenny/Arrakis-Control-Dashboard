import '../../../lib/assert-server';
import { ReadCache } from '../../../lib/cache/read-cache';
import { MARKET_PAGE_SIZE, normalizeMarketPage } from '../normalize';
import { priceIndex, type IndexPoint } from '../price-index';
import { readConsolePage } from './history-recorder';
import { readDailyPrices } from './planner-store';

/** The index reads the same most listed part of the market as the daily report, and only reads. */
const INDEX_PAGES = 8;

export async function buildPriceIndex(
  readPage: (page: number) => Promise<unknown> = readConsolePage,
  readDays: typeof readDailyPrices = readDailyPrices,
): Promise<IndexPoint[]> {
  const series: Parameters<typeof priceIndex>[0][number][] = [];
  for (let page = 1; page <= INDEX_PAGES; page += 1) {
    const data = normalizeMarketPage(await readPage(page), { page });
    if (!data) throw new Error('The market returned data we could not read.');
    for (const item of data.items) if (item.templateId) series.push((await readDays(item.templateId, item.grade)).days);
    if (page >= data.pageCount || data.items.length < MARKET_PAGE_SIZE) break;
  }
  return priceIndex(series);
}

const cache = new ReadCache<IndexPoint[]>(
  (value) => JSON.stringify(value).length,
  () => true,
  { ttlMs: 30 * 60_000, maxEntries: 1 },
);

/** The index, computed at most once every half hour; empty when it cannot be read. */
export async function marketPriceIndex(): Promise<IndexPoint[]> {
  try {
    return (await cache.get('index', () => buildPriceIndex())).data;
  } catch {
    return [];
  }
}
