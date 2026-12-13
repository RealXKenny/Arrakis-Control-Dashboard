import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('/achievements lists game and Discord milestones with their bank rewards', async ({ page }) => {
  const me = await fakeConsole.newMember('Achievement Hunter');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/achievements');
  await expect(page.getByRole('heading', { name: 'Achievements', level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'How it works' })).toContainText('player bank');
  for (const section of ['PvP', 'Playtime', 'Discord community'])
    await expect(page.getByRole('region', { name: section })).toBeVisible();
  const first = page.getByRole('article', { name: 'First Blood' });
  await expect(first).toContainText('10,000 Solaris');
  await expect(first).toContainText('Locked');
  await expect(page.getByRole('article', { name: 'Child of Arrakis' })).toContainText('1,000,000 Solaris');
  await expect(page.getByRole('article', { name: 'Path of the Kwisatz (Gold)' })).toContainText('250,000 Solaris');
  await page.evaluate(axeSource);
  const violations = await page.evaluate(
    async () =>
      (
        await (
          window as unknown as { axe: { run(doc: Document, opts: object): Promise<{ violations: unknown[] }> } }
        ).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })
      ).violations,
  );
  expect(violations).toEqual([]);
});
