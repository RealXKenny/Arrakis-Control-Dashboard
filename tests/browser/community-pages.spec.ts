import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { afterHydration, test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
test.afterEach(async () => {
  await fakeConsole.reset();
});

const noOverflow = () => document.documentElement.scrollWidth <= innerWidth;

test('members use the shared lists on a phone', async ({ page, context }) => {
  const member = await fakeConsole.newMember('List maker');
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/builds');
  await afterHydration(page.getByLabel('Build name'));
  await page.getByLabel('Build name').fill('Scout kit');
  await page.getByLabel('One item or skill per line').fill('Stillsuit');
  await page.getByRole('button', { name: 'Save build' }).click();
  await expect(page.getByRole('heading', { name: 'Scout kit' })).toBeVisible();
  expect(await page.evaluate(noOverflow)).toBe(true);

  await page.goto('/clips');
  await afterHydration(page.getByLabel('Title'));
  await page.getByLabel('Title').fill('Worm escape');
  await page.getByLabel('Video link').fill('https://youtu.be/abc');
  await page.getByRole('button', { name: 'Share' }).click();
  await page.getByRole('button', { name: 'Vote (0)' }).click();
  await expect(page.getByRole('button', { name: 'Vote (1)' })).toBeVisible();

  await page.goto('/loans');
  await afterHydration(page.getByLabel('Borrower’s Discord user ID'));
  await page.getByLabel('Borrower’s Discord user ID').fill('123456789012345678');
  await page.getByLabel('Amount').fill('500');
  await page.getByRole('button', { name: 'Offer loan' }).click();
  await expect(page.getByText('0/500 Solari')).toBeVisible();
  expect(await page.evaluate(noOverflow)).toBe(true);

  for (const [path, heading] of [
    ['/tournaments', 'Tournaments'],
    ['/week', 'Your week'],
    ['/gallery', 'Event gallery'],
    ['/announcements', 'Announcements'],
    ['/jobs', 'Jobs board'],
    ['/streaming', 'Streaming now'],
  ]) {
    await page.goto(path!);
    await expect(page.getByRole('heading', { level: 1, name: heading! })).toBeVisible();
    await expect(page.getByText('unavailable')).toHaveCount(0);
    expect(await page.evaluate(noOverflow), path).toBe(true);
  }
  for (const path of ['/builds', '/loans', '/clips', '/week', '/streaming']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.evaluate(axeSource);
    const serious = await page.evaluate(async () => {
      const axe = (
        window as unknown as { axe: { run: () => Promise<{ violations: { id: string; impact: string }[] }> } }
      ).axe;
      return (await axe.run()).violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => v.id);
    });
    expect(serious, path).toEqual([]);
  }
  expect(errors).toEqual([]);
});
