import type { Page } from '@playwright/test';
import { expect, test } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

/**
 * December layout check-up (#266): every member page, at phone, 1280px laptop and ultrawide widths, must fit the
 * window without scrolling sideways. Staff pages need staff roles the browser fixture doesn't grant; they are checked
 * by their own specs.
 */
const MEMBER_ROUTES = [
  '/',
  '/achievements',
  '/activity-views',
  '/advent',
  '/bank',
  '/base-backups',
  '/bases',
  '/builders',
  '/calendar',
  '/casino',
  '/casino/fairness',
  '/casino/games',
  '/casino/history',
  '/casino/rules',
  '/casino/wallet',
  '/changelog',
  '/character',
  '/chat',
  '/dungeons',
  '/events',
  '/expeditions',
  '/guild',
  '/guilds',
  '/hall-of-fame',
  '/help',
  '/holdings',
  '/inbox',
  '/landsraad',
  '/map/hagga-basin',
  '/market',
  '/personal-data',
  '/playtime',
  '/privacy',
  '/processed-ice',
  '/progression',
  '/pvp',
  '/reports',
  '/roadmap',
  '/seasons',
  '/server-config',
  '/sessions',
  '/solaris',
  '/status',
  '/storage',
  '/tasks',
  '/unwrapped',
  '/upkeep',
  '/vehicles',
  '/terms',
  '/privacy-policy',
];
const WIDTHS: Array<[number, number]> = [
  [390, 844],
  [1280, 800],
  [3440, 1440],
];

/** The widest elements past the right edge, so a failure names what to fix. */
const overflowReport = (page: Page) =>
  page.evaluate(() => ({
    withinBounds: document.documentElement.scrollWidth <= innerWidth,
    offenders: [...document.querySelectorAll('body *')]
      .filter((element) => element.getBoundingClientRect().right > innerWidth + 1)
      .slice(0, 4)
      .map((element) => `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 80)}`),
  }));

test.afterEach(async () => {
  await fakeConsole.reset();
});

for (const [width, height] of WIDTHS) {
  test(`member pages fit ${width}px without sideways scrolling`, async ({ page, context }) => {
    test.setTimeout(240_000);
    const member = await fakeConsole.newMember('Layout Checker');
    await context.setExtraHTTPHeaders({ Cookie: member.cookie });
    await page.setViewportSize({ width, height });
    const failures: string[] = [];
    for (const route of MEMBER_ROUTES) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      const report = await overflowReport(page);
      if (!report.withinBounds) failures.push(`${route}: ${report.offenders.join(', ')}`);
    }
    expect(failures, `pages that scroll sideways at ${width}px`).toEqual([]);
  });
}
