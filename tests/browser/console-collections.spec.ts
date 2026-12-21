import type { BrowserContext } from '@playwright/test';
import { expect, openDetails, test } from '../helpers/browser-test';
import { fakeConsole, type TestMember } from '../helpers/fake-console-client';

/** Console data added in Dec 2026: keystones, cosmetics, research, stored vehicles, Frostbite, fuel capacity, terms. */
const signInAs = (context: BrowserContext, member: TestMember) =>
  context.setExtraHTTPHeaders({ Cookie: member.cookie });

test.afterEach(async () => {
  await fakeConsole.reset();
});

const details = {
  vitals: { currentHealth: 150, maxHealth: 150, hydration: 82, frostbiteStacks: 3 },
  specs: {
    rows: [
      {
        track_type: 'Combat',
        level: 4,
        keystone_count: 1,
        keystone_total: 2,
        keystones: [
          { name: 'Combat_CombatKeystone_SkillPoint4', owned: true },
          { name: 'Combat_CombatKeystone_SkillPoint8', owned: false },
        ],
      },
    ],
  },
  customizations: {
    libraryAvailable: true,
    rows: [
      { itemId: 'B1C3_Atre_Suit', name: 'Atreides Field Suit', group: 'Atreides', status: 'Unlocked' },
      { itemId: 'B1C3_Hark_Mask', name: 'Harkonnen Mask', group: 'Harkonnen', status: 'Available' },
    ],
  },
  'research-items': {
    rows: [{ itemKey: 'BLD_WaterTower_Patent', unlocked: true }],
    tabInfo: { name: 'Water Discipline', sections: ['Construction'] },
    tabEntries: [{ itemKey: 'BLD_WaterTower_Patent', displayName: 'Water Tower', category: 'Construction' }],
  },
  vehicles: {
    rows: [
      {
        id: 'v1',
        name: 'Old Tank',
        type: 'Battle Tank',
        relationship: 'Owner',
        lifecycle_state: 'VehicleBackup',
      },
    ],
  },
  bases: {
    rows: [
      {
        id: 'b1',
        name: 'Stronghold One',
        relationship: 'owner',
        generatorRuntimeSeconds: 60000,
        fuelCells: 250,
        generatorFuelCapacity: 998,
      },
    ],
  },
};

test('the character page shows keystones, cosmetics, research, stored vehicles and Frostbite stacks', async ({
  page,
  context,
}) => {
  await signInAs(context, await fakeConsole.newMember('Jessica', { details }));
  await page.goto('/character');
  await expect(page.getByRole('heading', { name: 'Jessica' })).toBeVisible();
  await expect(page.getByText('Frostbite stacks')).toBeVisible();
  await expect(page.getByText('Keystones 1/2')).toBeVisible();
  await expect(page.locator('[data-customizations]')).toContainText('Atreides Field Suit');
  await expect(page.locator('[data-customizations]')).not.toContainText('Harkonnen Mask');
  await expect(page.locator('[data-research-purchased="true"] img')).toHaveCount(1);
  await expect(page.locator('[data-stored-vehicles]')).toContainText('Old Tank');
  await expect(page.locator('[data-stored-vehicles]')).toContainText('Vehicle Backup');
  const art = await page.request.get('/game-art/research/BLD_WaterTower_Patent.png');
  expect(art.status()).toBe(200);
  expect(art.headers()['content-type']).toBe('image/png');
  expect((await page.request.get('/game-art/research/..%2F..%2Fpackage.json')).status()).toBe(404);
});

test('customizations show a dozen, then the whole list as one with the toggle underneath', async ({
  page,
  context,
}) => {
  const rows = Array.from({ length: 14 }, (_, index) => ({
    itemId: `Cosmetic_${index + 1}`,
    name: `Cosmetic ${index + 1}`,
    group: 'Atreides',
    status: 'Unlocked',
  }));
  await signInAs(
    context,
    await fakeConsole.newMember('Irulan', {
      details: { ...details, customizations: { libraryAvailable: true, rows } },
    }),
  );
  await page.goto('/character');
  const panel = page.locator('[data-customizations]');
  await expect(panel.getByText('Cosmetic 12', { exact: true })).toBeVisible();
  await expect(panel.getByText('Cosmetic 13', { exact: true })).toBeHidden();
  await openDetails(panel.getByText('Show all (14)'));
  await expect(panel.getByText('Cosmetic 14', { exact: true })).toBeVisible();
  // One list, with the toggle below its last item.
  await expect(panel.getByRole('list')).toHaveCount(1);
  const last = await panel.getByText('Cosmetic 14', { exact: true }).boundingBox();
  const toggle = await panel.getByText('Show less').boundingBox();
  expect(toggle!.y).toBeGreaterThan(last!.y);
  await panel.getByText('Show less').click();
  await expect(panel.getByText('Cosmetic 13', { exact: true })).toBeHidden();
});

test('holdings show generator fuel against capacity', async ({ page, context }) => {
  await signInAs(context, await fakeConsole.newMember('Gurney', { details }));
  await page.goto('/holdings');
  await expect(page.getByText('250 / 998 cells')).toBeVisible();
});

test('the Landsraad history lists earlier terms and the decree pool', async ({ page, context }) => {
  await fakeConsole.setShared({
    landsraadTerms: {
      capabilities: { landsraad: true },
      terms: [
        {
          number: 16,
          current: false,
          startTime: '2026-11-24 00:00:00+00',
          endTime: '2026-12-01 00:00:00+00',
          reigningFaction: 'Harkonnen',
          activeDecree: 'ExperienceRateIncrease',
          electedDecree: 'MeleeDamageIncreased',
          winningFaction: 'Atreides',
          houseCount: 1,
          housesCompleted: 1,
          factions: [{ name: 'Atreides', progress: 5000, housesWon: 1 }],
          houses: [{ name: 'Alexin', completed: true, winningFaction: 'Atreides' }],
        },
      ],
    },
    landsraadDecrees: {
      capabilities: { landsraad: true },
      decrees: [{ name: 'ExperienceRateIncrease', weight: 1, inRotation: true, active: true }],
    },
  });
  await signInAs(context, await fakeConsole.newMember('Duncan'));
  await page.goto('/landsraad');
  await expect(page.getByRole('heading', { name: 'Landsraad history' })).toBeVisible();
  await expect(page.locator('[data-landsraad-term="16"]')).toContainText('Melee Damage Increased');
  await expect(page.locator('[data-decree-pool]')).toContainText('Experience Rate Increase');
  await expect(page.locator('[data-decree-pool]')).toContainText('In force');
});
