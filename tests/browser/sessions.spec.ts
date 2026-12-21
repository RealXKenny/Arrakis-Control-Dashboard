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
  // Passkeys (#138) are a staff step-up method: members never see the card.
  await expect(page.getByRole('heading', { name: 'Passkeys for staff checks' })).toHaveCount(0);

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

/* #139: a new sign-in alert links to `/sessions?device=<id>`; the page marks that sign-in and focuses it. */
test('marks the sign-in a new sign-in alert points at, and says when it has already ended', async ({ page }) => {
  const { createHash } = await import('node:crypto');
  const member = await fakeConsole.newMember('Alerted owner');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  const sessionId = member.cookie.split('=')[1]!;
  const digest = createHash('sha256').update(sessionId).digest('hex');
  const deviceId = createHash('sha256').update(`device\0${digest}`).digest('hex').slice(0, 32);

  await page.goto(`/sessions?device=${deviceId}`);
  const flagged = manager(page).getByRole('listitem', { name: 'The sign-in from your alert' });
  await expect(flagged).toContainText('From your alert');
  await expect(flagged).toBeFocused();

  await page.goto(`/sessions?device=${'0'.repeat(32)}`);
  await expect(manager(page).getByText('The sign-in from your alert has already ended.')).toBeVisible();
  await expect(manager(page).getByText('From your alert', { exact: true })).toHaveCount(0);
});
