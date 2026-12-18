import { test, expect, openDetails } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

/**
 * Device notifications on iPhone and iPad (#133). A real iOS Safari tab has no PushManager at all, so the test removes
 * it and reports an iPhone user agent; the settings must show the Home Screen steps instead of a dead end.
 */
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const OLD_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1';
// A valid-looking 65-byte P-256 public key in base64url (the page only checks that one is configured).
const PUBLIC_KEY = `B${'A'.repeat(86)}`;

test.beforeEach(async ({ page }) => {
  await page.route('**/api/v2/inbox/push', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ json: { enabled: true, publicKey: PUBLIC_KEY, devices: 0 } })
      : route.fulfill({ status: 500, json: { error: 'not used' } }),
  );
});

test.afterEach(async () => {
  await fakeConsole.reset();
});

async function openDeviceNotifications(page: import('@playwright/test').Page) {
  const member = await fakeConsole.newMember('Push guide', { guild: null });
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/inbox');
  // The summary's text sits in a Phrase span, so wait on the <summary> element React hydrates.
  await openDetails(page.locator('summary', { hasText: 'Device notifications' }));
}

test.describe('in an iPhone Safari tab', () => {
  test.use({ userAgent: IPHONE });
  test('shows the Home Screen steps instead of a turn-on button (#133)', async ({ page }) => {
    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).PushManager;
    });
    await openDeviceNotifications(page);
    const guide = page.locator('[data-push-guide="ios-install"]');
    await expect(guide).toBeVisible();
    await expect(guide.getByRole('listitem')).toHaveText([
      'Open this page in Safari.',
      'Tap the Share button, then Add to Home Screen.',
      'Leave Open as Web App switched on if it is shown, then tap Add.',
      'Open Arrakis Control from the new Home Screen icon and sign in.',
      'Come back to this page and tap Turn on for this device, then Allow.',
    ]);
    await expect(page.getByRole('button', { name: 'Turn on for this device' })).toHaveCount(0);
  });
});

test.describe('on an iPhone older than iOS 16.4', () => {
  test.use({ userAgent: OLD_IPHONE });
  test('says to update the system first (#133)', async ({ page }) => {
    await openDeviceNotifications(page);
    await expect(page.locator('[data-push-guide="ios-update"]')).toContainText('16.4 or later');
    await expect(page.getByRole('button', { name: 'Turn on for this device' })).toHaveCount(0);
  });
});

test('a browser that blocked notifications gets the settings path, and a capable one the button (#133)', async ({
  page,
}) => {
  // Headless Chromium reports every notification permission as already "denied", which would show the blocked
  // guide. Set the permission explicitly: first a browser that has not been asked yet, then one that blocked it.
  // The property stays configurable so the second script can replace the first on the next page load.
  const permission = (value: NotificationPermission) =>
    page.addInitScript((answer) => {
      Object.defineProperty(Notification, 'permission', { configurable: true, get: () => answer });
    }, value);
  await permission('default');
  await openDeviceNotifications(page);
  // This browser supports push and has not been asked yet: the ordinary button.
  await expect(page.getByRole('button', { name: 'Turn on for this device' })).toBeVisible();
  await expect(page.locator('[data-push-guide]')).toHaveCount(0);

  await permission('denied');
  await openDeviceNotifications(page);
  await expect(page.locator('[data-push-guide="blocked"]')).toContainText("browser's site settings");
  await expect(page.getByRole('button', { name: 'Turn on for this device' })).toHaveCount(0);
});

test('pages carry the Home Screen icon and title Safari uses when installing (#133)', async ({ page }) => {
  await page.goto('/');
  const apple = page.locator('link[rel="apple-touch-icon"]');
  await expect(apple).toHaveAttribute('href', '/app-icon/180.png');
  const appleIcon = await page.request.get('/app-icon/180.png');
  expect(appleIcon.status()).toBe(200);
  expect(appleIcon.headers()['content-type']).toBe('image/png');
  // The file-based favicon must survive next to the configured Apple icon.
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/icon.svg');
  expect((await page.request.get('/icon.svg')).status()).toBe(200);
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute('content', 'Arrakis');
  await expect(
    page.locator('meta[name="mobile-web-app-capable"], meta[name="apple-mobile-web-app-capable"]').first(),
  ).toHaveAttribute('content', 'yes');
});
