import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { ReadCache } from '../../../lib/cache/read-cache';
import { getDuneClient } from '../../../server/integrations/dune';
import { normalizeMarketPage, type MarketItem } from '../normalize';
import { plannerHref, type PricePoint } from '../planner';
import { readPricePoints } from './planner-store';

/**
 * Observed price history of one market item for the bot's `/market history`. The item is found by a search on the
 * shared market listing (most listed first, optionally one grade); its observed lowest asks are folded into hourly
 * lows over the last five days. Observations only: gaps stay gaps and nothing is interpolated. Reads only.
 */
export const HISTORY_WINDOW_MS = 5 * 86_400_000;
const HOUR_MS = 3_600_000;

export type HourlyLow = { at: string; lowest: string };
export type HistorySummary = {
  low: string;
  high: string;
  first: string;
  last: string;
  /** Change from the first to the last hourly low, in percent with one decimal; null when the first is zero. */
  changePercent: number | null;
};
export type MarketHistoryItem = {
  templateId: string;
  name: string;
  grade: number | null;
  lowestPrice: string | null;
  listings: string | null;
  units: string | null;
};
export type MarketHistory = {
  item: MarketHistoryItem | null;
  /** Other items the search also matched (names and grades only), so the bot can suggest a narrower search. */
  others: Array<{ name: string; grade: number | null }>;
  hours: HourlyLow[];
  summary: HistorySummary | null;
  url: string | null;
};

const big = (value: string) => BigInt(value);

/** Pure: the lowest observed ask per UTC hour inside the window, oldest first. Points without a price are skipped. */
export function hourlyLows(points: PricePoint[], now: number, windowMs = HISTORY_WINDOW_MS): HourlyLow[] {
  const hours = new Map<number, string>();
  for (const point of points) {
    const at = Date.parse(point.at);
    if (!Number.isFinite(at) || now - at > windowMs || at > now || point.lowest == null) continue;
    const hour = Math.floor(at / HOUR_MS) * HOUR_MS;
    const known = hours.get(hour);
    if (known === undefined || big(point.lowest) < big(known)) hours.set(hour, point.lowest);
  }
  return [...hours].sort(([a], [b]) => a - b).map(([hour, lowest]) => ({ at: new Date(hour).toISOString(), lowest }));
}

/** Pure: low, high, first, last and change of hourly lows; null with fewer than two hours observed. */
export function summarizeHistory(hours: HourlyLow[]): HistorySummary | null {
  if (hours.length < 2) return null;
  let low = hours[0]!.lowest;
  let high = low;
  for (const { lowest } of hours) {
    if (big(lowest) < big(low)) low = lowest;
    if (big(lowest) > big(high)) high = lowest;
  }
  const first = hours[0]!.lowest;
  const last = hours[hours.length - 1]!.lowest;
  // Dev note: per-mille in BigInt first, so a spice price in the billions never loses its decimals to a float.
  const changePercent = big(first) === 0n ? null : Number(((big(last) - big(first)) * 1000n) / big(first)) / 10;
  return { low, high, first, last, changePercent };
}

const searches = new ReadCache<MarketItem[] | null>(
  (value) => JSON.stringify(value).length,
  (value) => value !== null,
  { ttlMs: 60_000, maxEntries: 200 },
);

/** Cached exchange search (60 s per query), shared by `/market history` and the bot's `/market-watch` (#74). */
export async function searchMarket(q: string): Promise<MarketItem[] | null> {
  const entry = await searches.get(`history:${q.toLowerCase()}`, async () => {
    const raw = await getDuneClient().request(
      'GET',
      `/api/exchange/items?${new URLSearchParams({
        page: '0',
        pageSize: '25',
        q,
        owner: 'all',
        sortColumn: 'listing_count',
        sortDirection: 'desc',
      })}`,
    );
    return normalizeMarketPage(raw, { page: 1 })?.items ?? null;
  });
  return entry.data;
}

/** Pure: the best match for a search: an exact name or template ID first, then the most listed row. */
export function pickItem(items: MarketItem[], q: string, grade: number | null): MarketItem | null {
  const wanted = items.filter((item) => item.templateId && (grade === null || item.grade === grade));
  const needle = q.trim().toLowerCase();
  return (
    wanted.find((item) => item.name.toLowerCase() === needle || item.templateId.toLowerCase() === needle) ??
    wanted[0] ??
    null
  );
}

export async function lookupMarketHistory(q: string, grade: number | null, now = Date.now()): Promise<MarketHistory> {
  const items = await searchMarket(q);
  if (!items) throw new Error('The market returned data we could not read.');
  const item = pickItem(items, q, grade);
  if (!item) return { item: null, others: [], hours: [], summary: null, url: null };
  const { points } = await readPricePoints(item.templateId, item.grade);
  const hours = hourlyLows(points, now);
  const others = items
    .filter((other) => other !== item && other.templateId)
    .slice(0, 5)
    .map((other) => ({ name: other.name, grade: other.grade }));
  return {
    item: {
      templateId: item.templateId,
      name: item.name,
      grade: item.grade,
      lowestPrice: item.lowestPrice,
      listings: item.listings,
      units: item.units,
    },
    others,
    hours,
    summary: summarizeHistory(hours),
    url: new URL(plannerHref(item), getServerEnv().APP_URL ?? 'http://localhost:3000').toString(),
  };
}
