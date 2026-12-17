import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect, expectAddress } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

/**
 * Phone tab bar (#132): one-tap Portal, live map, bank (when the member can see it), inbox and menu on small screens
 * only, clear of the page's own end and the device's safe area.
 */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('phone tab bar reaches the most used pages and the menu on small screens only', async ({ page }) => {
  const me = await fakeConsole.newMember('Tab Bar Rider');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/');
  const bar = page.getByRole('navigation', { name: 'Most used pages' });
  await expect(bar).toBeVisible();
  await expect(bar.getByRole('link', { name: 'Portal' })).toHaveAttribute('aria-current', 'page');
  await expect(bar.getByRole('link', { name: 'Map' })).toBeVisible();
  await expect(bar.getByRole('link', { name: 'Inbox' })).toBeVisible();

  // The bar sits on the bottom edge, and the page reserves its height so the footer ends above it.
  const box = await bar.boundingBox();
  expect(box && Math.round(box.y + box.height)).toBe(740);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const footer = await page.locator('footer.site-footer').boundingBox();
  const barTop = (await bar.boundingBox())!.y;
  expect(footer && footer.y + footer.height).toBeLessThanOrEqual(barTop + 1);

  await bar.getByRole('link', { name: 'Inbox' }).click();
  await expectAddress(page, /\/inbox$/);
  await expect(bar.getByRole('link', { name: 'Inbox' })).toHaveAttribute('aria-current', 'page');
  await expect(bar.getByRole('link', { name: 'Portal' })).not.toHaveAttribute('aria-current', 'page');

  // The Menu tab opens the full navigation drawer; closing it returns focus to the tab.
  const menu = bar.getByRole('button', { name: 'Menu', exact: true });
  await menu.click();
  await expect(page.getByRole('dialog', { name: 'Navigation', exact: true })).toBeVisible();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Navigation', exact: true })).toHaveCount(0);
  await expect(menu).toBeFocused();

  await page.evaluate(axeSource);
  const violations = await page.evaluate(async () => {
    const axe = (
      window as unknown as { axe: { run(doc: Document, options: object): Promise<{ violations: unknown[] }> } }
    ).axe;
    return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations;
  });
  expect(violations).toEqual([]);

  // Tablets and desktops have room for the top navigation, so the bar is gone.
  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(bar).toBeHidden();
});

test('signed-out visitors get no phone tab bar', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/login');
  await expect(page.getByRole('navigation', { name: 'Most used pages' })).toHaveCount(0);
});
