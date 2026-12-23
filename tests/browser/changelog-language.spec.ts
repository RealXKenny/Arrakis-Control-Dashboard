import { test, expect } from '../helpers/browser-test';

// Release notes in the reader's language (#112). Every release is translated, so older ones switch over too.
test('changelog shows translated release notes in the reader language', async ({ page, context }) => {
  await context.setExtraHTTPHeaders({ Cookie: 'arrakis_locale=de' });
  await page.goto('/changelog');
  const main = page.locator('#main');
  const translated = main.locator('#v2\\.1\\.1');
  await expect(translated).toHaveAttribute('lang', 'de');
  await expect(translated.getByRole('heading', { name: 'Verbesserungen', exact: true })).toBeVisible();
  await expect(translated.getByRole('heading', { name: 'Hinweise zum Upgrade', exact: true })).toBeVisible();
  await expect(translated.getByText(/Schnellerer erster Aufruf/)).toBeVisible();
  await expect(main.locator('#v2\\.0\\.46')).toHaveAttribute('lang', 'de');

  await page.goto('/changelog?project=bot');
  const bot = page.locator('#main').locator('#v2\\.1\\.1');
  await expect(bot).toHaveAttribute('lang', 'de');
});

test('changelog stays in English for English readers', async ({ page, context }) => {
  await context.setExtraHTTPHeaders({ Cookie: 'arrakis_locale=en' });
  await page.goto('/changelog');
  const release = page.locator('#main').locator('#v2\\.1\\.1');
  await expect(release.getByRole('heading', { name: 'Improvements', exact: true })).toBeVisible();
  await expect(release).not.toHaveAttribute('lang', /.+/);
});
