import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

async function members() {
  const ice = (total: number) => ({ capabilities: { processedIce: true }, total });
  const bases = (...rows: Array<[number, number]>) => ({
    rows: rows.map(([pieces, placeables], index) => ({
      base_id: String(900 + index + pieces),
      relationship: 'Owner',
      piece_count: pieces,
      placeable_count: placeables,
    })),
  });
  const builder = await fakeConsole.newMember('Master Builder', {
    details: { 'processed-ice': ice(12), bases: bases([1200, 40], [300, 10]) },
  });
  const me = await fakeConsole.newMember('Ice Hoarder', {
    details: { 'processed-ice': ice(5_400), bases: bases([90, 4]) },
  });
  const nomad = await fakeConsole.newMember('Sand Nomad', {
    details: { 'processed-ice': ice(0), bases: { rows: [] } },
  });
  const pawn = (member: { discordId: string }) => `1${member.discordId.slice(-7)}`;
  await fakeConsole.setShared({
    players: {
      rows: [builder, me, nomad].map((member) => ({
        actor_id: Number(pawn(member)),
        character_name: member.characterName,
      })),
      totalCount: 3,
    },
  });
  return me;
}

test('Processed Ice leaderboard ranks carried plus base-stored ice', async ({ page }) => {
  const me = await members();
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/processed-ice');
  await expect(page.getByRole('heading', { level: 1, name: 'Processed Ice leaderboard' })).toBeVisible();
  const table = page.getByRole('table', { name: 'Characters ranked by Processed Ice' });
  await expect(table.locator('tbody tr')).toHaveCount(3);
  await expect(table.locator('tbody tr').first()).toContainText('Ice Hoarder');
  await expect(table.locator('tbody tr').first()).toContainText('5,400');
  await page.goto('/processed-ice?q=nomad');
  await expect(table.locator('tbody tr')).toHaveCount(1);
});

test('Top base builders ranks owners by building pieces', async ({ page }) => {
  const me = await members();
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/builders');
  await expect(page.getByRole('heading', { level: 1, name: 'Top base builders' })).toBeVisible();
  const table = page.getByRole('table', { name: 'Characters ranked by building pieces' });
  await expect(table.locator('tbody tr')).toHaveCount(2);
  await expect(table.locator('tbody tr').first()).toContainText('Master Builder');
  await expect(table.locator('tbody tr').first()).toContainText('1,500');
  const highlights = page.getByRole('region', { name: 'Leaderboard highlights' });
  await expect(highlights).toContainText('Top builder');
});
