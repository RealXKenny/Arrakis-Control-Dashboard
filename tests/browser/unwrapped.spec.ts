import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('Unwrapped steps through the server recap and opens the member recap', async ({ page }) => {
  const member = await fakeConsole.newMember('Arrakis Demo');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/unwrapped');
  await expect(page.getByRole('heading', { level: 1, name: /^Unwrapped \d{4}$/ })).toBeVisible();

  // The year starts sealed; opening it starts the story.
  await page.getByRole('button', { name: 'Unwrap' }).click();
  const server = page.getByRole('region', { name: 'Server recap' });
  await expect(server.getByRole('group', { name: /^1 of \d+:/ })).toBeVisible();
  await expect(server.getByRole('button', { name: 'Previous' })).toBeDisabled();

  // The fake Console's records board: 9 records and 36 runs.
  const stage = server.locator('[tabindex="0"]');
  await stage.focus();
  for (let step = 0; step < 8 && !(await server.getByText('dungeon runs on the board').isVisible()); step++)
    await page.keyboard.press('ArrowRight');
  await expect(server.getByText('dungeon runs on the board')).toBeVisible();
  await expect(server.getByText('36', { exact: true })).toBeVisible();
  await expect(server.getByText(/does not record when a run happened/)).toBeVisible();

  // Moving by hand pauses the story.
  await expect(server.getByRole('button', { name: 'Play' })).toBeVisible();
  await page.keyboard.press('End');
  await server.getByRole('button', { name: 'See your own year' }).click();
  await expect(page.getByRole('button', { name: 'You', pressed: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Your recap' })).toBeVisible();
});

test('a member can share their year by link and take it back', async ({ page, browser }) => {
  const member = await fakeConsole.newMember('Arrakis Demo');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/unwrapped');
  await page.getByRole('button', { name: 'You' }).click();
  await page.getByRole('button', { name: 'Create a share link' }).click();
  const link = page.getByRole('link', { name: /\/wrapped\// });
  const url = (await link.getAttribute('href'))!;

  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto(url);
  await expect(visitor.getByRole('region', { name: 'Your recap' })).toBeVisible();

  await page.getByRole('button', { name: 'Stop sharing' }).click();
  await expect(page.getByRole('button', { name: 'Create a share link' })).toBeVisible();
  expect((await visitor.goto(url))!.status()).toBe(404);
  await visitor.context().close();
});

test('the year can be made into a video in the browser', async ({ page }) => {
  test.setTimeout(120_000);
  const member = await fakeConsole.newMember('Arrakis Demo');
  await page.context().setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/unwrapped');
  await page.getByRole('button', { name: 'You', exact: true }).click();
  await page.getByRole('button', { name: 'Play as video' }).click();
  await expect(page.getByRole('img', { name: 'Your Unwrapped video' })).toBeVisible();
  const download = page.getByRole('link', { name: 'Download video' });
  await expect(download).toBeVisible({ timeout: 90_000 });
  await expect(download).toHaveAttribute('download', /^unwrapped-\d{4}\.(mp4|webm)$/);
});
