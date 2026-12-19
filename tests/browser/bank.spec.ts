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

    // #103: the three transfers download as a CSV for the chosen days, newest first.
    const download = page.waitForEvent('download');
    await page
      .locator('section[aria-labelledby="bank-history-download"]')
      .getByRole('button', { name: 'Download CSV' })
      .click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^arrakis-bank-\d{4}-\d{2}-\d{2}-to-\d{4}-\d{2}-\d{2}\.csv$/);
    const csv = Buffer.concat(await (await file.createReadStream()).toArray()).toString('utf8');
    const rows = csv.trim().split('\r\n');
    expect(rows[0]).toContain('when_utc,activity,solaris_in,solaris_out,items_in,items_out');
    expect(rows.slice(1).map((row) => row.split(',')[1])).toEqual(['withdrawal', 'deposit', 'deposit']);
    expect(rows[3]).toContain(',1200,');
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

  test('two members trade between their banks, and both confirm before anything moves', async ({ browser }) => {
    // Two signed-in members, deposits and several reloads: WebKit on CI needs more than the default 30 seconds.
    test.slow();
    const deposit = async (page: Page, amount: string) => {
      await page.goto('/bank');
      await ready(page);
      await page.getByLabel('Amount (Solaris)').fill(amount);
      await page.getByRole('button', { name: 'Deposit to bank' }).click();
      await page.getByRole('button', { name: 'Confirm' }).click();
      await expect(page.getByText('Done.')).toBeVisible();
    };
    const bankSolaris = (page: Page) => page.locator('section[aria-labelledby="bank-solaris"] p').first();
    const trades = (page: Page) => page.locator('section[aria-labelledby="bank-trades"]');

    const proposerContext = await browser.newContext();
    const partnerContext = await browser.newContext();
    await signIn(proposerContext);
    await signIn(partnerContext);
    const proposer = await proposerContext.newPage();
    const partner = await partnerContext.newPage();
    await deposit(proposer, '1000');
    await deposit(partner, '400');
    const consoleWrites = (await sent('/add-currency')).length;

    await trades(proposer)
      .getByLabel(/Solaris from your bank/)
      .fill('300');
    await trades(proposer).getByRole('button', { name: 'Create trade' }).click();
    await expect(proposer.getByRole('heading', { name: 'Reserve this and create the trade?' })).toBeVisible();
    await proposer.getByRole('button', { name: 'Confirm' }).click();
    await expect(proposer.getByText(/Trade created\. Share the code/)).toBeVisible();
    const code = (await trades(proposer).locator('code').first().textContent())!.trim();
    expect(code).toMatch(/^[A-Z2-9]{8}$/);
    await expect(bankSolaris(proposer)).toContainText('700');

    await trades(partner).getByLabel('Trade code').fill(code);
    await trades(partner).getByRole('button', { name: 'Find trade' }).click();
    await expect(trades(partner)).toContainText('300 Solaris');
    await trades(partner).locator('#trade-answer-solaris').fill('150');
    await trades(partner).getByRole('button', { name: 'Send my side' }).click();
    await partner.getByRole('button', { name: 'Confirm' }).click();
    await expect(partner.getByText('Your side is reserved.')).toBeVisible();
    await expect(bankSolaris(partner)).toContainText('250');

    // Each member has a window of their own and the partner's was used last. WebKit treats a page that loads behind
    // another window as hidden and runs no animation frames for it, so Playwright's "stable" check before a click never
    // completes: the Confirm click below timed out on both CI attempts. Bring the proposer's window forward first.
    await proposer.bringToFront();
    await proposer.reload();
    await trades(proposer).getByRole('button', { name: 'Accept' }).click();
    await expect(proposer.getByRole('heading', { name: 'Accept this trade? It cannot be undone.' })).toBeVisible();
    await proposer.getByRole('button', { name: 'Confirm' }).click();
    await expect(proposer.getByText('Trade completed. Both banks are updated.')).toBeVisible();
    await expect(bankSolaris(proposer)).toContainText('850');
    await partner.bringToFront();
    await partner.reload();
    await expect(bankSolaris(partner)).toContainText('550');
    // A trade never touches the game.
    expect(await sent('/add-currency')).toHaveLength(consoleWrites);
    await proposerContext.close();
    await partnerContext.close();
  });

  test('a large trade needs a second confirmation from both players before anything moves (#168)', async ({
    browser,
  }) => {
    // Two signed-in members, deposits and several reloads: WebKit on CI needs more than the default 30 seconds.
    test.slow();
    // The browser fixture's site settings ask for a second confirmation from 5,000 Solaris (browser-server.mjs).
    const deposit = async (page: Page, amount: string) => {
      await page.goto('/bank');
      await ready(page);
      await page.getByLabel('Amount (Solaris)').fill(amount);
      await page.getByRole('button', { name: 'Deposit to bank' }).click();
      await page.getByRole('button', { name: 'Confirm' }).click();
      await expect(page.getByText('Done.')).toBeVisible();
    };
    const bankSolaris = (page: Page) => page.locator('section[aria-labelledby="bank-solaris"] p').first();
    const trades = (page: Page) => page.locator('section[aria-labelledby="bank-trades"]');

    const proposerContext = await browser.newContext();
    const partnerContext = await browser.newContext();
    await signIn(proposerContext);
    await signIn(partnerContext);
    const proposer = await proposerContext.newPage();
    const partner = await partnerContext.newPage();
    await deposit(proposer, '4500');
    await deposit(partner, '1500');
    // 4,000 + 1,000 Solaris together reach the fixture's 5,000 (fake characters hold 5,000 each).

    await trades(proposer)
      .getByLabel(/Solaris from your bank/)
      .fill('4000');
    await trades(proposer).getByRole('button', { name: 'Create trade' }).click();
    await proposer.getByRole('button', { name: 'Confirm' }).click();
    await expect(proposer.getByText(/Trade created\. Share the code/)).toBeVisible();
    const code = (await trades(proposer).locator('code').first().textContent())!.trim();

    await trades(partner).getByLabel('Trade code').fill(code);
    await trades(partner).getByRole('button', { name: 'Find trade' }).click();
    await trades(partner).locator('#trade-answer-solaris').fill('1000');
    await trades(partner).getByRole('button', { name: 'Send my side' }).click();
    await partner.getByRole('button', { name: 'Confirm' }).click();
    await expect(partner.getByText('Your side is reserved.', { exact: false })).toBeVisible();

    // The proposer cannot accept until the partner confirms a second time.
    await proposer.bringToFront();
    await proposer.reload();
    await expect(trades(proposer)).toContainText('Large trade: waiting for the other player to confirm a second time.');
    await expect(trades(proposer).getByRole('button', { name: 'Accept' })).toHaveCount(0);

    // The partner's second confirmation: a summary and a box that must be ticked.
    await partner.bringToFront();
    await partner.reload();
    await trades(partner).getByRole('button', { name: 'Confirm large trade' }).click();
    await expect(partner.getByRole('heading', { name: 'Large trade: confirm a second time' })).toBeVisible();
    await expect(partner.getByText('Solaris changing hands')).toBeVisible();
    const partnerConfirm = partner.getByRole('button', { name: 'Confirm', exact: true });
    await expect(partnerConfirm).toBeDisabled();
    await partner.getByLabel('I checked both sides. Once accepted, the trade cannot be undone.').click();
    await expect(partner.getByLabel('I checked both sides. Once accepted, the trade cannot be undone.')).toBeChecked();
    await expect(partnerConfirm).toBeEnabled();
    await partnerConfirm.click();
    await expect(trades(partner).getByRole('status')).toContainText('Confirmed a second time.');
    await expect(trades(partner)).toContainText('Large trade: you confirmed a second time.');

    // The proposer's Accept opens the same summary instead of sending.
    await proposer.bringToFront();
    await proposer.reload();
    await expect(trades(proposer)).toContainText('Large trade: the other player confirmed a second time.');
    await trades(proposer).getByRole('button', { name: 'Accept' }).click();
    await proposer.getByRole('button', { name: 'Confirm', exact: true }).click();
    await expect(proposer.getByRole('heading', { name: 'Large trade: confirm a second time' })).toBeVisible();
    await expect(bankSolaris(proposer)).toContainText('500');
    await proposer.getByLabel('I checked both sides. Once accepted, the trade cannot be undone.').click();
    await proposer.getByRole('button', { name: 'Confirm', exact: true }).click();
    await expect(proposer.getByText('Trade completed. Both banks are updated.')).toBeVisible();
    await expect(bankSolaris(proposer)).toContainText('1,500');
    await proposerContext.close();
    await partnerContext.close();
  });

  test('sets up a recurring transfer to another member by share code, then pauses, resumes and cancels it (#167)', async ({
    browser,
  }) => {
    // Two signed-in members and several reloads take about 21 of the default 30 seconds in local WebKit; CI's WebKit ran
    // out, like the trade test above.
    test.slow();
    const recurring = (page: Page) => page.locator('section[aria-labelledby="bank-recurring"]');
    const payerContext = await browser.newContext();
    const recipientContext = await browser.newContext();
    await signIn(payerContext);
    await signIn(recipientContext);
    const payer = await payerContext.newPage();
    const recipient = await recipientContext.newPage();

    await payer.goto('/bank');
    await ready(payer);
    await recurring(payer).getByLabel('Solaris each time').fill('250');
    await recurring(payer).getByLabel('How often').selectOption('month');
    await recurring(payer).getByRole('button', { name: 'Create share code' }).click();
    await expect(recurring(payer).getByText(/Set up\. Share the code/)).toBeVisible();
    await expect(recurring(payer)).toContainText('Waiting for the other member to enter the code');
    const code = (await recurring(payer).locator('code').first().textContent())!.trim();
    expect(code).toMatch(/^[A-Z2-9]{8}$/);

    // The payer cannot accept their own code.
    await recurring(payer).getByLabel('Share code').fill(code);
    await recurring(payer).getByRole('button', { name: 'Accept' }).click();
    await expect(recurring(payer).getByRole('alert')).toContainText('your own recurring transfer');

    await recipient.goto('/bank');
    await ready(recipient);
    await recurring(recipient).getByLabel('Share code').fill(code.toLowerCase());
    await recurring(recipient).getByRole('button', { name: 'Accept' }).click();
    await expect(recurring(recipient).getByText('Accepted. The payments will arrive in your bank.')).toBeVisible();
    await expect(recurring(recipient)).toContainText('You receive');
    await expect(recurring(recipient).getByRole('button', { name: 'Pause' })).toHaveCount(0);

    await payer.bringToFront();
    await payer.reload();
    await expect(recurring(payer)).toContainText('Next payment');
    await recurring(payer).getByRole('button', { name: 'Pause' }).click();
    await expect(recurring(payer).getByText(/^Paused\./)).toBeVisible();
    await recurring(payer).getByRole('button', { name: 'Resume' }).click();
    await expect(recurring(payer).getByText(/^Resumed\./)).toBeVisible();

    // Either side can stop it; cancelling asks once more first.
    await recipient.bringToFront();
    await recipient.reload();
    await recurring(recipient).getByRole('button', { name: 'Cancel', exact: true }).click();
    await recurring(recipient).getByRole('button', { name: 'Yes, cancel it' }).click();
    await expect(recurring(recipient).getByText('Cancelled. No more payments will be made.')).toBeVisible();
    await expect(recurring(recipient)).toContainText('No recurring transfers.');
    await payerContext.close();
    await recipientContext.close();
  });

  test("lists an item for auction and holds a bid in the bidder's bank, never touching the game", async ({
    browser,
  }) => {
    // Two signed-in members, two deposits and three reloads take about 16 of the default 30 seconds in local WebKit
    // (4 in Chromium); CI's WebKit ran out at 30, like the trade and recurring transfer tests above. The retry cannot
    // recover a timed-out run because the first attempt's auction is still listed, so the time has to fit in one try.
    test.slow();
    const auctions = (page: Page) => page.locator('section[aria-labelledby="bank-auctions"]');
    const bankSolaris = (page: Page) => page.locator('section[aria-labelledby="bank-solaris"] p').first();
    const sellerContext = await browser.newContext();
    const bidderContext = await browser.newContext();
    await signIn(sellerContext);
    await signIn(bidderContext);
    const seller = await sellerContext.newPage();
    const bidder = await bidderContext.newPage();

    await seller.goto('/bank');
    await ready(seller);
    await seller.getByLabel('How many Spice Melange to deposit').fill('15');
    await seller.getByRole('button', { name: 'Deposit', exact: true }).click();
    await seller.getByRole('button', { name: 'Confirm' }).click();
    await expect(seller.getByText('Done.')).toBeVisible();

    await bidder.goto('/bank');
    await ready(bidder);
    await bidder.getByLabel('Amount (Solaris)').fill('400');
    await bidder.getByRole('button', { name: 'Deposit to bank' }).click();
    await bidder.getByRole('button', { name: 'Confirm' }).click();
    await expect(bidder.getByText('Done.')).toBeVisible();
    // Game writes only: the linked-player lookup (`players/me`) is a POST read made on every page load.
    const gameWrites = async () =>
      (await fakeConsole.requests()).filter(
        (request) => request.method !== 'GET' && request.path.startsWith('/api/players/'),
      ).length;
    const consoleWrites = await gameWrites();

    const sell = auctions(seller);
    await sell.getByLabel('Item').selectOption({ label: 'Spice Melange (15)' });
    await sell.getByLabel('Quantity').fill('10');
    await sell.getByLabel('Minimum bid').fill('100');
    await sell.getByRole('button', { name: 'List for auction' }).click();
    await expect(seller.getByText('Your auction is listed.', { exact: false })).toBeVisible();
    await expect(sell.locator('[data-auction-history]')).toContainText('10 × Spice Melange');
    await expect(sell.locator('[data-auction-history]').getByRole('button', { name: 'Withdraw' })).toBeVisible();

    await bidder.reload();
    const board = auctions(bidder).locator('[data-auction-board]');
    await expect(board).toContainText('10 × Spice Melange');
    await expect(board).toContainText('Minimum bid 100 Solaris');
    await board.getByLabel('Bid on Spice Melange').fill('150');
    await board.getByRole('button', { name: 'Bid' }).click();
    await expect(bidder.getByText('Bid placed.', { exact: false })).toBeVisible();
    await expect(board).toContainText('Top bid 150 Solaris');
    await expect(board).toContainText('You are winning');
    await expect(bankSolaris(bidder)).toContainText('250');

    // Once someone has bid, the seller can no longer withdraw it.
    await seller.reload();
    await expect(auctions(seller).locator('[data-auction-history]')).toContainText('Top bid 150 Solaris');
    await expect(
      auctions(seller).locator('[data-auction-history]').getByRole('button', { name: 'Withdraw' }),
    ).toHaveCount(0);
    // An auction never touches the game.
    expect(await gameWrites()).toBe(consoleWrites);
    await sellerContext.close();
    await bidderContext.close();
  });
});
