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

test('desktop uses one active topbar with accessible dropdowns, notifications, and account controls', async ({
  page,
}) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto('/holdings');

  const primary = page.getByRole('navigation', { name: 'Primary', exact: true });
  await expect(primary).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Workspace', exact: true })).toHaveCount(0);
  const assets = primary.getByRole('button', { name: 'Assets', exact: true });
  await expect(assets).toHaveAttribute('aria-current', 'page');

  await assets.click();
  const assetsMenu = page.getByRole('menu', { name: 'Assets', exact: true });
  await expect(assetsMenu.getByRole('menuitem', { name: /Holdings/ })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(assetsMenu).toHaveCount(0);
  await expect(assets).toBeFocused();

  const world = primary.getByRole('button', { name: 'World', exact: true });
  await world.click();
  const worldMenu = page.getByRole('menu', { name: 'World', exact: true });
  await expect(worldMenu.getByRole('region', { name: 'Maps', exact: true })).toBeVisible();
  await expect(worldMenu.getByRole('region', { name: 'Trade & blueprints', exact: true })).toBeVisible();
  await expect(worldMenu.getByRole('menuitem', { name: /Polar Sink/ })).toBeVisible();
  await expect(worldMenu.getByRole('menuitem', { name: /Base Marketplace/ })).toBeVisible();
  await expect(worldMenu.getByRole('menuitem', { name: /Market Buy and sell/ })).toBeVisible();
  await world.press('ArrowDown');
  await expect(worldMenu.getByRole('menuitem', { name: /Hagga Basin/ })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(worldMenu.getByRole('menuitem', { name: /Deep Desert/ })).toBeFocused();
  const menuBounds = await worldMenu.boundingBox();
  expect(menuBounds).not.toBeNull();
  expect(menuBounds!.x).toBeGreaterThanOrEqual(0);
  expect(menuBounds!.x + menuBounds!.width).toBeLessThanOrEqual(1920);
  await primary.getByRole('button', { name: 'Leaderboards', exact: true }).click();
  await expect(page.getByRole('menu', { name: 'World', exact: true })).toHaveCount(0);
  const leaderboards = page.getByRole('menu', { name: 'Leaderboards', exact: true });
  for (const name of [/Solaris/, /Dungeon runs/, /PvP/, /Playtime/, /Hall of fame/])
    await expect(leaderboards.getByRole('menuitem', { name })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: /Guild applications/ })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /Guild support/ })).toHaveCount(0);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Account menu for Test member', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: 'Character profile', exact: true })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Sign out', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');

  await expect(primary.getByRole('button', { name: 'More', exact: true })).toHaveCount(0);
  await primary.getByRole('button', { name: 'Community', exact: true }).click();
  const community = page.getByRole('menu', { name: 'Community', exact: true });
  for (const group of ['Guilds', 'Chat & help', 'Events & seasons', 'News & status'])
    await expect(community.getByRole('region', { name: group, exact: true })).toBeVisible();
  await expect(community.getByRole('menuitem', { name: /Guild Directory/ })).toBeVisible();
  await expect(community.getByRole('menuitem', { name: /Changelog/ })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /Administration/ })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(community).toHaveCount(0);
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

test('desktop width keeps every category in the top row without horizontal overflow', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/holdings');
  const primary = page.getByRole('navigation', { name: 'Primary', exact: true });
  await expect(primary.getByRole('button', { name: 'More', exact: true })).toHaveCount(0);
  await expect(primary.getByRole('link', { name: 'Portal', exact: true })).toBeVisible();
  for (const label of ['Assets', 'World', 'Community', 'Leaderboards', 'Casino', 'Personal'])
    await expect(primary.getByRole('button', { name: label, exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('every desktop category uses the same grouped menu, sized to its groups, within the viewport', async ({
  page,
}) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto('/portal');
  const primary = page.getByRole('navigation', { name: 'Primary', exact: true });
  // Intro panel (16rem) plus one 17rem column per group.
  const widths: Record<string, number> = {
    Assets: 800,
    World: 800,
    Community: 1344,
    Leaderboards: 528,
    Casino: 800,
    Personal: 800,
  };
  for (const [label, width] of Object.entries(widths)) {
    await primary.getByRole('button', { name: label, exact: true }).click();
    const menu = page.getByRole('menu', { name: label, exact: true });
    await expect(menu.getByRole('heading', { name: label, exact: true })).toBeVisible();
    await expect.poll(async () => Math.round((await menu.boundingBox())?.width ?? 0)).toBe(width);
    const bounds = await menu.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(16);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(1904);
    const links = menu.getByRole('menuitem');
    expect(await links.count()).toBeGreaterThan(0);
    if (label === 'Casino') {
      await expect(menu.getByRole('region', { name: 'Games', exact: true })).toBeVisible();
      await expect(menu.getByRole('menuitem', { name: /The Great Houses/ })).toBeVisible();
      await expect(menu.getByRole('menuitem', { name: /Wallet/ })).toBeVisible();
    }
    await menu.screenshot({ path: test.info().outputPath(`${label.toLowerCase()}-menu.png`) });
    await page.keyboard.press('Escape');
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await primary.getByRole('button', { name: 'Casino', exact: true }).click();
  const menu = page.getByRole('menu', { name: 'Casino', exact: true });
  await expect(menu.getByRole('heading', { name: 'Casino', exact: true })).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: /The Great Houses/ })).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: /Reconcile transfers/ })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
