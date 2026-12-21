import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { afterHydration, expect, test } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const routes = [
  '/',
  '/character',
  '/holdings',
  '/storage',
  '/vehicles',
  '/market',
  '/bases',
  '/bases/upload',
  '/guilds',
  '/guild',
  '/map/hagga-basin',
  '/chat',
  '/status',
  '/events',
  '/casino',
  '/casino/wallet',
  '/casino/history',
  '/casino/fairness',
  '/casino/rules',
  '/casino/games/emperors-hand',
  '/casino/games/spice-wheel',
  '/casino/games/fate-of-arrakis',
  '/casino/games/spice-harvest',
  '/casino/games/ornithopter-run',
  '/casino/games/great-houses',
] as const;
const viewports = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [768, 1024],
  [390, 844],
  [320, 640],
] as const;

async function accessibilityProblems(page: Page) {
  // Audit settled presentation, rather than sampling a chip midway through its opacity transition. Slow decorative
  // animations (the Christmas snowbank grows for 150 seconds) are jumped to their end state instead of waited out.
  await page.evaluate(async () => {
    await document.fonts.ready;
    const finite = document.getAnimations().filter((animation) => {
      const end = animation.effect?.getComputedTiming().endTime;
      return typeof end === 'number' && Number.isFinite(end);
    });
    for (const animation of finite) {
      const end = Number(animation.effect?.getComputedTiming().endTime);
      if (end > 10_000 && animation.playState !== 'finished') animation.finish();
    }
    await Promise.allSettled(finite.map((animation) => animation.finished));
  });
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const result = await (
      window as unknown as {
        axe: {
          run: (
            document: Document,
            options: object,
          ) => Promise<{ violations: Array<{ id: string; nodes: Array<{ target: string[] }> }> }>;
        };
      }
    ).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
    return result.violations.map(
      (violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
    );
  });
}

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('major member areas fit every release viewport without broken images', async ({ page, context }) => {
  test.setTimeout(240_000);
  const member = await fakeConsole.newMember('Release Review', { guild: { id: '2', role: 100 } });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  const problems: string[] = [];
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      // The logo fallback below runs only once React has hydrated the page; on WebKit in CI that can take longer than
      // the three seconds given to image swaps, which left the server-rendered broken logo in place (c5c1f8c, /guilds
      // at 390x844). Wait for hydration first so the check measures the page, not the hydration speed.
      await afterHydration(page.locator('main').first());
      // A guild without a logo answers 204 and its card swaps the image for the guild's initials on the image's error
      // event, which can land just after load. Give such swaps a moment; an image still broken after that is reported.
      await page
        .waitForFunction(() => [...document.images].every((image) => !image.complete || image.naturalWidth > 0), null, {
          timeout: 3_000,
        })
        .catch(() => undefined);
      const result = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        broken: [...document.images]
          .filter((image) => image.complete && image.naturalWidth === 0)
          .map((image) => image.getAttribute('src')),
        wide: [...document.querySelectorAll('body *')]
          .filter((element) => element.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .slice(0, 5)
          .map((element) => `${element.tagName}.${element.className}`),
      }));
      if (result.overflow > 1)
        problems.push(`${route} at ${width}x${height}: ${result.overflow}px overflow (${result.wide.join(', ')})`);
      if (result.broken.length) problems.push(`${route} at ${width}x${height}: broken ${result.broken.join(', ')}`);
    }
  }
  expect(problems).toEqual([]);
});

test('major member areas pass WCAG AA automation on desktop and mobile', async ({ page, context }) => {
  test.setTimeout(240_000);
  const member = await fakeConsole.newMember('Accessibility Review', { guild: { id: '2', role: 100 } });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  const problems: string[] = [];
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();
      const violations = await accessibilityProblems(page);
      for (const violation of violations) problems.push(`${route} at ${width}x${height}: ${violation}`);
    }
  }
  expect(problems).toEqual([]);
});

test('representative animated areas remove motion without hiding state', async ({ page, context }) => {
  const member = await fakeConsole.newMember('Reduced Motion Review');
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const route of [
    '/',
    '/map/hagga-basin',
    '/casino',
    '/casino/games/emperors-hand',
    '/casino/games/spice-wheel',
  ]) {
    await page.goto(route);
    const moving = await page.evaluate(() =>
      [...document.querySelectorAll('body *')]
        .filter((element) => {
          const style = getComputedStyle(element);
          return style.animationName !== 'none' || !['0s', ''].includes(style.transitionDuration);
        })
        .slice(0, 5)
        .map((element) => `${element.tagName}.${element.className}`),
    );
    expect(moving, route).toEqual([]);
    await expect(page.locator('main')).toBeVisible();
  }
});

test('release screenshots come from sanitized live fixture pages', async ({ page, context }, testInfo) => {
  // Thirteen full-page screenshots over five pages, a deposit and a dealt hand: WebKit in CI needs longer than the
  // default 30 s (both attempts timed out at the sound-settings step, near the end, with every earlier check passing).
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: testInfo.outputPath('login-desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: testInfo.outputPath('login-mobile.png'), fullPage: true });

  const member = await fakeConsole.newMember('Release Screenshot', {
    linked: { online: false, onlineStatus: 'Offline' },
    details: { 'solaris-coin': { total: 10000 } },
  });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  // React 19.2 batches streamed Suspense reveals (up to about 2.3 s after the first paint): until the reveal runs, a
  // finished boundary also sits in React's hidden holding area at the end of <body>, outside #main. WebKit hydrates
  // inside that window, so the same text is briefly in the page twice. The page's own content is what is checked.
  await expect(page.locator('#main').getByText('Solari credit')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('dashboard-desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('#main').getByText('Solari credit')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('dashboard-mobile.png') });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/casino');
  await expect(page.getByRole('heading', { name: 'The tables' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('casino-lobby-desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { name: 'The tables' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('casino-lobby-mobile.png'), fullPage: true });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/casino/wallet');
  // A value typed into the controlled amount field before hydration is put back by React, which leaves Review
  // disabled (WebKit in CI on 57f7361). Wait for hydration first, as casino.spec.ts does.
  await afterHydration(page.getByLabel('Amount (Solaris)'));
  await page.getByLabel('Amount (Solaris)').fill('5000');
  await page.getByRole('button', { name: 'Review' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Done. The Solaris is in your casino wallet.')).toBeVisible();
  // Wait for the deposit's router.refresh() to re-render the server balance before leaving the page; navigating
  // during that refresh makes Firefox abort the next page.goto with NS_BINDING_ABORTED (see casino.spec.ts).
  await expect
    .poll(async () =>
      (await page.locator('section[aria-labelledby="balance"] p').first().innerText()).replace(/\D/g, ''),
    )
    .toBe('5000');
  await page.goto('/casino/games/emperors-hand');
  await page.getByLabel('Wager (Solaris)').fill('100');
  await page.getByRole('button', { name: 'Deal', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Stand' }).or(page.getByRole('status'))).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath('blackjack-gameplay.png'), fullPage: true });
  await page.getByLabel('Sound settings', { exact: true }).click();
  await page.screenshot({ path: testInfo.outputPath('sound-settings.png'), fullPage: true });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1920, height: 1080 });
  const casinoMenu = page.locator('[data-console-sidebar]');
  await expect(casinoMenu.getByRole('region', { name: 'Casino', exact: true })).toBeVisible();
  await casinoMenu.screenshot({ path: testInfo.outputPath('navigation-casino-menu.png') });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open menu', exact: true }).click();
  await page.screenshot({ path: testInfo.outputPath('navigation-mobile-drawer.png'), fullPage: true });
});
