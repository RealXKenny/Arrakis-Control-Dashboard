import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('advent calendar shows 25 doors and reveals only opened gifts', async ({ page }) => {
  const me = await fakeConsole.newMember('Advent Elf');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/advent');
  await expect(page.getByRole('heading', { level: 1, name: 'Advent calendar' })).toBeVisible();
  for (let day = 1; day <= 25; day++) await expect(page.getByLabel(`Door ${day}`, { exact: true })).toBeVisible();

  const view = await (await page.request.get('/api/v2/advent?view=public')).json();
  expect(view.doors).toHaveLength(25);
  for (const door of view.doors) expect(door.gift === null).toBe(!door.open);
  const opened = view.doors.filter((door: { open: boolean }) => door.open).length;
  await expect(page.getByRole('button', { name: /^Door \d+ Tap to open$/ })).toHaveCount(
    view.phase === 'open' ? opened : 0,
  );

  if (view.phase !== 'open' || !opened) return;
  // Opened doors stay shut until the member opens them, so the gift is a surprise.
  await expect(page.getByLabel('Door 1', { exact: true })).not.toContainText(view.doors[0].gift.name);
  await page.getByRole('button', { name: 'Door 1 Tap to open', exact: true }).click();
  await expect(page.getByLabel('Door 1', { exact: true })).toContainText(view.doors[0].gift.name);
  // The fixture Console is plain HTTP, so in-game delivery is off: the claim is kept until delivery is set up.
  await expect(page.getByLabel('Door 1', { exact: true })).toContainText('Arrives when you log out');
  await expect(page.locator('p', { hasText: 'gifts claimed' })).toHaveText(/^1\s*\/\s*25 gifts claimed$/);
});
