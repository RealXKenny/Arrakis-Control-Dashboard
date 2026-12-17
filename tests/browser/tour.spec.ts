import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { Page, Request } from '@playwright/test';
import { test, expect, expectAddress } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

/**
 * First-visit tour (#121). The fixture server runs with FIRST_VISIT_TOUR=off so the tour never covers other specs;
 * here the tour state answer is replaced to stand for a member who has not seen it yet (the server side of "not seen
 * means show it", including for members who signed up before the tour existed, is covered by tests/api/tour.test.ts
 * and tests/integration/redis-tour.test.ts). Finishing and skipping go to the real endpoint.
 */
test.afterEach(async () => {
  await fakeConsole.reset();
});
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const tour = (page: Page) => page.getByRole('dialog', { name: /./ }).and(page.locator('[data-tour-step]'));

async function signIn(page: Page, unseen: boolean) {
  const member = await fakeConsole.newMember('Tour traveller', { guild: null });
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.route('**/api/v2/tour', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ json: { seen: !unseen, autoOpen: unseen }, headers: { 'cache-control': 'no-store' } })
      : route.fallback(),
  );
}
const recorded = (page: Page) =>
  page.waitForRequest((request: Request) => request.url().endsWith('/api/v2/tour') && request.method() === 'POST');

test('opens once by itself for a member who has not seen it, walks every area and records finishing', async ({
  page,
}) => {
  await signIn(page, true);
  await page.goto('/');
  const dialog = tour(page);
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('data-tour-step', 'welcome');
  await expect(dialog.getByRole('heading', { name: 'Welcome to Arrakis Control' })).toBeFocused();
  // Accessible dialog on the welcome step and on a highlighted step.
  await page.evaluate(axeSource);
  const violations = async () =>
    page.evaluate(async () => {
      const result = await (
        window as unknown as { axe: { run(context: string): Promise<{ violations: { id: string }[] }> } }
      ).axe.run('[data-tour-step]');
      return result.violations.map((violation) => violation.id);
    });
  expect(await violations()).toEqual([]);

  // Next steps onto the Portal and draws the spotlight around its sidebar link.
  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(dialog).toHaveAttribute('data-tour-step', 'portal');
  await expect(page.locator('[data-tour-spotlight]')).toBeVisible();
  const link = await page.locator('[data-console-sidebar] .console-sidebar-link[data-href="/"]').boundingBox();
  const ring = await page.locator('[data-tour-spotlight]').boundingBox();
  expect(link && ring && ring.x <= link.x && ring.y <= link.y && ring.x + ring.width >= link.x + link.width).toBe(true);
  const card = await dialog.boundingBox();
  expect(card && ring && card.x >= ring.x + ring.width).toBe(true);
  expect(await violations()).toEqual([]);

  // Arrow keys move, Back returns, and "Open this page" follows the step while the tour stays open.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toHaveAttribute('data-tour-step', 'bank');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toHaveAttribute('data-tour-step', 'assets');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toHaveAttribute('data-tour-step', 'map');
  await dialog.getByRole('link', { name: 'Open this page' }).click();
  await expectAddress(page, /\/map\/hagga-basin$/);
  await expect(dialog).toHaveAttribute('data-tour-step', 'map');

  // Tab stays inside the card.
  for (let press = 0; press < 6; press++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[data-tour-step]')))).toBe(true);

  // The top bar steps highlight the bell, the palette button and the appearance button.
  const around = async (selector: string) => {
    const control = await page.locator(selector).first().boundingBox();
    await expect
      .poll(async () => {
        const ring = await page.locator('[data-tour-spotlight]').boundingBox();
        return Boolean(
          control &&
          ring &&
          ring.x <= control.x &&
          ring.y <= control.y &&
          ring.x + ring.width >= control.x + control.width &&
          ring.y + ring.height >= control.y + control.height,
        );
      })
      .toBe(true);
  };
  while ((await dialog.getAttribute('data-tour-step')) !== 'notifications') await page.keyboard.press('ArrowRight');
  await around('[data-tour-target="notifications"] button');
  await page.keyboard.press('ArrowRight');
  await around('[data-tour-target="commands"]');
  await page.keyboard.press('ArrowRight');
  await around('[data-tour-target="appearance"]');
  while ((await dialog.getAttribute('data-tour-step')) !== 'done') await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('button', { name: 'Skip tour' })).toHaveCount(0);
  const posted = recorded(page);
  await dialog.getByRole('button', { name: 'Finish' }).click();
  expect((await posted).postDataJSON()).toEqual({ outcome: 'completed', step: 14 });
  await expect(dialog).toHaveCount(0);

  // Client-side navigation does not ask again or reopen it.
  await page.locator('[data-console-sidebar] [data-href="/bank"]').click();
  await expectAddress(page, /\/bank$/);
  await page.waitForTimeout(1_000);
  await expect(dialog).toHaveCount(0);
});

test('Escape skips the tour, records the step, and the account menu replays it', async ({ page }) => {
  await signIn(page, true);
  await page.goto('/');
  const dialog = tour(page);
  await expect(dialog.getByRole('heading', { name: 'Welcome to Arrakis Control' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  const skipped = recorded(page);
  await page.keyboard.press('Escape');
  expect((await skipped).postDataJSON()).toEqual({ outcome: 'skipped', step: 1 });
  await expect(dialog).toHaveCount(0);

  const account = page.getByRole('button', { name: /^Account menu for / });
  await account.click();
  await page.getByRole('menuitem', { name: 'Take the tour' }).click();
  await expect(dialog).toHaveAttribute('data-tour-step', 'welcome');
  await dialog.getByRole('button', { name: 'Skip tour' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(account).toBeFocused();
});

test('stays closed for a member who has seen it, and the phone menu starts it with centred steps', async ({ page }) => {
  await signIn(page, false);
  await page.goto('/');
  await page.waitForTimeout(1_500);
  await expect(tour(page)).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('button', { name: 'Take the tour' }).click();
  const dialog = tour(page);
  // The step heading takes focus in the same commit that starts the keyboard handling.
  await expect(dialog.getByRole('heading', { name: 'Welcome to Arrakis Control' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toHaveAttribute('data-tour-step', 'portal');
  // No sidebar on a phone: the step is centred, fully on screen, without a spotlight.
  await expect(page.locator('[data-tour-spotlight]')).toHaveCount(0);
  const box = await dialog.boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= 390 && box.y >= 0 && box.y + box.height <= 844).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
