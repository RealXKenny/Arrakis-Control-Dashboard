import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
test.afterEach(async () => {
  await fakeConsole.reset();
});

/* #142: pick an item, add its materials by search, and compare crafting with buying, at 320px. */
test('members price a craft against buying the item, without JavaScript-only steps, at 320px', async ({ page }) => {
  const member = await fakeConsole.newMember('Crafter');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.setViewportSize({ width: 320, height: 700 });
  // Item ids no other spec prices: listing ladders sit in the server's shared 15-second cache, which
  // `fakeConsole.reset()` does not clear, so an id another spec just read would show that spec's prices.
  const crafted = {
    template_id: 'FixtureItem_42',
    display_name: 'Fixture item 42',
    quality_level: 1,
    listing_count: 1,
    total_stock: 10,
    lowest_price: '50',
  };
  const fixture = { ...crafted, template_id: 'FixtureItem_41', display_name: 'Fixture item 41', quality_level: null };
  await fakeConsole.setShared({
    market: {
      buyback: { buybackPercent: 60 },
      stats: { totalListings: 2 },
      items: { rows: [crafted, fixture], totalCount: 2 },
      // Every ladder reads these orders: 10 units at 50.
      listings: {
        rows: [{ id: 'order', owner_id: 'seller-secret-1', owner_type: 'player', stock: 10, item_price: '50' }],
      },
    },
  });

  await page.goto('/market');
  await page.getByRole('link', { name: 'Crafting cost' }).click();
  await expect(page.getByRole('heading', { name: 'Crafting cost', exact: true })).toBeVisible();

  const find = page.getByRole('form', { name: 'Find an item' });
  await find.getByLabel('Find an item').fill('Fixture item 42');
  await find.getByRole('button', { name: 'Search' }).click();
  await page.getByRole('link', { name: 'Craft Fixture item 42' }).click();

  await find.getByLabel('Find an item').fill('Fixture item 41');
  await find.getByRole('button', { name: 'Search' }).click();
  await page.getByRole('link', { name: 'Add Fixture item 41 as a material' }).click();
  await expect(page.getByRole('list', { name: 'Search results' })).toContainText('In the materials');

  const materials = page.getByRole('form', { name: 'Materials' });
  await materials.getByRole('spinbutton', { name: 'Fixture item 41' }).fill('3');
  await materials.getByRole('button', { name: 'Update' }).click();

  const table = page.getByRole('table', { name: 'Material costs' });
  const verdict = page.getByRole('region', { name: 'Craft or buy' }).getByRole('status');
  await expect(table).toContainText('Fixture item 41');
  await expect(table).toContainText('150');
  await expect(verdict).toContainText('Buying is cheaper by');
  await expect(verdict).toContainText('100');
  // The quantity field must not leak into the search box.
  await expect(find.getByLabel('Find an item')).toHaveValue('Fixture item 41');
  await expect(page.locator('body')).not.toContainText('seller-secret-1');
  await expect(page.getByLabel('Link to this calculation')).toHaveValue(/\/market\/crafting\?item=FixtureItem_42/);
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth + 1)).toBe(true);

  // Ten listed units cannot cover 30: the material is short and the comparison waits.
  await materials.getByRole('spinbutton', { name: 'How many to craft' }).fill('10');
  await materials.getByRole('button', { name: 'Update' }).click();
  await expect(table).toContainText('Not enough listed');
  await expect(verdict).toContainText('Not every price is known');

  const link = await page.getByLabel('Link to this calculation').inputValue();
  await page.goto(link);
  await expect(page.getByRole('table', { name: 'Material costs' })).toContainText('Not enough listed');
});
