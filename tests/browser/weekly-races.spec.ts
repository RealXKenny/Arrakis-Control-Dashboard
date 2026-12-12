import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

for (const board of [
  { path: '/pvp', empty: 'No PvP kills recorded yet this week', how: 'Every player you kill this week counts' },
  { path: '/playtime', empty: 'No playtime recorded yet this week', how: 'Every hour you play this week counts' },
]) {
  test(`${board.path} has a weekly race tab with bank prizes`, async ({ page }) => {
    const me = await fakeConsole.newMember('Weekly Racer');
    await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
    await page.goto(`${board.path}?tab=weekly`);
    await expect(page.getByRole('link', { name: 'This week' })).toHaveAttribute('aria-current', 'page');
    const week = page.getByRole('region', { name: 'This week' });
    await expect(week.getByText('Week ends in')).toBeVisible();
    await expect(week.getByText('Ranking only')).toBeVisible();
    await expect(page.getByRole('region', { name: 'How it works' })).toContainText(board.how);
    await expect(page.getByRole('region', { name: 'How it works' })).toContainText('player bank');
    await expect(page.getByText(board.empty)).toBeVisible();
    // The all-time board is one click away.
    await page.getByRole('link', { name: 'All time' }).click();
    await expect(page.getByRole('link', { name: 'All time' })).toHaveAttribute('aria-current', 'page');
  });
}
