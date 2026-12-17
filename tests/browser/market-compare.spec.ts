import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
test.afterEach(async () => {
  await fakeConsole.reset();
});

/* #169: compare items side by side from a market row, add one by search, and share the link. */
test('members compare items side by side, with unknowns marked, at 320px', async ({ page }) => {
  const member = await fakeConsole.newMember('Comparer');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.setViewportSize({ width: 320, height: 700 });
  const spice = {
    template_id: 'spice',
    display_name: 'Spice',
    quality_level: 1,
    listing_count: 2,
    total_stock: 10,
    lowest_price: '9007199254740993',
  };
  // A second item that the fake item catalog knows (FixtureItem_00, category "resources").
  const fixture = { ...spice, template_id: 'FixtureItem_00', display_name: 'Fixture item 0', quality_level: null };
  await fakeConsole.setShared({
    market: {
      buyback: { buybackPercent: 60 },
      stats: { totalListings: 3 },
      items: { rows: [spice, fixture], totalCount: 2 },
      listings: {
        rows: [
          { id: 'order', owner_id: 'seller-secret-1', owner_type: 'player', stock: 10, item_price: '9007199254740993' },
        ],
      },
    },
  });

  await page.goto('/market?q=Spice');
  await page.getByRole('link', { name: 'Compare Spice with other items' }).click();
  await expect(page.getByRole('heading', { name: 'Compare items', exact: true })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Compared items' })).toContainText('spice');
  await expect(page.getByText('Add one more item to see the comparison.')).toBeVisible();

  const find = page.getByRole('form', { name: 'Find an item' });
  await find.getByLabel('Find an item').fill('Fixture');
  await find.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('list', { name: 'Search results' })).toContainText('In the comparison');
  await page.getByRole('link', { name: 'Add Fixture item 0 to the comparison' }).click();

  const table = page.getByRole('table', { name: 'Compared items' });
  const row = (label: string) =>
    table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: label, exact: true }) });
  await expect(table).toBeVisible();
  await expect(row('Lowest ask')).toContainText('9,007,199,254,740,993');
  await expect(row('Materials')).toContainText('Unknown');
  await expect(row('Category')).toContainText('resources');
  await expect(row('Category')).toContainText('Unknown');
  await expect(page.locator('body')).not.toContainText('seller-secret-1');
  await expect(page.getByLabel('Link to this comparison')).toHaveValue(/\/market\/compare\?items=spice/);
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth + 1)).toBe(true);

  // The shared link opens the same comparison.
  const link = await page.getByLabel('Link to this comparison').inputValue();
  await page.goto(link);
  await expect(page.getByRole('table', { name: 'Compared items' })).toBeVisible();
});
