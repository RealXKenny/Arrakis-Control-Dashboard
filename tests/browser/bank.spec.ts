import type { BrowserContext, Page } from '@playwright/test';
import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

/**
 * The player bank in a real browser, against the production build. Redis is the fixture's bank emulation
 * (tests/helpers/bank-redis.mjs) and the Console is the fake one, which keeps the character's Solaris and backpack.
 */

const backpack = () => ({
  rows: [
    {
      id: 77,
      template_id: 'SpiceMelange',
      display_name: 'Spice Melange',
      inventory_type: 0,
      stack_size: 40,
      quality_level: 0,
    },
    {
      id: 78,
      template_id: 'Kindjal_T5',
      display_name: 'Kindjal',
      inventory_type: 0,
      stack_size: 1,
      quality_level: 3,
      current_durability: 40,
      max_durability: 100,
    },
  ],
});

async function signIn(context: BrowserContext, patch: Record<string, unknown> = {}) {
  const member = await fakeConsole.newMember('Bank Tester', {
    linked: { online: false, onlineStatus: 'Offline' },
    details: { 'solaris-coin': { total: 5_000 }, inventory: backpack() },
    ...patch,
  });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  return member;
}

const ready = (page: Page) => expect(page.getByText(/You are (logged out of|still in) the game/)).toBeVisible();
const sent = async (suffix: string) =>
  (await fakeConsole.requests()).filter(
    (request) => request.method !== 'GET' && request.path.includes('/api/players/') && request.path.endsWith(suffix),
  );

test.afterEach(async () => {
  await fakeConsole.reset();
});

test.describe('player bank', () => {
  test('deposits Solaris and part of a stack, then withdraws the items back', async ({ page, context }) => {
    await signIn(context);
    await page.goto('/bank');
    await expect(page.getByRole('heading', { name: 'Bank', level: 1 })).toBeVisible();
    await ready(page);

    await page.getByLabel('Amount (Solaris)').fill('1200');
    await page.getByRole('button', { name: 'Deposit to bank' }).click();
    await expect(page.getByRole('heading', { name: 'Put 1,200 Solaris in your bank?' })).toBeVisible();
    expect(await sent('/add-currency')).toHaveLength(0); // nothing moves before the member confirms
    await page.getByRole('button', { name: 'Confirm' }).click();
    await expect(page.getByText('Done.')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="bank-solaris"] p').first()).toContainText('1,200');
    expect((await sent('/add-currency')).map((request) => JSON.parse(request.body ?? '{}').amount)).toEqual([-1200]);

    await page.getByLabel('How many Spice Melange to deposit').fill('15');
    await page.getByRole('button', { name: 'Deposit', exact: true }).click();
    await page.getByRole('button', { name: 'Confirm' }).click();
    await expect(page.getByText('Done.')).toBeVisible();
    const stored = page.locator('section[aria-labelledby="bank-items"]');
    await expect(stored).toContainText('Spice Melange × 15');
    await expect(page.locator('section[aria-labelledby="bank-backpack"]')).toContainText('Spice Melange × 25');

    await stored.getByRole('button', { name: 'Withdraw' }).click();
    await page.getByRole('button', { name: 'Confirm' }).click();
    await expect(page.getByText('Done.')).toBeVisible();
    await expect(stored).toContainText('Nothing stored yet');
    expect((await sent('/give-item-id')).map((request) => JSON.parse(request.body ?? '{}'))).toEqual([
      { itemId: 'SpiceMelange', quantity: 15, quality: 0 },
    ]);
  });

  test('keeps gear whose augments are unknown in the backpack', async ({ page, context }) => {
    await signIn(context);
    await page.goto('/bank');
    await ready(page);
    const backpackSection = page.locator('section[aria-labelledby="bank-backpack"]');
    await expect(backpackSection).toContainText('Kindjal');
    await expect(backpackSection).toContainText('Its augments cannot be restored exactly');
  });

  test('nothing moves while the character is online', async ({ page, context }) => {
    await signIn(context, { linked: { online: true, onlineStatus: 'Online' } });
    await page.goto('/bank');
    await expect(page.getByText('You are still in the game. Log out, then press Check again.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Deposit to bank' })).toBeDisabled();
    expect(await sent('/add-currency')).toHaveLength(0);
  });
});
