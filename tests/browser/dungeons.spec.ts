import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

async function signIn(page: import('@playwright/test').Page) {
  const member = await fakeConsole.newMember('Arrakis Demo');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
}

test('dungeon records, filters, recent runs and personal records come from the documented endpoints', async ({
  page,
}) => {
  await signIn(page);
  await page.goto('/dungeons');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const table = page.getByRole('table', { name: 'Fastest run per dungeon and difficulty' });
  await expect(table).toBeVisible();
  await expect(page.getByText('9 records · 36 runs counted')).toBeVisible();
  await expect(table.getByText('Spice Refinery').first()).toBeVisible();
  const highlights = page.getByRole('region', { name: 'Leaderboard highlights' });
  await expect(highlights.getByText('Fastest clear')).toBeVisible();
  await expect(highlights.getByRole('list', { name: 'Top record holders' }).locator('li').first()).toBeVisible();
  await page.getByLabel('Party size').selectOption('group');
  const groupRows = await table.locator('tbody tr').count();
  expect(groupRows).toBeLessThan(9);
  await page.getByLabel('Party size').selectOption('any');
  await expect(table.locator('tbody tr')).toHaveCount(9);

  await page.getByLabel('Search').fill('Shipwreck');
  await expect(table.locator('tbody tr')).toHaveCount(3);
  await page.getByLabel('Search').fill('no-such-dungeon');
  await expect(page.getByText('No records match these filters')).toBeVisible();
  await page.getByLabel('Search').fill('');

  // Sort order for screen readers (#135): the caption names the order, the sorted column carries aria-sort, and a
  // change is announced in a polite status region.
  await expect(table.locator('caption')).toHaveText(
    'Fastest run per dungeon and difficulty. Sorted by dungeon, A to Z.',
  );
  await expect(table.getByRole('columnheader', { name: 'Dungeon' })).toHaveAttribute('aria-sort', 'ascending');
  const announcement = page.locator('p[role="status"][aria-live="polite"]');
  await expect(announcement).toHaveText('');
  await page.getByLabel('Sort by').selectOption('runs');
  await expect(announcement).toHaveText('Sorted by most runs first.');
  await expect(table.getByRole('columnheader', { name: 'Runs', exact: true })).toHaveAttribute(
    'aria-sort',
    'descending',
  );
  await expect(table.getByRole('columnheader', { name: 'Dungeon' })).not.toHaveAttribute('aria-sort', /.*/);
  await page.getByLabel('Sort by').selectOption('dungeon');

  await page.getByRole('link', { name: 'Recent runs' }).click();
  await expect(page.getByRole('list', { name: 'Recent dungeon runs' })).toBeVisible();
  await expect(page.getByText(/36 matching of 36 runs/)).toBeVisible();
  const pager = page.getByRole('navigation', { name: 'Run pages' });
  await pager.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('list', { name: 'Recent dungeon runs' }).locator('li')).toHaveCount(11);

  await page.getByRole('link', { name: 'My records' }).click();
  const mine = page.getByRole('table', { name: 'Your best run per dungeon and difficulty' });
  await expect(mine).toBeVisible();
  await expect(mine.getByRole('columnheader', { name: 'Vs server record' })).toBeVisible();
  await expect(page.getByText(/personal bests? · you hold/)).toBeVisible();

  const requests = await fakeConsole.requests();
  const dungeonPaths = requests.map((request) => request.path).filter((path) => path.startsWith('/api/dungeons'));
  expect(dungeonPaths.every((path) => /^\/api\/dungeons\/(leaderboard|runs)(\?|$)/.test(path))).toBe(true);
});

test('the leaderboard fits desktop and mobile without horizontal scrolling', async ({ page }, info) => {
  await signIn(page);
  for (const [name, width, height] of [
    ['dungeon-leaderboard-desktop.png', 1440, 1000],
    ['dungeon-leaderboard-mobile.png', 393, 852],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/dungeons');
    await expect(page.getByText('9 records · 36 runs counted')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    await page.screenshot({ path: info.outputPath(name), fullPage: true, animations: 'disabled' });
  }
});

test('the weekly dungeon runs race has its own tab', async ({ page }) => {
  await signIn(page);
  await page.goto('/dungeons?tab=weekly');
  await expect(page.getByRole('link', { name: 'This week' })).toHaveAttribute('aria-current', 'page');
  const week = page.getByRole('region', { name: 'This week' });
  await expect(week.getByText('Week ends in')).toBeVisible();
  await expect(week.getByText('Ranking only')).toBeVisible();
  await expect(page.getByRole('region', { name: 'How the weekly board works' })).toContainText(
    'one run for each character',
  );
  await expect(page.getByText('No dungeon runs recorded yet this week')).toBeVisible();
});
