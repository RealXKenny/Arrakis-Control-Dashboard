import { appendFileSync } from 'node:fs';
import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import {
  budgetBreaches,
  pageSpeedReport,
  readPageSpeedBudgets,
  type PageBudget,
  type PageReading,
} from '../helpers/page-speed';

/**
 * Page speed budgets (#110, January 2027 roadmap).
 *
 * Every pull request's Chromium browser job loads the Portal, the live map and the four leaderboards from the
 * production build (`next start` behind the browser fixture) with a cold cache, one fresh browser context per page,
 * and measures:
 *
 * - **JavaScript**: the uncompressed size of every script the page loaded by its `load` event (`decodedBodySize` of
 *   `script` resource entries). Uncompressed bytes depend only on the build, so they are stable from run to run.
 * - **Page weight**: the uncompressed size of the document and every resource loaded by then.
 * - **Load time**: `loadEventEnd` of the navigation, in milliseconds from the start of the navigation. CI runners are
 *   shared and slower than a desktop, so these budgets are wide and catch large regressions only.
 *
 * Budgets live in `tests/browser/page-speed-budgets.json`. A page over any budget fails this test with one line per
 * breach naming the page, the measure, the reading and the budget. Raise a budget only for growth that is intended,
 * in the same pull request, and say why. The readings are also written as a table to the GitHub job summary
 * (`GITHUB_STEP_SUMMARY`) and attached to the test report, so every run shows them even when nothing breaks.
 *
 * Only Chromium is measured: other engines report resource sizes differently (WebKit leaves `decodedBodySize` at 0
 * for some cached responses), and one engine is enough to catch growth.
 */

const budgets = readPageSpeedBudgets();

/** Collects the numbers in the page itself, from the Navigation and Resource Timing entries. */
async function measure(page: import('@playwright/test').Page): Promise<PageReading> {
  return page.evaluate(async () => {
    const lcp = await new Promise<number | null>((resolve) => {
      let latest: number | null = null;
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) latest = entry.startTime;
        });
        observer.observe({ type: 'largest-contentful-paint', buffered: true });
        setTimeout(() => {
          observer.disconnect();
          resolve(latest);
        }, 100);
      } catch {
        resolve(null);
      }
    });
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const loaded = resources.filter((entry) => entry.responseEnd <= navigation.loadEventEnd);
    const scripts = loaded.filter((entry) => entry.initiatorType === 'script');
    const bytes = (entries: PerformanceResourceTiming[]) =>
      entries.reduce((sum, entry) => sum + entry.decodedBodySize, 0);
    return {
      jsKiB: Math.round(bytes(scripts) / 1024),
      scripts: scripts.length,
      weightKiB: Math.round((bytes(loaded) + navigation.decodedBodySize) / 1024),
      loadMs: Math.round(navigation.loadEventEnd),
      lcpMs: lcp === null ? null : Math.round(lcp),
    };
  });
}

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('key pages stay within their JavaScript, page weight and load time budgets', async ({
  browser,
  browserName,
}, testInfo) => {
  test.skip(browserName !== 'chromium', 'Page speed is measured on Chromium only.');
  test.setTimeout(180_000);
  const member = await fakeConsole.newMember('Speed Runner');
  const rows: { path: string; name: string; reading: PageReading; budget: PageBudget }[] = [];
  const failures: string[] = [];
  for (const [path, { name, budget }] of Object.entries(budgets.pages)) {
    // A fresh context per page: an empty cache, like a member opening the page from a link.
    const context = await browser.newContext({ extraHTTPHeaders: { Cookie: member.cookie } });
    const page = await context.newPage();
    try {
      await page.goto(path, { waitUntil: 'load' });
      await expect(page.locator('h1').first()).toBeVisible();
      const reading = await measure(page);
      rows.push({ path, name, reading, budget });
      failures.push(...budgetBreaches(path, name, reading, budget));
    } finally {
      await context.close();
    }
  }
  const report = pageSpeedReport(rows, failures);
  await testInfo.attach('page-speed.md', { body: report, contentType: 'text/markdown' });
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
  expect(
    failures,
    `Pages over their speed budget (tests/browser/page-speed-budgets.json):\n${failures.join('\n')}\n` +
      'Make the page lighter, or raise the budget in the same pull request if the growth is intended.',
  ).toEqual([]);
});
