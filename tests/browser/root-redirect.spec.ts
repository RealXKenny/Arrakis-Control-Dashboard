import { expect, test, expectAddress } from '../helpers/browser-test';

/**
 * There is no Home page: `/` asks a signed-out visitor to sign in and is the Portal for a signed-in member. Old
 * `/portal` links land on `/` with their query.
 */
const MEMBER_COOKIE = '__Host-dashboard_session';
const MEMBER_SESSION = 'browser-member-session';

test.describe('root route', () => {
  test('asks a signed-out visitor to sign in, then comes back to the Portal', async ({ page }) => {
    await page.goto('/');
    await expectAddress(page, /\/login\?next=%2F$/);
    await expect(page.getByRole('link', { name: 'Continue with Discord' })).toHaveAttribute(
      'href',
      '/api/auth/signin/discord?next=%2F',
    );
  });

  test('shows the Portal at the root for a signed-in member, with no Home link', async ({ page, context, baseURL }) => {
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
    await expectAddress(page, new URL('/', baseURL!).href);
    await expect(page.getByRole('heading', { name: 'Your world at a glance' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveCount(0);
    await page.goto('/?map=deep-desert');
    await expectAddress(page, new URL('/?map=deep-desert', baseURL!).href);
    await expect(page.getByRole('heading', { name: 'Your world at a glance' })).toBeVisible();
  });
});
