import { devices, type Browser, type Page } from '@playwright/test';
import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import { VISUAL_PAGES, VISUAL_MASKS, VISUAL_STYLE_PATH, VISUAL_VIEWPORTS } from '../helpers/visual-pages';

/**
 * Visual checks for the main pages (#118, January 2027 roadmap).
 *
 * Each of the ten most used pages is opened on a 1920 x 1080 desktop and a Pixel 7 phone, as the same fixture member,
 * and compared with its reference picture in `tests/browser/visual.spec.ts-snapshots/`. Playwright writes the
 * expected, actual and difference pictures for every page that changed, and the Visual Checks workflow
 * (`.github/workflows/visual-checks.yml`) shows them in its report and job summary.
 *
 * These tests run only in the `visual` Playwright project (`npm run test:visual`), never in the main browser suite:
 * reference pictures are only comparable from one browser build on one operating system, so they are taken and
 * compared on the workflow's Ubuntu runner only. To accept an intended change, add the `visual: update references`
 * label to the pull request; see docs/development/visual-checks.md.
 *
 * What would change between two runs of the same code is held still or hidden: the browser clock is fixed, animations,
 * carets, grain and the seasonal look are off, times and relative ages are masked (`VISUAL_MASKS`), and live polling
 * cannot move the page because the screenshot is taken once the page has settled.
 */

test.describe.configure({ mode: 'serial' });

test.afterAll(async () => {
  await fakeConsole.reset();
});

async function openPage(browser: Browser, viewport: (typeof VISUAL_VIEWPORTS)[number], cookie: string) {
  const options =
    viewport.name === 'phone'
      ? { ...devices['Pixel 7'], deviceScaleFactor: 1 }
      : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 };
  const context = await browser.newContext({
    ...options,
    extraHTTPHeaders: { Cookie: cookie },
    reducedMotion: 'reduce',
    colorScheme: 'dark',
    locale: 'en-US',
    timezoneId: 'UTC',
  });
  const page = await context.newPage();
  // Every client-side clock reads the same instant, so relative ages and countdowns drawn in the browser hold still.
  await page.clock.setFixedTime(new Date('2027-01-15T12:00:00Z'));
  return { context, page };
}

/** Waits until the page has stopped changing: fonts loaded, no streaming outline left, no request in flight. */
async function settle(page: Page) {
  await expect(page.locator('h1').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
  // The Christmas and New Year look follows the server's real date, not the fixed browser clock.
  await page.evaluate(() => document.documentElement.removeAttribute('data-holiday'));
}

for (const viewport of VISUAL_VIEWPORTS) {
  for (const { path, name } of VISUAL_PAGES) {
    test(`${name} looks as approved on ${viewport.label}`, async ({ browser, browserName }) => {
      test.skip(browserName !== 'chromium', 'Reference pictures are taken with Chromium only.');
      const member = await fakeConsole.newMember('Visual Reference');
      const { context, page } = await openPage(browser, viewport, member.cookie);
      try {
        await page.goto(path, { waitUntil: 'load' });
        await settle(page);
        await expect(page).toHaveScreenshot(`${viewport.name}-${name.toLowerCase().replaceAll(' ', '-')}.png`, {
          fullPage: true,
          animations: 'disabled',
          caret: 'hide',
          mask: VISUAL_MASKS.map((selector) => page.locator(selector)),
          stylePath: VISUAL_STYLE_PATH,
        });
      } finally {
        await context.close();
      }
    });
  }
}
