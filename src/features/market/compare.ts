/**
 * Side-by-side item comparison (#169). Browser-safe and zod-free: the link format, its parser and the table rows.
 *
 * A comparison is only its link, `/market/compare?items=<template>[:<grade>],...`, so sharing the address shares the
 * comparison and nothing is stored. The page reads two to four items; every value the Console or the dashboard
 * cannot back with a reading is shown as unknown, never as zero.
 */
import { TEMPLATE_ID, type LadderView } from './planner';
import type { DailyPriceSummary } from './daily-prices';

export const COMPARE_MIN = 2;
export const COMPARE_MAX = 4;

export type CompareKey = { templateId: string; grade: number | null };

/**
 * Parse the `items` parameter. Entries are `template` or `template:grade` (grade 0–99), separated by commas. Invalid
 * entries are dropped, duplicates (same template, case-insensitive, and grade) are kept once, and at most
 * {@link COMPARE_MAX} survive, so a hostile link can never widen the read.
 */
export function parseCompareItems(raw: string | string[] | undefined | null): CompareKey[] {
  const text = Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '');
  const out: CompareKey[] = [];
  const seen = new Set<string>();
  for (const part of text.slice(0, 1200).split(',')) {
    const match = /^(.+?)(?::([0-9]{1,2}))?$/.exec(part.trim());
    if (!match || !TEMPLATE_ID.test(match[1]!) || /:/.test(match[1]!)) continue;
    const key: CompareKey = { templateId: match[1]!, grade: match[2] === undefined ? null : Number(match[2]) };
    const id = `${key.templateId.toLowerCase()}\0${key.grade ?? '*'}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(key);
    if (out.length === COMPARE_MAX) break;
  }
  return out;
}

export function compareParam(items: readonly CompareKey[]): string {
  return items.map((item) => (item.grade === null ? item.templateId : `${item.templateId}:${item.grade}`)).join(',');
}

/** The shareable address of a comparison. */
export function compareHref(items: readonly CompareKey[]): string {
  return items.length ? `/market/compare?${new URLSearchParams({ items: compareParam(items) })}` : '/market/compare';
}

/** Add an item to a comparison link, keeping at most {@link COMPARE_MAX} (the oldest one makes room). */
export function withCompareItem(items: readonly CompareKey[], item: CompareKey): CompareKey[] {
  const rest = items.filter(
    (entry) => entry.templateId.toLowerCase() !== item.templateId.toLowerCase() || entry.grade !== item.grade,
  );
  return [...rest, item].slice(-COMPARE_MAX);
}

/** One compared item as the API returns it. `null` always means unknown. */
export type CompareItem = CompareKey & {
  name: string | null;
  /** From the Console's own item catalog; null when the catalog has no row for the item or could not be read. */
  category: string | null;
  source: string | null;
  stackSize: number | null;
  requiredDlc: string | null;
  ladder: LadderView;
  daily: DailyPriceSummary | null;
};

export type CompareView = {
  readAt: string;
  items: CompareItem[];
  /** False when the item catalog could not be read, so every stat is unknown rather than missing from the game. */
  catalog: 'ok' | 'unavailable' | 'not-configured';
};

/** One table row: a label and one cell per item, `null` for unknown. */
export type CompareRow = { label: string; group: 'stats' | 'materials' | 'market'; cells: (string | null)[] };

const usable = (ladder: LadderView) => (ladder.status === 'ok' && !ladder.truncated ? ladder.summary : null);

/**
 * The comparison table, pure so the page and the tests read the same rows. Prices stay decimal strings for the page
 * to format. Materials are always unknown: the Console publishes no recipes, and a guessed recipe would be worse
 * than none.
 */
export function compareRows(view: CompareView): CompareRow[] {
  const cells = <T>(pick: (item: CompareItem) => T | null | undefined, text: (value: T) => string = String) =>
    view.items.map((item) => {
      const value = pick(item);
      return value === null || value === undefined ? null : text(value);
    });
  return [
    { label: 'Grade', group: 'stats', cells: cells((item) => item.grade) },
    { label: 'Category', group: 'stats', cells: cells((item) => item.category) },
    { label: 'Source', group: 'stats', cells: cells((item) => item.source) },
    { label: 'Stack size', group: 'stats', cells: cells((item) => item.stackSize) },
    { label: 'Required DLC', group: 'stats', cells: cells((item) => item.requiredDlc) },
    { label: 'Materials', group: 'materials', cells: view.items.map(() => null) },
    { label: 'Lowest ask', group: 'market', cells: cells((item) => usable(item.ladder)?.lowest) },
    { label: 'Lowest player ask', group: 'market', cells: cells((item) => usable(item.ladder)?.player.lowest) },
    { label: 'Lowest broker ask', group: 'market', cells: cells((item) => usable(item.ladder)?.broker.lowest) },
    { label: 'Units listed', group: 'market', cells: cells((item) => usable(item.ladder)?.stock) },
    { label: 'Sell orders', group: 'market', cells: cells((item) => usable(item.ladder)?.orders) },
    { label: '30-day low', group: 'market', cells: cells((item) => item.daily?.low) },
    { label: '30-day high', group: 'market', cells: cells((item) => item.daily?.high) },
  ];
}
