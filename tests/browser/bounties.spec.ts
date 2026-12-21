import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('/pvp has a bounty board tab backed by the player bank', async ({ page }) => {
  const me = await fakeConsole.newMember('Bounty Hunter');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/pvp?tab=bounties');
  await expect(page.getByRole('link', { name: 'Bounties' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('region', { name: 'How it works' })).toContainText('player bank');
  await expect(page.getByRole('region', { name: 'Post a bounty' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Open bounties' })).toContainText('No bounties are up right now.');
});

/* #127: the poster's history lists collected, expired and taken-down bounties with their refunds, and open bounties
   say when they end. The board answer is stubbed so every state can be shown without running the worker. */
test('posters see when bounties end and one history of collected, expired and cancelled bounties', async ({ page }) => {
  const me = await fakeConsole.newMember('Bounty Poster');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  const day = 86_400_000;
  const now = Date.now();
  const bounty = (id: string, state: string, extra: Record<string, unknown> = {}) => ({
    id,
    targetName: `Target ${id}`,
    amount: '5000',
    state,
    createdAt: now - 9 * day,
    expiresAt: now - 2 * day,
    kill: null,
    claimedAt: null,
    mine: true,
    posterName: 'Bounty Poster',
    collectable: false,
    endedAt: null,
    endReason: null,
    ...extra,
  });
  await page.route('**/api/v2/bounties?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        bankOpen: true,
        linked: true,
        staff: false,
        board: [bounty('open1', 'open', { expiresAt: now + 3 * day, createdAt: now - day })],
        recent: [],
        mine: [
          bounty('open1', 'open', { expiresAt: now + 3 * day, createdAt: now - day }),
          bounty('paid', 'claimed', {
            kill: { at: now - 5 * day, killerName: 'Feyd' },
            claimedAt: now - 5 * day,
            endedAt: now - 5 * day,
          }),
          bounty('late', 'expired', { endedAt: now - 2 * day, endReason: 'expired' }),
          bounty('down', 'cancelled', { endedAt: now - 3 * day, endReason: 'poster' }),
          bounty('wait', 'expired', { endReason: 'expired' }),
        ],
        limits: { min: 1000, maxActive: 5, days: 7, claimHours: 24, cooldownHours: 24 },
      },
    }),
  );
  await page.goto('/pvp?tab=bounties');
  await expect(page.getByRole('region', { name: 'Open bounties' })).toContainText(/Ends in .+\(/);
  await expect(page.getByRole('region', { name: 'Your bounties' })).toContainText('Target open1');
  await expect(page.getByRole('region', { name: 'Your bounties' })).not.toContainText('Target paid');

  const history = page.getByRole('region', { name: 'Bounty history' });
  await expect(history.getByRole('listitem')).toHaveCount(4);
  // The refund still on its way ended last, then the most recently finished.
  await expect(history.getByRole('listitem').first()).toContainText('Refund on its way to your bank');
  await expect(history).toContainText('Collected by Feyd');
  await expect(history).toContainText('Taken down by you');
  await expect(history).toContainText('Refunded to your bank');

  await history.getByRole('button', { name: /^Collected/ }).click();
  await expect(history.getByRole('button', { name: /^Collected/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(history.getByRole('listitem')).toHaveCount(1);
  await history.getByRole('button', { name: /^Ran out/ }).click();
  await expect(history.getByRole('listitem')).toHaveCount(2);
  await history.getByRole('button', { name: /^Taken down/ }).click();
  await expect(history.getByRole('listitem')).toHaveCount(1);
  await expect(history).toContainText('Target down');
});
