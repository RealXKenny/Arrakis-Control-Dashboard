import { test, expect, expectAddress } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('PvP leaderboard ranks players by kills with deaths, K/D and the latest kills', async ({ page }) => {
  const me = await fakeConsole.newMember('Sand Duelist');
  await fakeConsole.setShared({
    combat: {
      supported: true,
      status: 'recording',
      recordedSince: '2026-11-01T00:00:00Z',
      leaderboard: [
        { controllerId: '11', name: 'Feyd', kills: 12, deaths: 3, selfDeaths: 0, otherDeaths: 2, unknownDeaths: 0 },
        { controllerId: '12', name: 'Gurney', kills: 12, deaths: 1, selfDeaths: 0, otherDeaths: 0, unknownDeaths: 0 },
        {
          controllerId: '13',
          name: 'Sand Duelist',
          kills: 0,
          deaths: 5,
          selfDeaths: 1,
          otherDeaths: 0,
          unknownDeaths: 0,
        },
        {
          controllerId: '14',
          name: 'Storm Victim',
          kills: 0,
          deaths: 0,
          selfDeaths: 0,
          otherDeaths: 7,
          unknownDeaths: 0,
        },
      ],
      recentKills: [{ id: 'a:1', time: '2026-12-04T20:00:00Z', map: 'DeepDesert_1', killer: 'Gurney', victim: 'Feyd' }],
    },
  });
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/pvp');
  await expect(page.getByRole('heading', { level: 1, name: 'PvP leaderboard' })).toBeVisible();
  const table = page.getByRole('table', { name: 'Players ranked by PvP kills' });
  await expect(table.locator('tbody tr')).toHaveCount(3);
  await expect(table.locator('tbody tr').first()).toContainText('Gurney');
  await expect(table.locator('tbody tr').first()).toContainText('12.00');
  await expect(table.locator('tbody tr').nth(1)).toContainText('4.00');
  await expect(table.locator('tbody tr').nth(2)).toContainText('0.00');
  // Screen readers (#135): the rank column is the sorted one, and each row header carries rank and name together.
  await expect(table.getByRole('columnheader', { name: 'Rank' })).toHaveAttribute('aria-sort', 'ascending');
  await expect(table.getByRole('rowheader').first()).toHaveText('Rank 1, Gurney');
  await expect(table.getByRole('rowheader').nth(1)).toHaveText('Rank 2, Feyd');
  await expect(table.getByRole('cell', { name: 'Rank 1' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Leaderboard highlights' })).toContainText('24');
  await expect(page.getByRole('region', { name: 'Latest PvP kills' })).toContainText('Gurney');
  // Find a player: only matching rows, with their real rank, as a shareable link.
  await page.getByRole('searchbox').fill('gurn');
  await page.getByRole('button', { name: 'Search' }).click();
  await expectAddress(page, /\/pvp\?q=gurn/);
  await expect(table.locator('tbody tr')).toHaveCount(1);
  await expect(table.locator('tbody tr').first()).toContainText('Gurney');
  await expect(page.getByText('1 match')).toBeVisible();
  await page.goto('/pvp?q=nobody');
  await expect(page.getByText('No ranked character matches that name.')).toBeVisible();
});

test('Guild war seasons tab (#130) opens from the PvP tabs and explains when the first season appears', async ({
  page,
}) => {
  const me = await fakeConsole.newMember('Season Watcher');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/pvp');
  await page.getByRole('link', { name: 'Guild war seasons' }).click();
  await expectAddress(page, /\/pvp\?tab=seasons/);
  await expect(page.getByText('No guild wars season yet')).toBeVisible();
  // An unknown or malformed season id falls back to the newest season instead of failing.
  await page.goto('/pvp?tab=seasons&season=not-a-month');
  await expect(page.getByText('No guild wars season yet')).toBeVisible();
});
