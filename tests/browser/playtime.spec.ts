import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('Playtime leaderboard ranks characters by total time played', async ({ page }) => {
  const me = await fakeConsole.newMember('Water Seller');
  await fakeConsole.setShared({
    players: {
      rows: [
        { actor_id: 101, character_name: 'Spice Veteran', total_playtime_seconds: 1_234_567 },
        { actor_id: 102, character_name: 'Water Seller', total_playtime_seconds: 36_000 },
        { actor_id: 103, character_name: 'New Arrival', total_playtime_seconds: 600 },
        { actor_id: 104, character_name: 'No Record' },
      ],
      totalCount: 4,
    },
  });
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/playtime');
  await expect(page.getByRole('heading', { level: 1, name: 'Playtime leaderboard' })).toBeVisible();
  const table = page.getByRole('table', { name: 'Characters ranked by time played' });
  await expect(table.locator('tbody tr')).toHaveCount(3);
  await expect(table.locator('tbody tr').first()).toContainText('Spice Veteran');
  await expect(table.locator('tbody tr').first()).toContainText('342h 56m');
  await expect(table.locator('tbody tr').nth(2)).toContainText('0h 10m');
  const highlights = page.getByRole('region', { name: 'Leaderboard highlights' });
  await expect(highlights).toContainText('Most time played');
  await expect(highlights).toContainText('Spice Veteran');
});
