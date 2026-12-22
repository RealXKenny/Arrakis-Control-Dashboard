import '../../../lib/assert-server';
import { ReadCache } from '../../../lib/cache/read-cache';
import { MARKET_PAGE_SIZE, normalizeMarketPage, type MarketItem } from '../normalize';
import type { PricePoint } from '../planner';
import { readConsolePage } from './history-recorder';
import { readPricePoints } from './planner-store';

/**
 * The biggest price moves of the last day for the bot's daily market report (#124). It reads the most listed part of the
 * shared market and compares each item's observed lowest asks; it never interpolates and only reads.
 */
const REPORT_PAGES = 8;
const REPORT_MOVES = 5;
/** A price with fewer listings than this moves on one seller's whim. */
const MIN_LISTINGS = 3n;
const HOUR_MS = 3_600_000;

export type MarketMove = { name: string; grade: number | null; from: string; to: string; changePercent: number };
export type MarketReport = { checked: number; up: MarketMove[]; down: MarketMove[] };

/**
 * Pure: an item's move over the last 24 hours, or null when it was not observed for at least 12 of them, has no
 * reading from the last 2 hours, or moved by less than one percent.
 */
export function dayMove(points: PricePoint[], now: number): { from: string; to: string; changePercent: number } | null {
  const seen = points
    .flatMap((point) => {
      const at = Date.parse(point.at);
      return point.lowest != null && now - at <= 24 * HOUR_MS && at <= now ? [{ at, lowest: point.lowest }] : [];
    })
    .sort((a, b) => a.at - b.at);
  const first = seen[0];
  const last = seen[seen.length - 1];
  if (!first || !last || last.at - first.at < 12 * HOUR_MS || now - last.at > 2 * HOUR_MS) return null;
  const from = BigInt(first.lowest);
  if (from === 0n) return null;
  // Per mille in BigInt, so a price in the billions keeps its decimal.
  const changePercent = Number(((BigInt(last.lowest) - from) * 1000n) / from) / 10;
  return Math.abs(changePercent) < 1 ? null : { from: first.lowest, to: last.lowest, changePercent };
}

export async function buildMarketReport(
  now = Date.now(),
  readPage: (page: number) => Promise<unknown> = readConsolePage,
  readPoints: typeof readPricePoints = readPricePoints,
): Promise<MarketReport> {
  const items: MarketItem[] = [];
  for (let page = 1; page <= REPORT_PAGES; page += 1) {
    const data = normalizeMarketPage(await readPage(page), { page });
    if (!data) throw new Error('The market returned data we could not read.');
    items.push(...data.items.filter((item) => item.templateId && BigInt(item.listings ?? '0') >= MIN_LISTINGS));
    if (page >= data.pageCount || data.items.length < MARKET_PAGE_SIZE) break;
  }
  const moves: MarketMove[] = [];
  for (const item of items) {
    const move = dayMove((await readPoints(item.templateId, item.grade)).points, now);
    if (move) moves.push({ name: item.name, grade: item.grade, ...move });
  }
  moves.sort((a, b) => b.changePercent - a.changePercent);
  return {
    checked: items.length,
    up: moves.filter((move) => move.changePercent > 0).slice(0, REPORT_MOVES),
    down: moves
      .filter((move) => move.changePercent < 0)
      .reverse()
      .slice(0, REPORT_MOVES),
  };
}

const reports = new ReadCache<MarketReport>(
  (value) => JSON.stringify(value).length,
  () => true,
  { ttlMs: 30 * 60_000, maxEntries: 1 },
);

/** The report, computed at most once every half hour. */
export async function marketReport(): Promise<MarketReport> {
  return (await reports.get('day', () => buildMarketReport())).data;
}
