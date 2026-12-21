import { expect, test as base, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { APP_ORIGIN } from './browser-origin';

const cookieBridged = new WeakSet<BrowserContext>();

/**
 * WebKit ignores a `Cookie` header set through `setExtraHTTPHeaders` or `extraHTTPHeaders` (navigations, fetches and
 * sub-resources all go out without it), and that is how every spec signs a member in. On WebKit, this turns such a
 * header into real cookies for {@link APP_ORIGIN} instead: Secure, HttpOnly and SameSite=Lax like the session cookie
 * the dashboard sets itself. Setting the headers again (another member, or none) first removes the cookies the
 * previous call added, so switching or dropping members behaves as it does with the header. The session cookie is
 * `__Host-` prefixed, so WebKit only sends it over HTTPS: run WebKit with BROWSER_TLS=1 (see browser-origin.ts).
 * Chromium and Firefox are left untouched and keep using the header.
 */
function bridgeCookieHeader(context: BrowserContext): void {
  if (cookieBridged.has(context)) return;
  cookieBridged.add(context);
  const setHeaders = context.setExtraHTTPHeaders.bind(context);
  let added: string[] = [];
  context.setExtraHTTPHeaders = async (headers: Record<string, string>) => {
    const rest: Record<string, string> = {};
    let cookie = '';
    for (const [name, value] of Object.entries(headers)) {
      if (name.toLowerCase() === 'cookie') cookie = value;
      else rest[name] = value;
    }
    await setHeaders(rest);
    for (const name of added) await context.clearCookies({ name });
    const cookies = cookie
      .split(';')
      .map((pair) => pair.trim())
      .filter(Boolean)
      .map((pair) => {
        const split = pair.indexOf('=');
        return { name: pair.slice(0, split), value: pair.slice(split + 1) };
      });
    added = cookies.map(({ name }) => name);
    if (cookies.length)
      await context.addCookies(
        cookies.map(({ name, value }) => ({
          name,
          value,
          url: APP_ORIGIN,
          secure: true,
          httpOnly: true,
          sameSite: 'Lax' as const,
        })),
      );
  };
}

/** `browser.newContext` for WebKit, with any `Cookie` in `extraHTTPHeaders` bridged as in {@link bridgeCookieHeader}. */
function bridgeNewContext(browser: Browser): void {
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options = {}) => {
    const { extraHTTPHeaders, ...rest } = options;
    const context = await newContext(rest);
    bridgeCookieHeader(context);
    if (extraHTTPHeaders) await context.setExtraHTTPHeaders(extraHTTPHeaders);
    return context;
  };
}

/**
 * Browser tests measure layout and click targets, so entrance animations are switched off for them.
 * The motion itself is verified by the dedicated `entrance motion` tests, which use the plain Playwright test.
 */
export const test = base.extend<object, object>({
  browser: [
    async ({ browser, browserName }, provide) => {
      if (browserName === 'webkit') bridgeNewContext(browser);
      await provide(browser);
    },
    { scope: 'worker' },
  ],
  context: async ({ context, browserName }, provide) => {
    if (browserName === 'webkit') bridgeCookieHeader(context);
    await provide(context);
  },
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

/**
 * Waits until React has hydrated `locator`'s element, i.e. attached its `__reactProps$…` handle to the DOM node.
 *
 * Typing into a controlled input before hydration is lost: React renders the input again from its own state and the
 * typed value disappears. That only matters when the value typed differs from the input's initial state, and it
 * showed up on WebKit, whose hydration is slower (casino.spec.ts typed 20000 into the wager field and React put the
 * default 100 back). Call this before filling such a field straight after `page.goto`.
 */
export async function afterHydration(locator: Locator): Promise<void> {
  await expect
    .poll(() => locator.evaluate((element) => Object.keys(element).some((key) => key.startsWith('__reactProps$'))))
    .toBe(true);
}

/**
 * Waits until the Storage finder is ready for typing. `afterHydration` is not enough for its prefilled, controlled
 * search box: React prepares the input before it commits the page, and text typed in between is reset to the prefill.
 * The pinned-items panel leaves its loading message only from an effect, which runs after that commit.
 */
export async function afterFinderReady(page: Page): Promise<void> {
  await expect(page.getByText('Loading pinned items…')).toHaveCount(0);
}

/**
 * Opens the `<details>` element that `summary` sits in and leaves it open.
 *
 * A click on a `<summary>` toggles, so a blind click closes a list that is already open, and a click that lands while
 * React is still hydrating (or just before the element is rendered again) can be undone. This waits for hydration,
 * then clicks only while the element's own `open` property is false and retries until it is true. Seen on WebKit
 * (guild resources pledges) and Firefox (character customizations "Show all") in CI on 2026-12-17.
 */
export async function openDetails(summary: Locator): Promise<void> {
  await afterHydration(summary);
  const details = summary.locator('xpath=ancestor-or-self::details[1]');
  await expect(async () => {
    if (!(await details.evaluate((element) => (element as HTMLDetailsElement).open))) await summary.click();
    await expect(details).toHaveJSProperty('open', true, { timeout: 1_000 });
  }).toPass({ timeout: 10_000 });
}
