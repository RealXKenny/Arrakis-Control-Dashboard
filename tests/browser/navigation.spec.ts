import { test, expect } from '../helpers/browser-test';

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
  await page.goto('/');
  await expect(page.getByRole('link', { name: /sign in/i })).toHaveCount(0);
  await expect(page.getByText('Sign in with Discord', { exact: false })).toHaveCount(0);
  const dashboard = page.getByRole('link', { name: 'Open dashboard' });
  await expect(dashboard).toHaveCount(2);
  await dashboard.first().click();
  await expect(page).toHaveURL(/\/portal$/);
  await page.goto('/changelog');
  await expect(page.getByRole('link', { name: /sign in/i })).toHaveCount(0);
  await page.goto('/login');
  await expect(page).toHaveURL(/\/portal$/);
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
  expect(main!.x).toBeGreaterThanOrEqual(sidebar!.x + sidebar!.width);

  await expect(primary.getByRole('link', { name: 'Holdings', exact: true })).toHaveAttribute('aria-current', 'page');
  for (const label of ['Assets', 'World', 'Community', 'Leaderboards', 'Casino', 'Personal'])
    await expect(primary.getByRole('button', { name: label, exact: true })).toHaveAttribute('aria-expanded', 'true');
  await expect(primary.getByRole('group', { name: 'Maps', exact: true })).toBeVisible();
  await expect(primary.getByRole('group', { name: 'Trade & blueprints', exact: true })).toBeVisible();
  for (const name of ['Polar Sink', 'Base Marketplace', 'Market', 'Guild Directory', 'Changelog', 'Hall of fame'])
    await expect(primary.getByRole('link', { name, exact: true })).toBeVisible();
  await expect(primary.getByRole('link', { name: 'Administration', exact: true })).toHaveCount(0);

  // A folded category stays folded on the next page.
  const world = primary.getByRole('button', { name: 'World', exact: true });
  await world.click();
  await expect(world).toHaveAttribute('aria-expanded', 'false');
  await expect(primary.getByRole('link', { name: 'Polar Sink', exact: true })).toHaveCount(0);
  await primary.getByRole('link', { name: 'Vehicles', exact: true }).click();
  await expect(page).toHaveURL(/\/vehicles$/);
  await expect(primary.getByRole('button', { name: 'World', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await primary.getByRole('button', { name: 'World', exact: true }).click();
  await expect(primary.getByRole('link', { name: 'Polar Sink', exact: true })).toBeVisible();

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
  await expect(drawer.getByRole('heading', { name: 'Bases', exact: true })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'Base Storage', exact: true })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'Changelog', exact: true })).toBeHidden();
  await drawer.getByRole('heading', { name: 'Community', exact: true }).click();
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
  for (const label of ['Assets', 'World', 'Community', 'Leaderboards', 'Casino', 'Personal'])
    await expect(primary.getByRole('button', { name: label, exact: true })).toBeVisible();
  await expect(primary.getByRole('group', { name: 'Games', exact: true })).toBeAttached();
  await expect(primary.getByRole('link', { name: 'Reconcile transfers', exact: true })).toHaveCount(0);
  const sidebar = page.locator('[data-console-sidebar]');
  expect(await sidebar.evaluate((element) => getComputedStyle(element).overflowY)).toBe('auto');
  expect(await sidebar.evaluate((element) => element.getBoundingClientRect().bottom)).toBeLessThanOrEqual(801);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('sidebar-1280.png') });
});
