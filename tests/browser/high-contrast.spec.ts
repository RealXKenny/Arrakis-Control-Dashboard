import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import { listPageRoutes } from '../helpers/accessibility';
import { HIGH_CONTRAST_ID, appearancePalettes } from '../../src/features/appearance/catalog';
import { deriveAppearance } from '../../src/features/appearance/engine';
import { appearanceCacheKey, appearanceKey } from '../../src/features/appearance/keys';

/**
 * High-contrast theme (#134): every page passes WCAG AA colour contrast with the theme on.
 *
 * The theme is stored exactly as the Appearance studio saves it (the preference plus the derived token cache that the
 * boot script applies before first paint), then every page route that `tests/browser/accessibility.spec.ts` checks is
 * opened signed out and signed in and run through axe-core's `color-contrast` rule. Unlike the general accessibility
 * check there is no baseline: the theme exists for contrast, so any finding fails. Chromium only, like that check.
 */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const palette = appearancePalettes.find((p) => p.id === HIGH_CONTRAST_ID)!;
const preference = JSON.stringify({ version: 1, selected: HIGH_CONTRAST_ID, custom: palette.colors });
const derived = deriveAppearance(palette.colors);
const cache = JSON.stringify({ version: 1, preference, appearance: derived.appearance, tokens: derived.tokens });

type ContrastNode = { target: unknown[]; html: string; failureSummary?: string; any?: { message?: string }[] };
type ContrastResult = { violations: { nodes: ContrastNode[] }[]; incomplete: { nodes: ContrastNode[] }[] };

async function useHighContrast(page: import('@playwright/test').Page) {
  await page.addInitScript(
    ([key, value, cacheKey, cacheValue]) => {
      localStorage.setItem(key!, value!);
      localStorage.setItem(cacheKey!, cacheValue!);
    },
    [appearanceKey, preference, appearanceCacheKey, cache],
  );
}

async function contrastFindings(page: import('@playwright/test').Page, path: string): Promise<string[]> {
  await page.goto(path, { waitUntil: 'load' });
  await page
    .locator('main, h1')
    .first()
    .waitFor({ timeout: 10_000 })
    .catch(() => undefined);
  await page.waitForTimeout(500);
  await expect(page.locator('html')).toHaveAttribute('data-appearance', HIGH_CONTRAST_ID);
  await page.evaluate(axeSource);
  const result = await page.evaluate(() =>
    (window as unknown as { axe: { run(context: Document, options: object): Promise<ContrastResult> } }).axe.run(
      document,
      { runOnly: { type: 'rule', values: ['color-contrast'] }, resultTypes: ['violations', 'incomplete'] },
    ),
  );
  // axe cannot judge text drawn over a background image (it reports it as incomplete, not as a pass), so the theme
  // must leave none behind text; otherwise this check would pass without checking. Overlap and off-screen cases stay.
  const unchecked = result.incomplete.flatMap((entry) =>
    entry.nodes
      .filter((node) => /background image/.test(node.any?.[0]?.message ?? ''))
      .map((node) => `unchecked (background image): ${node.html.replace(/\s+/g, ' ').slice(0, 120)}`),
  );
  return unchecked.concat(
    result.violations.flatMap((violation) =>
      violation.nodes.map(
        (node) =>
          `${node.target.map(String).join(' ')}: ${node.html.replace(/\s+/g, ' ').slice(0, 120)} (${(node.failureSummary ?? '').replace(/\s+/g, ' ').slice(0, 160)})`,
      ),
    ),
  );
}

test.describe.configure({ mode: 'parallel' });

for (const path of listPageRoutes()) {
  for (const mode of ['signed-out', 'signed-in'] as const) {
    test(`${path} passes WCAG AA contrast in the high-contrast theme (${mode})`, async ({
      page,
      context,
      browserName,
    }) => {
      test.skip(browserName !== 'chromium', 'Contrast is checked on Chromium only.');
      test.setTimeout(60_000);
      if (mode === 'signed-in') {
        const member = await fakeConsole.newMember('Contrast Checker');
        await context.setExtraHTTPHeaders({ Cookie: member.cookie });
      }
      await useHighContrast(page);
      expect(await contrastFindings(page, path)).toEqual([]);
    });
  }
}

test('the theme draws solid borders, solid panels and a 3px focus ring', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Computed styles are checked on Chromium only.');
  const member = await fakeConsole.newMember('Contrast Checker');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await useHighContrast(page);
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Your portal widgets' })).toBeVisible();
  const styles = await page.evaluate(() => {
    const faint = document.querySelector<HTMLElement>("[class*='border-sand-200/']");
    const glass = document.querySelector<HTMLElement>("[class*='bg-obsidian-'][class*='/']");
    return {
      border: faint ? getComputedStyle(faint).borderTopColor : null,
      panel: glass ? getComputedStyle(glass).backgroundColor : null,
      background: getComputedStyle(document.body).backgroundColor,
    };
  });
  expect(styles.background).toBe('rgb(0, 0, 0)');
  if (styles.border) expect(styles.border).toBe('rgb(255, 255, 255)');
  if (styles.panel) expect(styles.panel).toBe('rgb(0, 0, 0)');
  await page.keyboard.press('Tab');
  const ring = await page.evaluate(() => {
    const focused = document.activeElement as HTMLElement;
    const style = getComputedStyle(focused);
    return { width: style.outlineWidth, color: style.outlineColor, style: style.outlineStyle };
  });
  expect(ring).toEqual({ width: '3px', color: 'rgb(255, 214, 10)', style: 'solid' });
});
