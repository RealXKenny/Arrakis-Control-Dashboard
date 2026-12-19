import { readFileSync } from 'node:fs';

/**
 * Page speed budgets (#110): the budget file, the breach messages and the job-summary table, shared by
 * `tests/browser/page-speed.spec.ts` (which measures) and `tests/unit/testing/page-speed-budgets.test.ts` (which checks
 * the file and the messages without a browser).
 */

export type PageBudget = { jsKiB: number; weightKiB: number; loadMs: number };
export type PageSpeedBudgets = { pages: Record<string, { name: string; budget: PageBudget }> };
export type PageReading = { jsKiB: number; scripts: number; weightKiB: number; loadMs: number; lcpMs: number | null };

export const PAGE_SPEED_BUDGETS_FILE = 'tests/browser/page-speed-budgets.json';

export function readPageSpeedBudgets(file = PAGE_SPEED_BUDGETS_FILE): PageSpeedBudgets {
  return JSON.parse(readFileSync(file, 'utf8')) as PageSpeedBudgets;
}

/** One readable line per measure over its budget: page, path, measure, reading, budget and the overshoot. */
export function budgetBreaches(path: string, name: string, reading: PageReading, budget: PageBudget): string[] {
  const lines: string[] = [];
  const over = (label: string, value: number, limit: number, unit: string) =>
    lines.push(
      `${name} (${path}): ${label} is ${value} ${unit}, over its ${limit} ${unit} budget by ${value - limit} ${unit}.`,
    );
  if (reading.jsKiB > budget.jsKiB) over('JavaScript', reading.jsKiB, budget.jsKiB, 'KiB');
  if (reading.weightKiB > budget.weightKiB) over('page weight', reading.weightKiB, budget.weightKiB, 'KiB');
  if (reading.loadMs > budget.loadMs) over('load time', reading.loadMs, budget.loadMs, 'ms');
  return lines;
}

/** The Markdown table written to the GitHub job summary and attached to the test report. */
export function pageSpeedReport(
  rows: { path: string; name: string; reading: PageReading; budget: PageBudget }[],
  failures: string[],
): string {
  return [
    '### Page speed budgets',
    '',
    'Reading / budget. Sizes are uncompressed; load time is `loadEventEnd`; LCP is reported, not budgeted.',
    '',
    '| Page | Path | JavaScript | Page weight | Load time | LCP |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows.map(
      ({ path, name, reading, budget }) =>
        `| ${name} | \`${path}\` | ${reading.jsKiB} / ${budget.jsKiB} KiB (${reading.scripts} files) | ${reading.weightKiB} / ${budget.weightKiB} KiB | ${reading.loadMs} / ${budget.loadMs} ms | ${reading.lcpMs === null ? 'n/a' : `${reading.lcpMs} ms`} |`,
    ),
    '',
    failures.length
      ? `**Over budget:**\n\n${failures.map((line) => `- ${line}`).join('\n')}`
      : 'All pages are within budget.',
    '',
  ].join('\n');
}
