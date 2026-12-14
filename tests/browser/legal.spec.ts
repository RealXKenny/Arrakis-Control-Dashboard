import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test } from '../helpers/browser-test';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

for (const [path, title, other] of [
  ['/terms', 'Terms of Service', 'Privacy Policy'],
  ['/privacy-policy', 'Privacy Policy', 'Terms of Service'],
] as const) {
  test(`${title} opens without signing in, reads well and links its partner`, async ({ page }) => {
    // No session cookie: the Discord app listing sends visitors who are not signed in.
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page.getByText('Last updated')).toBeVisible();
    const contents = page.getByRole('navigation', { name: 'Contents' });
    await contents.getByRole('link').first().click();
    const footer = page.getByRole('navigation', { name: 'Legal' });
    await expect(footer.getByRole('link', { name: 'Terms of Service' })).toHaveAttribute('href', '/terms');
    await expect(footer.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy-policy');
    await expect(page.locator('main').getByRole('link', { name: other })).toBeVisible();
    await expect(page.getByRole('link', { name: 'support@crimson-skies.org' }).first()).toHaveAttribute(
      'href',
      'mailto:support@crimson-skies.org',
    );
    await page.evaluate(axeSource);
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const violations = await page.evaluate(async () => {
        const axe = (
          window as unknown as { axe: { run(doc: Document, options: object): Promise<{ violations: unknown[] }> } }
        ).axe;
        return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations;
      });
      expect(violations).toEqual([]);
    }
  });
}
