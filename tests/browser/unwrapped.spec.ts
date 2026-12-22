import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('Unwrapped plays the member’s year as a video and the server’s beside it', async ({ page }) => {
  const member = await fakeConsole.newMember('Arrakis Demo');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/unwrapped');
  await expect(page.getByRole('heading', { level: 1, name: /^Unwrapped \d{4}$/ })).toBeVisible();

  // The year starts sealed; opening it starts the video.
  await page.getByRole('button', { name: 'Unwrap' }).click();
  const mine = page.getByRole('region', { name: 'Your recap' });
  await expect(mine.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(mine.getByRole('button', { name: 'Previous' })).toBeDisabled();
  await mine.getByRole('button', { name: 'Next' }).click();
  await expect(mine.getByRole('button', { name: 'Play' })).toBeVisible();

  await page.getByRole('button', { name: 'The server' }).click();
  await page.getByRole('button', { name: 'Unwrap' }).click();
  const server = page.getByRole('region', { name: 'Server recap' });
  await server.getByRole('button', { name: 'Next' }).click();
  await expect(server.getByText('Shipped this year')).toBeVisible();
});

test('a member can share their year by link and take it back', async ({ page, browser }) => {
  const member = await fakeConsole.newMember('Arrakis Demo');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/unwrapped');
  await page.getByRole('button', { name: 'Create a share link' }).click();
  const link = page.getByRole('link', { name: /\/wrapped\// });
  const url = (await link.getAttribute('href'))!;

  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto(url);
  await expect(visitor.getByRole('button', { name: 'Unwrap' })).toBeVisible();

  await page.getByRole('button', { name: 'Stop sharing' }).click();
  await expect(page.getByRole('button', { name: 'Create a share link' })).toBeVisible();
  expect((await visitor.goto(url))!.status()).toBe(404);
  await visitor.context().close();
});
