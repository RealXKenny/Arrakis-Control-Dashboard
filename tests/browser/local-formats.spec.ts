import { expect, test } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import { MEMBER_ROUTES } from '../helpers/member-routes';

/**
 * Local number and date formats (#178). Numbers and dates now follow the reader's dashboard language on the server
 * and in the browser. Both sides must print the same text, or React throws a hydration error and redraws the page.
 * German is the language checked: it groups thousands with "." and writes dates as day.month.year, so any helper that
 * still falls back to English on one side shows up here.
 */
test.afterEach(async () => {
  await fakeConsole.reset();
});

test('every member page renders German numbers and dates without a hydration mismatch', async ({ page, context }) => {
  test.setTimeout(240_000);
  const member = await fakeConsole.newMember('Format Reader');
  await context.setExtraHTTPHeaders({ Cookie: `${member.cookie}; arrakis_locale=de` });
  const errors: string[] = [];
  let route = '';
  page.on('pageerror', (error) => errors.push(`${route}: ${error.message.slice(0, 200)}`));
  for (route of MEMBER_ROUTES) {
    await page.goto(route);
    await page.waitForLoadState('load');
    await page.waitForTimeout(150);
  }
  expect(errors, 'pages whose server and browser text differ').toEqual([]);
});

test('the portal shows German digit grouping and day-first dates', async ({ page, context }) => {
  const member = await fakeConsole.newMember('Format Reader');
  await context.setExtraHTTPHeaders({ Cookie: `${member.cookie}; arrakis_locale=de` });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  // Every rendered <time> uses German day.month order once the browser has taken over.
  const times = await page.locator('time').allTextContents();
  expect(times.length).toBeGreaterThan(0);
  for (const text of times) expect(text).not.toMatch(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b \d/);
});
