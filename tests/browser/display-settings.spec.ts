import type { Page } from '@playwright/test';
import { expect, test } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import { MEMBER_ROUTES } from '../helpers/member-routes';

/**
 * Reduced motion everywhere (#174) and the text size setting (#175). Both live in the Appearance studio, are saved
 * on the account and applied by the root layout on <html>.
 */
test.afterEach(async () => {
  await fakeConsole.reset();
});

/** CSS and Web Animations that are running on their own right now, named so a failure says what to fix. */
const runningAnimations = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.playState === 'running')
      .map((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        const name = (animation as CSSAnimation).animationName ?? animation.id ?? 'animation';
        return `${name} on ${target ? `${target.tagName.toLowerCase()}.${String(target.className).slice(0, 60)}` : '?'}`;
      }),
  );

/** The main pages: everything a member opens from the sidebar, plus the live map. */
const MAIN_PAGES = [
  '/',
  '/map/hagga-basin',
  '/status',
  '/pvp',
  '/solaris',
  '/casino',
  '/seasons',
  '/guild',
  '/bank',
  '/market',
  '/inbox',
  '/events',
  '/advent',
  '/roadmap',
  '/changelog',
];

async function signIn(page: Page, name: string) {
  const member = await fakeConsole.newMember(name);
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  return member;
}

async function openDisplaySettings(page: Page) {
  await page.getByRole('button', { name: 'Open appearance studio', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Appearance studio' });
  await expect(dialog).toBeVisible();
  return dialog.locator('[data-display-settings]');
}

async function expectStill(page: Page, routes: readonly string[]) {
  const moving: string[] = [];
  for (const route of routes) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const running = await runningAnimations(page);
    if (running.length) moving.push(`${route}: ${running.slice(0, 3).join(', ')}`);
  }
  expect(moving, 'pages that animate on their own with reduced motion').toEqual([]);
}

test('nothing animates on its own on the main pages when the device asks for reduced motion', async ({ page }) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await signIn(page, 'Still Device');
  await expectStill(page, MAIN_PAGES);
});

test('the Reduce motion choice stops animations even when the device allows them, and follows the account', async ({
  page,
  browser,
}) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const member = await signIn(page, 'Still Member');
  await page.goto('/');
  const settings = await openDisplaySettings(page);
  await settings.locator('[data-motion-option="reduce"]').click();
  await expect(settings.locator('[data-motion-option="reduce"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(settings.locator('[data-display-status]')).toContainText('Saved');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
  await page.keyboard.press('Escape');
  await expectStill(page, MAIN_PAGES);

  // Another device: same account, no display cookie, device allows motion. The account's choice is applied by the
  // server before any script runs.
  const other = await browser.newContext({
    extraHTTPHeaders: { Cookie: member.cookie },
    reducedMotion: 'no-preference',
  });
  const second = await other.newPage();
  await second.goto('/status');
  await expect(second.locator('html')).toHaveAttribute('data-motion', 'reduce');
  expect(await runningAnimations(second)).toEqual([]);
  await other.close();
});

test('extra large text scales the dashboard, follows the account and keeps every member page usable', async ({
  page,
  browser,
}) => {
  test.setTimeout(300_000);
  const member = await signIn(page, 'Large Text');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  const before = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  const settings = await openDisplaySettings(page);
  await settings.locator('[data-text-size-option="xlarge"]').click();
  await expect(settings.locator('[data-text-size-option="xlarge"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-text-size', 'xlarge');
  const after = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  expect(after / before).toBeCloseTo(1.25, 2);
  await page.keyboard.press('Escape');

  const other = await browser.newContext({ extraHTTPHeaders: { Cookie: member.cookie } });
  const second = await other.newPage();
  await second.goto('/');
  await expect(second.locator('html')).toHaveAttribute('data-text-size', 'xlarge');
  await other.close();

  // "Every page stays usable at extra large": nothing pushes the page sideways at the dashboard's 1920 px target or
  // on a 1280 px laptop.
  for (const width of [1920, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const failures: string[] = [];
    for (const route of MEMBER_ROUTES) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      const report = await page.evaluate(() => ({
        fits: document.documentElement.scrollWidth <= innerWidth,
        offenders: [...document.querySelectorAll('body *')]
          .filter((element) => element.getBoundingClientRect().right > innerWidth + 1)
          .slice(0, 4)
          .map((element) => `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 80)}`),
      }));
      if (!report.fits) failures.push(`${route}: ${report.offenders.join(', ')}`);
    }
    expect(failures, `pages that scroll sideways at extra large text, ${width}px`).toEqual([]);
  }

  // Back to normal restores the default page exactly (no attribute at all).
  await page.goto('/');
  const reset = await openDisplaySettings(page);
  await reset.locator('[data-text-size-option="normal"]').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-text-size', /.+/);
});
