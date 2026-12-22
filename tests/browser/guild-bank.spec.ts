import type { BrowserContext, Page } from '@playwright/test';
import { expect, test } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import { easternDay } from '../../src/lib/time/eastern';

/**
 * The guild bank in a real browser, against the production build. Redis is the fixture's bank emulation
 * (tests/helpers/bank-redis.mjs); Solaris reaches a member's own bank through the fake Console first.
 */

async function member(context: BrowserContext, name: string, role: number) {
  const signedIn = await fakeConsole.newMember(name, {
    guild: { id: '2', role },
    linked: { online: false, onlineStatus: 'Offline' },
    details: { 'solaris-coin': { total: 5_000 } },
  });
  await context.setExtraHTTPHeaders({ Cookie: signedIn.cookie });
  return signedIn;
}

/** Put Solaris from the character into the member's own bank, the way the Bank page does. */
async function fillOwnBank(page: Page, amount: string) {
  await page.goto('/bank');
  const status = await page.evaluate(
    async (value) =>
      (
        await fetch('/api/v2/bank/transfers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kind: 'deposit',
            asset: 'solaris',
            amount: value,
            idempotencyKey: crypto.randomUUID(),
          }),
        })
      ).status,
    amount,
  );
  expect(status).toBe(200);
}

const guildSolaris = (page: Page) => page.locator('section[aria-labelledby="guild-bank-solaris"] p').first();

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('members deposit and ask, officers approve, and every move is logged', async ({ page, context }) => {
  await member(context, 'Bank Member', 1);
  await fillOwnBank(page, '1000');
  await page.goto('/guild');
  await page
    .getByRole('navigation', { name: 'Guild sections' })
    .getByRole('link', { name: 'Bank', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Guild Solaris' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Withdraw to my bank' })).toHaveCount(0);

  await page.getByLabel('Amount (Solaris)').fill('600');
  await page.getByLabel('Note for the log (optional)').fill('Thopter fund');
  await page.getByRole('button', { name: 'Deposit from my bank' }).click();
  await expect(
    page.getByRole('heading', { name: 'Move 600 Solaris from your bank into the guild bank?' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Done.')).toBeVisible();
  await expect(guildSolaris(page)).toContainText('600');
  const log = page.locator('section[aria-labelledby="guild-bank-log"]');
  await expect(log).toContainText('Bank Member deposited 600 Solaris');
  await expect(log).toContainText('Thopter fund');

  await page.getByLabel('Amount (Solaris)').fill('250');
  await page.getByRole('button', { name: 'Ask the officers' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Request sent to the guild officers.')).toBeVisible();
  const requests = page.locator('section[aria-labelledby="guild-bank-requests"]');
  await expect(requests).toContainText('Waiting for an officer');
  const direct = await page.evaluate(
    async () =>
      (
        await fetch('/api/v2/guilds/2/bank', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'withdraw', asset: 'solaris', amount: '10', idempotencyKey: 'member-try-1' }),
        })
      ).status,
  );
  expect(direct).toBe(403);

  await member(context, 'Bank Officer', 50);
  await page.goto('/guild?tab=bank');
  await expect(requests).toContainText('Bank Member');
  await requests.getByRole('button', { name: 'Approve' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Done.')).toBeVisible();
  await expect(guildSolaris(page)).toContainText('350');
  await expect(log).toContainText('Bank Officer paid Bank Member 250 Solaris');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  const body = JSON.stringify(await (await page.request.get('/api/v2/guilds/2/bank')).json());
  expect(body).not.toMatch(/discord|requester"|"actor"|"member"|memberId/);

  // #103: the log downloads as a CSV for the chosen days and matches what the page lists.
  const download = page.waitForEvent('download');
  await page
    .locator('section[aria-labelledby="guild-bank-history-download"]')
    .getByRole('button', { name: 'Download CSV' })
    .click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^arrakis-guild-bank-\d{4}-\d{2}-\d{2}-to-\d{4}-\d{2}-\d{2}\.csv$/);
  const csv = Buffer.concat(await (await file.createReadStream()).toArray()).toString('utf8');
  expect(csv).toContain('Bank Officer,');
  expect(csv).toContain('Thopter fund');
  expect(csv.trim().split('\r\n')).toHaveLength(3);
  expect(csv).not.toMatch(/discord|memberId/i);
});

test('the leader sets a daily limit; an officer past it waits for another officer, and the log names the approver (#104)', async ({
  page,
  context,
}) => {
  const limits = page.locator('section[aria-labelledby="guild-bank-limits"]');
  const requests = page.locator('section[aria-labelledby="guild-bank-requests"]');
  const log = page.locator('section[aria-labelledby="guild-bank-log"]');

  await member(context, 'Bank Leader', 100);
  await page.goto('/guild?tab=bank');
  await expect(limits.getByRole('heading', { name: 'Daily withdrawal limits' })).toBeVisible();
  await limits.getByLabel('Solaris per member per day').fill('100');
  await limits.getByRole('button', { name: 'Save limits' }).click();
  await expect(page.getByText('Withdrawal limits saved.')).toBeVisible();

  await member(context, 'Limited Officer', 50);
  await fillOwnBank(page, '1000');
  await page.goto('/guild?tab=bank');
  // The fixture bank is shared between tests, so balances are checked relative to this one.
  const solarisNow = async () => Number((await guildSolaris(page).textContent())?.replace(/[^0-9]/g, ''));
  await expect(guildSolaris(page)).toBeVisible();
  const start = (await solarisNow()) + 500;
  await page.getByLabel('Amount (Solaris)').fill('500');
  await page.getByRole('button', { name: 'Deposit from my bank' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Done.')).toBeVisible();
  // Officers see the limit and what they have used, but cannot change it.
  await expect(limits).toContainText('Used today: 0 / 100 Solaris');
  await expect(limits.getByRole('button', { name: 'Save limits' })).toHaveCount(0);

  await page.getByLabel('Amount (Solaris)').fill('60');
  await page.getByRole('button', { name: 'Withdraw to my bank' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Done.')).toBeVisible();
  await expect(limits).toContainText('Used today: 60 / 100 Solaris');

  await page.getByLabel('Amount (Solaris)').fill('50');
  await page.getByRole('button', { name: 'Withdraw to my bank' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(
    page.getByText('That is over your daily withdrawal limit, so it now waits for another manager to approve it.'),
  ).toBeVisible();
  await expect(requests).toContainText('Over daily limit');
  await expect(requests).toContainText('Another manager must decide this one.');
  await expect(requests.getByRole('button', { name: 'Approve' })).toHaveCount(0);
  await expect.poll(solarisNow).toBe(start - 60);

  await member(context, 'Second Officer', 50);
  await page.goto('/guild?tab=bank');
  await requests.getByRole('button', { name: 'Approve' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Done.')).toBeVisible();
  await expect.poll(solarisNow).toBe(start - 110);
  await expect(log).toContainText('Second Officer paid Limited Officer 50 Solaris');
  await expect(log).toContainText('Over daily limit, approved by Second Officer');

  // Leave the shared fixture guild without limits for other tests.
  await member(context, 'Bank Leader', 100);
  await page.goto('/guild?tab=bank');
  await limits.getByLabel('Solaris per member per day').fill('');
  await limits.getByRole('button', { name: 'Save limits' }).click();
  await expect(page.getByText('Withdrawal limits saved.')).toBeVisible();
});

test('a member sets up a recurring payment into the guild bank and manages it on the bank page (#167)', async ({
  page,
  context,
}) => {
  await member(context, 'Dues Member', 1);
  await page.goto('/guild');
  await page
    .getByRole('navigation', { name: 'Guild sections' })
    .getByRole('link', { name: 'Bank', exact: true })
    .click();
  const form = page.locator('section[aria-labelledby="guild-recurring"]');
  await expect(form.getByRole('heading', { name: 'Pay into the guild bank regularly' })).toBeVisible();
  await form.getByLabel('Solaris each time').fill('100');
  await form.getByLabel('How often').selectOption('week');
  await form.getByRole('button', { name: 'Set up recurring transfer' }).click();
  await expect(form.getByRole('status')).toContainText('Set up. The first payment is made within a minute');

  await page.goto('/bank');
  const recurring = page.locator('section[aria-labelledby="bank-recurring"]');
  await expect(recurring).toContainText('You pay');
  await expect(recurring).toContainText('every week');
  await expect(recurring).toContainText('(guild bank)');
  await recurring.getByRole('button', { name: 'Cancel', exact: true }).click();
  await recurring.getByRole('button', { name: 'Yes, cancel it' }).click();
  await expect(recurring).toContainText('No recurring transfers.');
});

test('an officer sets a savings goal that every member sees with its progress, then removes it (#129)', async ({
  page,
  context,
}) => {
  const goal = page.locator('section[aria-labelledby="guild-bank-goal"]');
  // Deadline days are counted in New York time.
  const inAMonth = new Date(Date.parse(`${easternDay(Date.now())}T00:00:00Z`) + 30 * 86_400_000)
    .toISOString()
    .slice(0, 10);

  // Members see no card until a manager sets a goal.
  await member(context, 'Goal Member', 1);
  await page.goto('/guild?tab=bank');
  await expect(guildSolaris(page)).toBeVisible();
  await expect(goal).toHaveCount(0);

  await member(context, 'Goal Officer', 50);
  await page.goto('/guild?tab=bank');
  await expect(goal.getByRole('heading', { name: 'Savings goal' })).toBeVisible();
  await goal.getByLabel('Goal name').fill('New base');
  await goal.getByLabel('Target Solaris').fill('1000000000');
  await goal.getByLabel('Deadline (optional)').fill(inAMonth);
  await goal.getByRole('button', { name: 'Save goal' }).click();
  await expect(page.getByText('Savings goal saved.')).toBeVisible();
  await expect(goal).toContainText('New base');
  await expect(goal).toContainText('30 days left');

  await member(context, 'Goal Member', 1);
  await page.goto('/guild?tab=bank');
  await expect(goal).toContainText('New base');
  await expect(goal).toContainText('1,000,000,000 Solaris');
  const bar = goal.getByRole('progressbar', { name: 'Savings goal progress' });
  await expect(bar).toHaveAttribute('aria-valuemax', '100');
  // The fixture guild's balance is shared between tests; any balance under the target is below 100%.
  expect(Number(await bar.getAttribute('aria-valuenow'))).toBeLessThan(100);
  await expect(goal.getByRole('button', { name: 'Change goal' })).toHaveCount(0);
  await expect(goal.getByRole('button', { name: 'Save goal' })).toHaveCount(0);

  // Leave the shared fixture guild without a goal for other tests.
  await member(context, 'Goal Officer', 50);
  await page.goto('/guild?tab=bank');
  await goal.getByRole('button', { name: 'Remove goal' }).click();
  await expect(page.getByText('Savings goal removed.')).toBeVisible();
  await expect(goal.getByLabel('Goal name')).toHaveValue('');
});
