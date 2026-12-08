import { expect, test } from '../helpers/browser-test';

/**
 * There is no Home page: `/` asks a signed-out visitor to sign in and opens the Portal for a signed-in member.
 */
const MEMBER_COOKIE = '__Host-dashboard_session';
const MEMBER_SESSION = 'browser-member-session';

test.describe('root route', () => {
  test('asks a signed-out visitor to sign in, then comes back to the Portal', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login\?next=%2Fportal$/);
    await expect(page.getByRole('link', { name: 'Continue with Discord' })).toHaveAttribute(
      'href',
      '/api/auth/signin/discord?next=%2Fportal',
    );
  });

  test('opens the Portal for a signed-in member, with no Home link anywhere', async ({ page, context, baseURL }) => {
    await context.addCookies([
      {
        name: MEMBER_COOKIE,
        value: MEMBER_SESSION,
        domain: new URL(baseURL!).hostname,
        path: '/',
        secure: true,
        sameSite: 'Lax',
      },
    ]);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page).toHaveURL(/\/portal$/);
    await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveCount(0);
    await expect(page.locator('a[href="/"]')).toHaveCount(0);
  });
});
