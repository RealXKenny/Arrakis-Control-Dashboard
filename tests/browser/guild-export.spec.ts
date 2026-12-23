import { readFileSync } from 'node:fs';
import { expect, test } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('a member downloads the guild data they can see (d322)', async ({ page, context }) => {
  const member = await fakeConsole.newMember('Export Reader', { guild: { id: '2', role: 1 } });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/guild');
  const card = page.getByRole('region', { name: 'Guild export', exact: true });
  const download = page.waitForEvent('download');
  await card.getByRole('button', { name: 'Download as JSON' }).click();
  const data = JSON.parse(readFileSync(await (await download).path(), 'utf8'));
  expect(data.roster.length).toBeGreaterThan(0);
  expect(data.unavailable).toEqual([]);
  await expect(card.getByRole('status')).toHaveText('Guild data exported.');
});
