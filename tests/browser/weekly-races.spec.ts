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

test('/pvp shows past weeks with a week picker, the final top 10 and prizes paid (#117)', async ({ page }) => {
  const me = await fakeConsole.newMember('History Reader');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/pvp?tab=weekly');
  const past = page.getByRole('region', { name: 'Past weeks' });
  await expect(past.getByRole('rowheader', { name: 'Feyd Rautha' })).toBeVisible();
  await expect(past.getByText('14 kills')).toBeVisible();
  const prizes = past.getByRole('list', { name: 'Prizes paid' });
  await expect(prizes.getByRole('listitem').first()).toContainText('50,000');
  await expect(prizes.getByRole('listitem').first()).toContainText('Paid');
  await expect(prizes.getByRole('listitem').nth(1)).toContainText('Not collected yet');
  const picker = past.getByRole('combobox', { name: 'Week of' });
  await expect(picker.locator('option')).toHaveCount(2);
  await picker.selectOption({ index: 1 });
  await expect(past.getByRole('rowheader', { name: 'Duncan Idaho' })).toBeVisible();
  await expect(past.getByText('That week had no prizes.')).toBeVisible();
});
