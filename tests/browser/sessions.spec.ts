import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import { APP_ORIGIN } from '../helpers/browser-origin';
test.afterEach(async () => {
  await fakeConsole.reset();
});
const manager = (page: import('@playwright/test').Page) =>
  page.getByRole('region', { name: 'Signed-in devices', exact: true });

test('lists this device and guards Sign out everywhere behind a typed confirmation', async ({ page }) => {
  const member = await fakeConsole.newMember('Session owner');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/sessions');
  await expect(page.getByRole('heading', { name: 'Signed-in devices', level: 1 })).toBeVisible();
  await expect(manager(page).getByRole('status')).toContainText('up to date');
  await expect(manager(page).getByText('This device')).toBeVisible();
  await expect(manager(page).getByText('No other device is signed in.')).toBeVisible();

  await manager(page).getByRole('button', { name: 'Sign out everywhere' }).click();
  const confirm = manager(page).getByRole('button', { name: 'Sign out of every device' });
  await expect(confirm).toBeDisabled();
  await manager(page).getByLabel('Type SIGN OUT EVERYWHERE to confirm').fill('SIGN OUT');
  await expect(confirm).toBeDisabled();
  await manager(page).getByRole('button', { name: 'Cancel' }).click();
  await expect(confirm).toHaveCount(0);

  const api = await page.request.post('/api/v2/auth/sessions', {
    headers: { Origin: APP_ORIGIN },
    data: { action: 'revoke-all' },
  });
  expect(api.status()).toBe(400);
});
