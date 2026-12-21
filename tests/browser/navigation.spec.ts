import { test, expect, expectAddress } from '../helpers/browser-test';

test('signed-out public pages show branding, appearance and sign in without private navigation', async ({ page }) => {
  for (const width of [1920, 820, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/changelog']) {
      await page.goto(path);
      const header = page.getByRole('banner');
      await expect(header.getByRole('link', { name: 'Arrakis Control home' })).toBeVisible();
      await expect(header.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
      await expect(header.getByRole('navigation')).toHaveCount(0);
      await expect(header.getByRole('button')).toHaveCount(1);
      await expect(header.getByRole('button', { name: 'Open appearance studio', exact: true })).toBeVisible();
      await expect(header.getByRole('link')).toHaveCount(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});

test('signed-in members see dashboard actions instead of sign-in prompts on public pages', async ({
  page,
  baseURL,
}) => {
  await page.context().addCookies([
    {
      name: '__Host-dashboard_session',
      value: 'browser-member-session',
      domain: new URL(baseURL!).hostname,
      path: '/',
      secure: true,
      sameSite: 'Lax',
    },
  ]);
  // There is no Home page: the root is the Portal.
  await page.goto('/');
  await expectAddress(page, /^https?:\/\/[^/]+\/$/);
  await page.goto('/changelog');
  await expect(page.getByRole('link', { name: /sign in/i })).toHaveCount(0);
  await page.goto('/login');
  await expectAddress(page, /^https?:\/\/[^/]+\/$/);
});

test('desktop lists every category in the Console-style sidebar, with notifications and account in the top bar', async ({
  page,
}) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto('/holdings');

  const primary = page.getByRole('navigation', { name: 'Primary', exact: true });
  await expect(primary).toBeVisible();
  await expect(page.getByRole('banner').getByRole('navigation', { name: 'Primary', exact: true })).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Workspace', exact: true })).toHaveCount(0);
  // The sidebar sits on the left, beside the page.
  const sidebar = await page.locator('[data-console-sidebar]').boundingBox();
  const main = await page.locator('#main').boundingBox();
  expect(sidebar!.x).toBe(0);
  expect(sidebar!.y).toBe(0);
  expect(main!.x).toBeGreaterThanOrEqual(sidebar!.x + sidebar!.width);

  // Related pages are one sidebar link (Base Info), with the pages as tabs at the top of the page.
  await expect(primary.getByRole('link', { name: 'Base Info', exact: true })).toHaveAttribute('aria-current', 'page');
  const tabs = page.getByRole('navigation', { name: 'Base Info', exact: true });
  await expect(tabs.getByRole('link')).toHaveText(['Holdings', 'Base upkeep', 'Base Storage', 'Base backups']);
  await expect(tabs.getByRole('link', { name: 'Holdings', exact: true })).toHaveAttribute('aria-current', 'page');
  // Like the Console: an uppercase heading per category over its links, nothing folded away.
  for (const label of ['Assets', 'World', 'Community', 'Server', 'Leaderboards', 'Casino', 'Personal'])
    await expect(primary.getByRole('region', { name: label, exact: true })).toBeVisible();
  await expect(primary.getByRole('button')).toHaveCount(0);
  for (const name of ['Live map', 'Base Marketplace', 'Market', 'Guilds', 'Server config', 'News & status', 'Rankings'])
    await expect(primary.getByRole('link', { name, exact: true })).toBeVisible();
  await expect(primary.getByRole('link', { name: 'Hall of fame', exact: true })).toHaveCount(0);
  await expect(primary.getByRole('link', { name: 'Administration', exact: true })).toHaveCount(0);

  // The app name and version pill head the sidebar; the top bar names the open page.
  const sidebarBox = page.locator('[data-console-sidebar]');
  await expect(sidebarBox.getByRole('link', { name: 'Arrakis Control', exact: true })).toBeVisible();
  await expect(sidebarBox.getByRole('link', { name: /^Dashboard version / })).toBeVisible();
  await expect(page.locator('[data-console-topbar-title]')).toContainText('Holdings');
  await primary.getByRole('link', { name: 'Fleet', exact: true }).click();
  await expectAddress(page, /\/vehicles$/);
  await expect(page.locator('[data-console-topbar-title]')).toContainText('Vehicles');

  // The address bar shows only the site root; a refresh reopens the same page and Back still steps through pages.
  await expect(page).toHaveURL(/^https?:\/\/[^/]+\/$/);
  await page.reload();
  await expect(page.locator('[data-console-topbar-title]')).toContainText('Vehicles');
  await expect(page).toHaveURL(/^https?:\/\/[^/]+\/$/);
  await expectAddress(page, /\/vehicles$/);
  await page.goBack();
  await expect(page.locator('[data-console-topbar-title]')).toContainText('Holdings');
  await expectAddress(page, /\/holdings$/);
  await expect(page).toHaveURL(/^https?:\/\/[^/]+\/$/);
  await page.goForward();
  await expect(page.locator('[data-console-topbar-title]')).toContainText('Vehicles');
  await expect(primary.getByRole('link', { name: 'Fleet', exact: true })).toHaveAttribute('aria-current', 'page');

  await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: /Guild applications/ })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /Guild support/ })).toHaveCount(0);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Account menu for Test member', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: 'Character profile', exact: true })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Sign out', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
});

test('mobile keeps every destination in a focus-managed drawer', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/holdings');
  await expect(page.getByRole('navigation', { name: 'Primary', exact: true })).toHaveCount(0);
  const trigger = page.getByRole('button', { name: 'Open menu', exact: true });
  await trigger.click();
  const drawer = page.getByRole('dialog', { name: 'Navigation', exact: true });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('button', { name: 'Close menu', exact: true })).toBeFocused();

  // The section holding the current page starts open; the others stay folded until tapped.
  await expect(drawer.getByRole('heading', { name: 'Assets', exact: true })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'Holdings', exact: true })).toBeVisible();
  await expect(drawer.getByRole('heading', { name: 'Base Info', exact: true })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'Base Storage', exact: true })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'Changelog', exact: true })).toBeHidden();
  await drawer.getByRole('heading', { name: 'Server', exact: true }).click();
  await expect(drawer.getByRole('heading', { name: 'News & status', exact: true })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'Changelog', exact: true })).toBeVisible();
  await drawer.getByRole('heading', { name: 'Leaderboards', exact: true }).click();
  await expect(drawer.getByRole('link', { name: 'Hall of fame', exact: true })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'Administration', exact: true })).toHaveCount(0);
  await expect(drawer.getByRole('button', { name: 'Sign out', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('the sidebar fits a 1280px desktop and scrolls on its own', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/holdings');
  const primary = page.getByRole('navigation', { name: 'Primary', exact: true });
  await expect(primary.getByRole('link', { name: 'Portal', exact: true })).toBeVisible();
  for (const label of ['Assets', 'World', 'Community', 'Server', 'Leaderboards', 'Casino', 'Personal'])
    await expect(primary.getByRole('region', { name: label, exact: true })).toBeAttached();
  await expect(primary.getByRole('link', { name: 'Reconcile transfers', exact: true })).toHaveCount(0);
  const sidebar = page.locator('[data-console-sidebar]');
  expect(await sidebar.evaluate((element) => getComputedStyle(element).overflowY)).toBe('auto');
  expect(await sidebar.evaluate((element) => element.getBoundingClientRect().bottom)).toBeLessThanOrEqual(801);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('sidebar-1280.png') });
});

// Kenny, 2.0.40: Ko-fi's floating button (fixed 16px from the bottom-left, about 65px tall) hid the Owner link.
// The browser server runs with KOFI_WIDGET=off, so these tests set the page flag and stand in a box of the same size.
async function standInKofiButton(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-kofi', '');
    const button = document.createElement('div');
    button.id = 'kofi-stand-in';
    button.style.cssText = 'position:fixed;left:16px;bottom:16px;width:180px;height:65px;pointer-events:none';
    document.body.append(button);
  });
  return (await page.locator('#kofi-stand-in').boundingBox())!;
}

test('the Ko-fi button never covers the last sidebar link', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/holdings');
  const sidebar = page.locator('[data-console-sidebar]');
  await expect(sidebar.getByRole('link', { name: 'Portal', exact: true })).toBeVisible();
  const button = await standInKofiButton(page);
  await sidebar.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  const last = await sidebar.getByRole('link').last().boundingBox();
  expect(last!.y + last!.height).toBeLessThanOrEqual(button.y);
  // Beside the sidebar the button sits in the sidebar column, clear of the page.
  const main = await page.locator('#main').boundingBox();
  expect(button.x + button.width).toBeLessThanOrEqual(main!.x);
});

test('without the sidebar the page ends with room for the Ko-fi button', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await page.goto('/changelog');
  const button = await standInKofiButton(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  for (const element of await page
    .locator('footer.site-footer a, footer.site-footer button, footer.site-footer p')
    .all()) {
    const box = await element.boundingBox();
    if (box) expect(box.y + box.height).toBeLessThanOrEqual(button.y);
  }
});
