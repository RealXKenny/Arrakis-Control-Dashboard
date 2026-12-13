import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('/pvp has a bounty board tab backed by the player bank', async ({ page }) => {
  const me = await fakeConsole.newMember('Bounty Hunter');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/pvp?tab=bounties');
  await expect(page.getByRole('link', { name: 'Bounties' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('region', { name: 'How it works' })).toContainText('player bank');
  await expect(page.getByRole('region', { name: 'Post a bounty' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Open bounties' })).toContainText('No bounties are up right now.');
});
