import { afterHydration, expect, test } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('a member posts a job and another takes it (b162, d222)', async ({ page, context }) => {
  const poster = await fakeConsole.newMember('Job Poster');
  await context.setExtraHTTPHeaders({ Cookie: poster.cookie });
  await page.goto('/jobs');
  await afterHydration(page.getByLabel('What you need'));
  await page.getByLabel('What you need').fill('Escort to the Deep Desert');
  await page.getByRole('button', { name: 'Post job', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Escort to the Deep Desert' })).toBeVisible();

  const worker = await fakeConsole.newMember('Job Worker');
  await context.setExtraHTTPHeaders({ Cookie: worker.cookie });
  await page.goto('/jobs');
  await page.getByRole('button', { name: 'Take job: Escort to the Deep Desert' }).click();
  await expect(page.getByRole('button', { name: 'Release job: Escort to the Deep Desert' })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
