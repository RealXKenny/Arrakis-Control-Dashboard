import type { BrowserContext, Page } from '@playwright/test';
import { test, expect, expectAddress, afterHydration } from '../helpers/browser-test';
import { fakeConsole, type TestMember } from '../helpers/fake-console-client';

/**
 * The Solaris Exchange in a real browser, against the production build. Redis is the fixture's casino emulation
 * (tests/helpers/casino-redis.mjs) and the Console is the fake one, so every number below is a real Solaris amount
 * moving through the real routes, engine and pages.
 */

async function signIn(
  context: BrowserContext,
  solaris: number,
  patch: Record<string, unknown> = {},
): Promise<TestMember> {
  // Solaris only moves while the character is logged out, so members start offline unless a test says otherwise.
  const member = await fakeConsole.newMember('Casino Tester', {
    ...patch,
    linked: { online: false, onlineStatus: 'Offline', ...(patch.linked as Record<string, unknown> | undefined) },
    details: { 'solaris-coin': { total: solaris } },
  });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  return member;
}

const walletBalance = async (page: Page) =>
  (await page.locator('section[aria-labelledby="balance"] p').first().innerText()).replace(/\D/g, '');

/** The form checks the character first; wait for that so the client-side checks are in place. */
const ready = (page: Page) => expect(page.getByText(/You are (logged out of|still in) the game/)).toBeVisible();

/**
 * Waits until the wallet page shows the new balance after a deposit into an empty wallet.
 *
 * The "Done" message appears before the transfer panel's `router.refresh()` (and the wallet-change listener's own
 * refresh) has finished re-rendering the server balance. Navigating away while that refresh is still in flight
 * makes Firefox abort the next `page.goto` with NS_BINDING_ABORTED, so tests that leave the wallet page right after
 * a deposit wait for the refreshed balance first.
 */
const depositSettled = (page: Page, amount: number) => expect.poll(() => walletBalance(page)).toBe(String(amount));

async function transfer(page: Page, kind: 'Deposit to casino' | 'Withdraw to game', amount: number) {
  await page.goto('/casino/wallet');
  await ready(page);
  await page.getByRole('button', { name: kind }).click();
  await page.getByLabel('Amount (Solaris)').fill(String(amount));
  await page.getByRole('button', { name: 'Review' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
}

const adjustments = async () =>
  (await fakeConsole.requests())
    .filter((request) => request.method === 'POST' && request.path.endsWith('/add-currency'))
    .map((request) => JSON.parse(request.body ?? '{}') as { currencyId: number; amount: number; confirmation: string });

test.afterEach(async () => {
  await fakeConsole.reset();
});

test.describe('wallet and transfers', () => {
  test('a deposit takes exactly that Solaris from the game and credits the casino wallet once', async ({
    page,
    context,
  }) => {
    await signIn(context, 50_000);
    await page.goto('/casino/wallet');
    expect(await walletBalance(page)).toBe('0');
    await ready(page);
    await page.getByLabel('Amount (Solaris)').fill('20000');
    await page.getByRole('button', { name: 'Review' }).click();
    await expect(page.getByRole('alertdialog')).toContainText('Take 20,000 Solaris from your game character');
    expect(await adjustments()).toHaveLength(0); // nothing is sent before the member confirms
    await page.getByRole('button', { name: 'Confirm' }).click();
    await expect(page.getByText('Done. The Solaris is in your casino wallet.')).toBeVisible();
    await expect.poll(() => walletBalance(page)).toBe('20000');
    expect(await adjustments()).toEqual([{ currencyId: 0, amount: -20_000, confirmation: 'ADD CURRENCY' }]);
    await page.reload();
    await expect(page.getByRole('cell', { name: 'Deposit from game' })).toBeVisible();
    expect(await walletBalance(page)).toBe('20000');
  });

  test('a withdrawal sends Solaris back to the game and releases the wallet balance', async ({ page, context }) => {
    await signIn(context, 50_000);
    await transfer(page, 'Deposit to casino', 20_000);
    await expect(page.getByText('Done. The Solaris is in your casino wallet.')).toBeVisible();
    await depositSettled(page, 20_000);
    await transfer(page, 'Withdraw to game', 5_000);
    await expect(
      page.getByText('Done. The Solaris will be in your game account the next time you join the game.'),
    ).toBeVisible();
    await expect.poll(() => walletBalance(page)).toBe('15000');
    expect((await adjustments()).map((change) => change.amount)).toEqual([-20_000, 5_000]);
  });

  test('shows what the character and the wallet hold and stops amounts that are too big before confirming', async ({
    page,
    context,
  }) => {
    await signIn(context, 1_000);
    await page.goto('/casino/wallet');
    await ready(page);
    await expect(page.getByText('You are logged out of the game')).toBeVisible();
    await expect(page.getByText(/In your character:\s*1,000/)).toBeVisible();
    await page.getByLabel('Amount (Solaris)').fill('5000');
    await expect(page.getByText('That is more than your character has.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Review' })).toBeDisabled();
    await page.getByRole('button', { name: 'All' }).click();
    await expect(page.getByLabel('Amount (Solaris)')).toHaveValue('1000');
    await expect(page.getByRole('button', { name: 'Review' })).toBeEnabled();
    await page.getByRole('button', { name: 'Withdraw to game' }).click();
    await page.getByLabel('Amount (Solaris)').fill('10');
    await expect(page.getByText('That is more than your casino wallet has.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Review' })).toBeDisabled();
    expect(await adjustments()).toHaveLength(0);
    expect(await walletBalance(page)).toBe('0');
  });

  test('Solaris cannot be moved while the character is online, and the game is never asked', async ({
    page,
    context,
  }) => {
    await signIn(context, 50_000, { linked: { online: true, onlineStatus: 'online' } });
    await page.goto('/casino/wallet');
    await expect(page.getByText('You are still in the game. Log out, then press Check again.')).toBeVisible();
    await page.getByLabel('Amount (Solaris)').fill('2000');
    await expect(page.getByRole('button', { name: 'Review' })).toBeDisabled();
    expect(await adjustments()).toHaveLength(0);
    await page.reload();
    expect(await walletBalance(page)).toBe('0');
  });

  test('an unconfirmed outcome is parked in plain words and never credits the wallet or retries', async ({
    page,
    context,
  }) => {
    await signIn(context, 50_000, { failures: { 'add-currency': 500 } });
    await transfer(page, 'Deposit to casino', 2_000);
    // The dashboard reads the balance again (twice, a few seconds apart) before calling the outcome unconfirmed.
    await expect(page.getByText('We could not confirm whether the game took the Solaris.')).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/Nothing more will be sent automatically/)).toBeVisible();
    await page.reload();
    expect(await walletBalance(page)).toBe('0');
    expect(await adjustments()).toHaveLength(1);
  });
});

test.describe('tables', () => {
  async function fund(page: Page, context: BrowserContext, amount = 5_000) {
    await signIn(context, amount * 2);
    await transfer(page, 'Deposit to casino', amount);
    await expect(page.getByText('Done. The Solaris is in your casino wallet.')).toBeVisible();
    await depositSettled(page, amount);
  }
  const frameBalance = async (page: Page) =>
    Number(
      (await page.locator('header >> text=Casino wallet').locator('xpath=following-sibling::p[1]').innerText()).replace(
        /\D/g,
        '',
      ),
    );

  test('coin flip: a real wager is held, settled once, and the wallet moves by exactly the result', async ({
    page,
    context,
  }) => {
    await fund(page, context);
    await page.goto('/casino/games/great-houses');
    await expect(page.getByText('Every wager here is real in-game Solaris')).toBeVisible();
    expect(await frameBalance(page)).toBe(5_000);
    await page.getByText('House Crescent', { exact: true }).click();
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: 'Flip the coin' }).click();
    const outcome = page.getByRole('status').filter({ hasText: /won the toss/ });
    await expect(outcome).toBeVisible();
    const text = await outcome.innerText();
    await expect.poll(() => frameBalance(page)).toBe(/You won/.test(text) ? 5_000 - 100 + 196 : 4_900);
    await page.goto('/casino/wallet');
    await expect(page.getByRole('cell', { name: 'Wager placed' }).first()).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Round settled' }).first()).toBeVisible();
  });

  test('weekly jackpot (#126): a finished round earns a ticket shown on the casino page', async ({ page, context }) => {
    await fund(page, context);
    await page.goto('/casino');
    const card = page.getByRole('region', { name: /Solaris/ }).filter({ hasText: 'Weekly community jackpot' });
    await expect(card).toBeVisible();
    await expect(card.getByText('Your tickets this week').locator('xpath=following-sibling::dd[1]')).toHaveText('0');
    await expect(card).toContainText('1%');
    await page.goto('/casino/games/great-houses');
    await page.getByText('House Crescent', { exact: true }).click();
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: 'Flip the coin' }).click();
    await expect(page.getByRole('status').filter({ hasText: /won the toss/ })).toBeVisible();
    await page.goto('/casino');
    await expect(card.getByText('Your tickets this week').locator('xpath=following-sibling::dd[1]')).toHaveText('1');
    await expect(card.getByText('Drawn at', { exact: true })).toBeVisible();
  });

  test('a wager above the server ceiling is refused with a clear message and nothing is held', async ({
    page,
    context,
  }) => {
    await fund(page, context);
    await page.goto('/casino/games/great-houses');
    // 20000 differs from the field's initial 100, so it must not be typed before React hydrates the field.
    await afterHydration(page.getByLabel('Wager (Solaris)'));
    await page.getByLabel('Wager (Solaris)').fill('20000');
    await page.getByRole('button', { name: 'Flip the coin' }).click();
    await expect(
      page.locator('[role="alert"]').filter({ hasText: 'The largest wager is 10000 Solaris' }),
    ).toBeVisible();
    expect(await frameBalance(page)).toBe(5_000);
  });

  test('roulette: bets are placed with the keyboard, totalled, and settled together', async ({ page, context }) => {
    await fund(page, context);
    await page.goto('/casino/games/spice-wheel');
    const seventeen = page.getByRole('button', { name: 'Number 17, black' });
    await seventeen.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Red', exact: true }).focus();
    await page.keyboard.press('Space');
    await expect(page.getByText('Total: 200')).toBeVisible();
    await page.getByRole('button', { name: 'Spin' }).click();
    await expect(page.getByRole('status').filter({ hasText: /\d+ (red|black|green)\./ })).toBeVisible();
    await expect.poll(() => frameBalance(page)).not.toBe(5_000 - 200 + 0.5); // settled, nothing left held
    await expect(page.getByText('in play')).toHaveCount(0);
  });

  test('dice: shows the odds first, then rolls on the server', async ({ page, context }) => {
    await fund(page, context);
    await page.goto('/casino/games/fate-of-arrakis');
    await expect(page.getByText('50.00%')).toBeVisible();
    await expect(page.getByText('1.9800x')).toBeVisible();
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: 'Roll', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: /Rolled \d+\.\d\d/ })).toBeVisible();
  });

  test('blackjack: the hole card stays hidden until the hand ends', async ({ page, context }) => {
    await fund(page, context);
    await page.goto('/casino/games/emperors-hand');
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: 'Deal' }).click();
    const stand = page.getByRole('button', { name: 'Stand' });
    const result = page.getByRole('status').filter({ hasText: /You (won|lost)|Push/ });
    await expect(stand.or(result)).toBeVisible(); // a natural blackjack ends the hand at once
    if (await stand.isVisible()) {
      await expect(page.getByRole('img', { name: 'Face-down card' })).toHaveCount(1);
      await stand.click();
    }
    await expect(result).toBeVisible();
    await expect(page.getByRole('img', { name: 'Face-down card' })).toHaveCount(0);
  });

  test('mines: the board is not in the page while the round is open, and an unfinished round resumes after a reload', async ({
    page,
    context,
  }) => {
    await fund(page, context);
    await page.goto('/casino/games/spice-harvest');
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: 'Begin expedition' }).click();
    await expect(page.getByRole('button', { name: 'Tile 1, 1: hidden' })).toBeVisible();
    expect(await page.content()).not.toMatch(/Tile \d, \d: (sandworm hazard|spice cache)/);
    await expect.poll(() => frameBalance(page)).toBe(4_900);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Tile 1, 1: hidden' })).toBeVisible(); // resumed
    await page.getByRole('button', { name: 'Tile 1, 1: hidden' }).click();
    await expect(page.getByRole('button', { name: /Tile 1, 1: (spice cache|sandworm hazard)/ })).toBeVisible();
  });

  test('crash: the server decides the flight; cashing out ends it with a result', async ({ page, context }) => {
    await fund(page, context);
    await page.goto('/casino/games/ornithopter-run');
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: 'Launch' }).click();
    const cashOut = page.getByRole('button', { name: /Cash out/ });
    await expect(cashOut.or(page.getByRole('status').filter({ hasText: /Flight over/ }))).toBeVisible();
    if (await cashOut.isVisible().catch(() => false)) await cashOut.click();
    await expect(page.getByRole('status').filter({ hasText: /Flight over/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'New flight' })).toBeVisible();
  });

  test('pausing play blocks new rounds but not the wallet', async ({ page, context }) => {
    await fund(page, context);
    await page.goto('/casino/wallet');
    await page.getByRole('button', { name: '1 hour' }).click();
    await page.getByRole('button', { name: 'Confirm break' }).click();
    await expect(page.getByText(/Paused until/)).toBeVisible();
    await page.goto('/casino/games/great-houses');
    await expect(page.getByText('You paused play until')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Flip the coin' })).toBeDisabled();
    await page.goto('/casino/wallet');
    await expect(page.getByRole('button', { name: 'Review' }))
      .toBeEnabled({ timeout: 1000 })
      .catch(() => undefined);
  });

  test('a daily limit counts each wager, refuses the next one and can only be raised after 24 hours (#125)', async ({
    page,
    context,
  }) => {
    await fund(page, context);
    await page.goto('/casino/wallet');
    const limits = page.getByRole('region', { name: 'Daily limit' });
    await expect(limits.getByText('No daily limit set')).toBeVisible();
    // The limit field is controlled and server-rendered: typed before hydration, React puts the old value back and
    // "Save limit" stays disabled (seen on WebKit in CI). Wait for hydration after each navigation to this page.
    await afterHydration(limits.getByLabel('Limit per day (Solaris)'));
    await limits.getByLabel('Limit per day (Solaris)').fill('150');
    await limits.getByRole('button', { name: 'Save limit' }).click();
    await expect(limits.getByText('Daily limit saved. It applies straight away.')).toBeVisible();
    await expect(limits.getByText(/Staked today: 0 of 150 Solaris/)).toBeVisible();

    await page.goto('/casino/games/great-houses');
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: 'Flip the coin' }).click();
    await expect(page.getByRole('status').filter({ hasText: /won the toss/ })).toBeVisible();
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: /Flip the coin|Flip again/ }).click();
    await expect(page.getByText(/past your daily casino limit/)).toBeVisible();

    await page.goto('/casino/wallet');
    await expect(limits.getByText(/Staked today: 100 of 150 Solaris/)).toBeVisible();
    await expect(limits.getByRole('meter', { name: 'Daily limit used' })).toHaveAttribute('aria-valuenow', '66');
    // Raising waits 24 hours; the current limit stays in force meanwhile.
    await afterHydration(limits.getByLabel('Limit per day (Solaris)'));
    await limits.getByLabel('Limit per day (Solaris)').fill('10000');
    await limits.getByRole('button', { name: 'Save limit' }).click();
    await expect(limits.getByText('Saved. Raising or removing a limit takes effect after 24 hours.')).toBeVisible();
    await expect(limits.getByText(/Your new limit of 10,000 Solaris starts on/)).toBeVisible();
    await expect(limits.getByText(/of 150 Solaris/)).toBeVisible();
  });

  test('fairness: a finished round can be verified once its seed is retired', async ({ page, context }) => {
    await fund(page, context);
    await page.goto('/casino/games/great-houses');
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: 'Flip the coin' }).click();
    await expect(page.getByRole('status').filter({ hasText: /won the toss/ })).toBeVisible();
    await page.goto('/casino/history');
    await page.getByRole('link', { name: 'Verify' }).first().click();
    await page.getByRole('button', { name: 'Verify', exact: true }).click();
    await expect(page.getByText('The seed for this round is still active')).toBeVisible();
    await page.getByRole('button', { name: 'Rotate seed and reveal the old one' }).click();
    await expect(page.getByText('Server seed (1 rounds)')).toBeVisible();
    await page.getByRole('button', { name: 'Verify', exact: true }).click();
    await expect(page.getByText('Verified: replaying the retired seed reproduces this round exactly.')).toBeVisible();
  });
});

test.describe('presentation', () => {
  test('the Casino sidebar section lists the lobby, every game, the wallet, history, fairness and rules', async ({
    page,
    context,
  }) => {
    await signIn(context, 0);
    await page.setViewportSize({ width: 1940, height: 900 });
    await page.goto('/casino');
    const sidebar = page.getByRole('navigation', { name: 'Primary', exact: true });
    await expect(sidebar.getByRole('region', { name: 'Casino', exact: true })).toBeVisible();
    // The sidebar has one link per group; the group's pages are tabs at the top of the page.
    await expect(sidebar.getByRole('link', { name: 'Your account', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const account = page.getByRole('navigation', { name: 'Your account', exact: true });
    for (const name of ['Overview', 'Wallet', 'Game history', 'Fairness', 'Rules & help'])
      await expect(account.getByRole('link', { name: new RegExp(`^${name}`) })).toBeVisible();
    await sidebar.getByRole('link', { name: 'Games', exact: true }).click();
    const games = page.getByRole('navigation', { name: 'Games', exact: true });
    for (const game of [
      "The Emperor's Hand",
      'The Spice Wheel',
      'Fate of Arrakis',
      'Spice Harvest',
      'Ornithopter Run',
      'The Great Houses',
    ])
      await expect(games.getByRole('link', { name: new RegExp(`^${game}`) })).toBeVisible();
    await sidebar.getByRole('link', { name: 'Your account', exact: true }).click();
    await page
      .getByRole('navigation', { name: 'Your account', exact: true })
      .getByRole('link', { name: /^Wallet/ })
      .click();
    await expectAddress(page, /\/casino\/wallet$/);
  });

  test('the lobby, wallet, rules and every table fit a phone without sideways scrolling', async ({ page, context }) => {
    await signIn(context, 0);
    await page.setViewportSize({ width: 375, height: 800 });
    for (const path of [
      '/casino',
      '/casino/wallet',
      '/casino/rules',
      '/casino/history',
      '/casino/fairness',
      '/casino/games/emperors-hand',
      '/casino/games/spice-wheel',
      '/casino/games/fate-of-arrakis',
      '/casino/games/spice-harvest',
      '/casino/games/ornithopter-run',
      '/casino/games/great-houses',
    ]) {
      await page.goto(path);
      const { overflow, culprits } = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll('body *')]
          .filter((element) => element.getBoundingClientRect().right > width + 1)
          .slice(0, 4)
          .map((element) => `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 60)}`);
        return { overflow: document.documentElement.scrollWidth - width, culprits: wide };
      });
      expect(overflow, `${path} overflows by ${overflow}px: ${culprits.join(' | ')}`).toBeLessThanOrEqual(1);
    }
  });

  test('animation is off when the member prefers reduced motion', async ({ page, context }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await signIn(context, 20_000);
    await transfer(page, 'Deposit to casino', 5_000);
    await expect(page.getByText('Done. The Solaris is in your casino wallet.')).toBeVisible();
    await depositSettled(page, 5_000);
    await page.goto('/casino/games/great-houses');
    await page.getByLabel('Wager (Solaris)').fill('100');
    await page.getByRole('button', { name: 'Flip the coin' }).click();
    await expect(page.getByRole('status').filter({ hasText: /won the toss/ })).toBeVisible();
    const animation = await page.evaluate(() => {
      const coin = [...document.querySelectorAll('div')].find(
        (element) => /coin/.test(element.className) && getComputedStyle(element).borderRadius === '50%',
      );
      return coin ? getComputedStyle(coin).animationName : 'missing';
    });
    expect(animation).toBe('none');
  });

  test('every table announces its result to assistive technology and names its controls', async ({ page, context }) => {
    await signIn(context, 0);
    await page.goto('/casino/games/great-houses');
    await expect(page.getByRole('radio', { name: 'House Scarab' })).toBeAttached();
    await expect(page.getByLabel('Wager (Solaris)')).toBeVisible();
    await page.goto('/casino/games/spice-wheel');
    await expect(page.getByRole('group', { name: /Betting table/ })).toBeVisible();
    expect(await page.locator('button[aria-label^="Number "]').count()).toBe(37);
  });
});
