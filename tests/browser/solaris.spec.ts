import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('Solaris leaderboard ranks characters from the player routes and shows the member their own rank', async ({
  page,
}) => {
  const rich = await fakeConsole.newMember('Solaris Baron', { details: { 'solaris-coin': { total: '9000000' } } });
  const me = await fakeConsole.newMember('Water Seller', { details: { 'solaris-coin': { total: '250000' } } });
  const poor = await fakeConsole.newMember('Sand Walker', { details: { 'solaris-coin': { total: '1200' } } });
  const pawn = (member: { discordId: string }) => `1${member.discordId.slice(-7)}`;
  await fakeConsole.setShared({
    players: {
      rows: [rich, me, poor].map((member) => ({
        actor_id: Number(pawn(member)),
        character_name: member.characterName,
      })),
      totalCount: 3,
    },
  });
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/solaris');
  await expect(page.getByRole('heading', { level: 1, name: 'Solaris leaderboard' })).toBeVisible();
  const table = page.getByRole('table', { name: 'Characters ranked by Solaris held' });
  await expect(table.locator('tbody tr')).toHaveCount(3);
  await expect(table.locator('tbody tr').first()).toContainText('Solaris Baron');
  await expect(table.locator('tbody tr').first()).toContainText('18,000,000');
  await expect(page.getByText('3 of 3 characters ranked')).toBeVisible();
  const standing = page.getByRole('region', { name: 'Your standing' });
  await expect(standing).toContainText('#2');
  await expect(standing).toContainText('500,000');
  await expect(table.locator('tr[aria-current="true"]')).toContainText('Water Seller');

  await page.getByLabel('Search').fill('sand');
  await expect(table.locator('tbody tr')).toHaveCount(1);
  await page.getByLabel('Search').fill('nobody');
  await expect(page.getByText('No characters match this search')).toBeVisible();

  await page.getByRole('link', { name: 'This week' }).click();
  await expect(page.getByRole('region', { name: 'How the weekly board works' })).toBeVisible();
  await expect(page.getByText('Week ends in')).toBeVisible();

  const requests = await fakeConsole.requests();
  expect(requests.some((entry) => entry.path.startsWith('/api/players?') && entry.path.includes('status=all'))).toBe(
    true,
  );
  expect(requests.every((entry) => entry.authorized)).toBe(true);
});

test('an out-of-date Solaris board flashes a yellow warning and updates on its own when new numbers land', async ({
  page,
}) => {
  const me = await fakeConsole.newMember('Patient Trader');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.clock.install();
  const entry = (balance: string) => ({
    rank: 1,
    name: 'Spice Hoarder',
    bank: balance,
    coins: '0',
    stored: '0',
    balance,
  });
  const board = (balance: string, fetchedAt: number, state: 'fresh' | 'stale') => ({
    ok: true,
    board: { entries: [entry(balance)], players: 1, unreadable: 0, truncated: false },
    freshness: { fetchedAt, state, refreshFailed: false },
    refreshSeconds: 600,
  });
  let reply = (now: number) => board('1000', now - 768 * 60_000, 'stale');
  await page.route('**/api/v2/solaris?view=board', async (route) => {
    const now = await page.evaluate(() => Date.now());
    await route.fulfill({ json: reply(now) });
  });

  await page.goto('/solaris');
  // A server-rendered reading (if one is cached) waits for the normal interval before the first check.
  await page.clock.fastForward(601_000);
  const pill = page.locator('.status-badge').filter({ hasText: 'Refresh delayed' });
  await expect(pill).toBeVisible();
  await expect(pill).toHaveAttribute('data-tone', 'warning');
  await expect(pill).toHaveAttribute('data-flash', 'true');
  await expect(
    page.getByText(/^Updated \d+ hours \d+ minutes ago\. The refresh is taking longer than usual/),
  ).toBeVisible();
  expect(await pill.evaluate((node) => getComputedStyle(node).animationName)).toBe('status-badge-flash');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await pill.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // New numbers land: the page picks them up within a minute, without a reload.
  reply = (now) => board('2500', now - 5_000, 'fresh');
  await page.clock.fastForward(61_000);
  const current = page.locator('.status-badge').filter({ hasText: 'Current' });
  await expect(current).toBeVisible();
  await expect(current).not.toHaveAttribute('data-flash', 'true');
  await expect(page.getByRole('table', { name: 'Characters ranked by Solaris held' })).toContainText('2,500');
});
