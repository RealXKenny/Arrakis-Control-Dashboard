import { expect, test as base, type Page } from '@playwright/test';

/**
 * Browser tests measure layout and click targets, so entrance animations are switched off for them.
 * The motion itself is verified by the dedicated `entrance motion` tests, which use the plain Playwright test.
 */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript(() => {
      // A constructed stylesheet needs no DOM node yet and is not blocked by the page CSP.
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(
        '.fly-in,.fade-in,.fly-in-stagger>*,.shimmer{animation:none!important}html{scroll-behavior:auto!important}',
      );
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    });
    await provide(page);
  },
});
export { expect };

/**
 * The page's real address. Since 2.0.35 the address bar shows only `/` (Kenny's choice), and the page's own address
 * lives in the history entry's state; see `src/components/navigation/address-boot.ts`.
 */
export async function pageAddress(page: Page): Promise<string> {
  return page.evaluate((key) => {
    const stored: unknown = history.state?.[key];
    return (
      location.origin + (typeof stored === 'string' ? stored : location.pathname + location.search + location.hash)
    );
  }, '__arrakisPath');
}

/** `expect(page).toHaveURL(...)` for the page's real address rather than what the address bar shows. */
export async function expectAddress(page: Page, expected: RegExp | string): Promise<void> {
  const reading = expect.poll(() => pageAddress(page).catch(() => ''));
  await (typeof expected === 'string' ? reading.toBe(expected) : reading.toMatch(expected));
}
