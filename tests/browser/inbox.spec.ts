import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { test, expect, expectAddress, afterHydration } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import { APP_ORIGIN } from '../helpers/browser-origin';
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
test.use({ hasTouch: true });
test.afterEach(async () => {
  await fakeConsole.reset();
});

test('solo members can inspect real reported asset alerts and filter at mobile widths', async ({
  page,
  context,
}, info) => {
  const member = await fakeConsole.newMember('Solo inbox', {
    guild: null,
    details: {
      vehicles: {
        rows: [
          {
            id: 'personal-vehicle',
            name: 'Solo scout',
            owner_name: 'Solo inbox',
            relationship: 'owner',
            condition_percent: 0,
            fuel_percent: 5,
          },
        ],
      },
    },
  });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/inbox');
  const inbox = page.getByRole('region', { name: 'Actionable inbox' });
  await expect(inbox.getByRole('article', { name: 'Solo scout: check condition' })).toBeVisible();
  await expect(inbox.getByText(/Personal market-price alerts/)).toBeVisible();
  await inbox.getByLabel('Urgent only').check();
  await expect(inbox.getByRole('article')).toHaveCount(1);
  await inbox.getByLabel('Alert category').selectOption('market');
  await expect(inbox.getByRole('article')).toHaveCount(0);
  await expect(inbox.getByText(/No actionable alerts match/)).toBeVisible();
  await inbox.getByLabel('Alert category').selectOption('all');
  await inbox.getByLabel('Urgent only').uncheck();
  await page.evaluate(axeSource);
  for (const width of [320, 393, 412, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  const violations = await page.evaluate(async () => {
    const axe = (
      window as unknown as { axe: { run(node: Document, options: object): Promise<{ violations: unknown[] }> } }
    ).axe;
    return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations;
  });
  expect(violations).toEqual([]);
  await page.screenshot({ path: info.outputPath('inbox-desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 393, height: 852 });
  await page.screenshot({ path: info.outputPath('inbox-mobile.png'), fullPage: true });
  await inbox.getByRole('article', { name: 'Solo scout: check condition' }).getByRole('link').click();
  await expectAddress(page, /\/vehicles#vehicle-personal-vehicle/);
  const requests = await fakeConsole.requests();
  expect(
    requests
      // The existing adapter resolves a character through POST /players/me; it does not mutate the game.
      .filter(
        (r) => r.path.startsWith('/api/') && r.path !== '/api/integrations/discord/players/me' && r.method !== 'GET',
      )
      .map(({ method, path }) => ({ method, path })),
  ).toEqual([]);
});

test('verified guild operations appear with working briefings but never leak to another member', async ({
  page,
  context,
}) => {
  const member = await fakeConsole.newMember('Inbox leader', { guild: { id: '2', role: 100 } });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  const save = await page.request.post('/api/v2/guilds/2/operations', {
    headers: { Origin: APP_ORIGIN },
    data: {
      action: 'save',
      revision: null,
      operation: {
        id: randomUUID(),
        title: 'Private inbox sortie',
        kind: 'deep-desert',
        details: 'Private briefing',
        meetingPoint: 'Guild base',
        startsAt: new Date(Date.now() + 3600000).toISOString(),
        endsAt: new Date(Date.now() + 7200000).toISOString(),
        roles: [{ role: 'scout', capacity: 2 }],
      },
    },
  });
  expect(save.status()).toBe(200);
  const supply = await page.request.post('/api/v2/guilds/2/resource-requests', {
    headers: { Origin: APP_ORIGIN },
    data: {
      action: 'save',
      revision: null,
      request: {
        id: randomUUID(),
        material: 'Inbox carbon ore',
        quantity: '100',
        unit: 'ore',
        dropoff: 'Guild base',
        details: 'Coordinate supplies',
        priority: 'urgent',
      },
    },
  });
  expect(supply.status()).toBe(200);
  await page.goto('/inbox');
  const supplyAlert = page.getByRole('article', { name: 'Inbox carbon ore: urgent supply request' });
  await expect(supplyAlert).toBeVisible();
  await supplyAlert.getByRole('link', { name: /Open supply requests/ }).click();
  await expectAddress(page, /tab=resources/);
  await expect(page.getByRole('article', { name: 'Inbox carbon ore', exact: true })).toBeVisible();
  await page.goto('/inbox');
  const article = page.getByRole('article', { name: 'Private inbox sortie' });
  await expect(article).toBeVisible();
  await article.getByRole('link', { name: /Read operation briefing/ }).click();
  await expectAddress(page, /tab=operations/);
  await expect(page.getByRole('article', { name: 'Private inbox sortie' })).toBeVisible();
  const solo = await fakeConsole.newMember('Isolated inbox', { guild: null });
  await context.setExtraHTTPHeaders({ Cookie: solo.cookie });
  await page.goto('/inbox');
  await expect(page.getByRole('region', { name: 'Actionable inbox' }).getByRole('status')).toContainText(
    'Sources checked',
  );
  await expect(article).toHaveCount(0);
  expect(JSON.stringify(await (await page.request.get('/api/v2/inbox?guildId=2')).json())).not.toContain(
    'Private inbox sortie',
  );
});

test('failed refresh removes previous details, preserves filters and permits an explicit retry', async ({
  page,
  context,
}) => {
  const member = await fakeConsole.newMember('Inbox failure', { guild: null });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/inbox');
  const inbox = page.getByRole('region', { name: 'Actionable inbox' });
  await expect(inbox.getByRole('status')).toContainText('Sources checked');
  await inbox.getByLabel('Alert category').selectOption('supply');
  await page.route('**/api/v2/inbox', (route) =>
    route.fulfill({ status: 503, json: { error: 'private upstream failure' } }),
  );
  await inbox.getByRole('button', { name: 'Refresh inbox' }).click();
  await expect(inbox.getByRole('alert')).toContainText('could not be checked');
  await expect(inbox.getByRole('article')).toHaveCount(0);
  await expect(inbox.getByRole('group', { name: 'Assets source freshness', exact: true })).toContainText('Outage');
  await expect(inbox).not.toContainText('private upstream failure');
  await expect(inbox.getByLabel('Alert category')).toHaveValue('supply');
  await expect(inbox.getByRole('button', { name: 'Refresh inbox' })).toBeEnabled();
  await page.unroute('**/api/v2/inbox');
  await inbox.getByRole('button', { name: 'Refresh inbox' }).click();
  await expect(inbox.getByRole('status')).toContainText('Sources checked');
  await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: /Actionable inbox/ })).toBeVisible();
});

test('maintenance alerts work without a linked character and expose notification controls', async ({
  page,
  context,
}) => {
  const member = await fakeConsole.newMember('Maintenance inbox', { guild: null });
  await fakeConsole.setShared({
    finderSources: {
      '/api/server/restart-queue': {
        state: {
          entries: [
            {
              id: 'inbox-restart',
              status: 'counting',
              target: 'map',
              mapLabel: 'Hagga Basin',
              restartAt: Date.now() + 3600000,
            },
          ],
        },
      },
    },
  });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/inbox');
  const inbox = page.getByRole('region', { name: 'Actionable inbox' });
  await inbox.getByLabel('Alert category').selectOption('maintenance');
  const alert = inbox.getByRole('article', { name: 'Hagga Basin restart' });
  await expect(alert).toContainText('Confirmed active Console queue');
  await alert.getByRole('link', { name: 'Review restart status' }).click();
  await expectAddress(page, /\/status$/);
  await page.goto('/inbox');
  await inbox.getByText('Notification preferences', { exact: true }).click();
  await expect(inbox.getByLabel('Events notifications')).toBeChecked();
  await expect(inbox.getByLabel('Maintenance notifications')).toBeChecked();
  await inbox.getByLabel('Maintenance notifications').uncheck();
  await inbox.getByRole('button', { name: 'Save notification preferences' }).click();
  await expect(inbox.getByLabel('Maintenance notifications')).not.toBeChecked();
});

test('Discord DM switches save and come back after a reload (#85)', async ({ page, context }) => {
  const member = await fakeConsole.newMember('Discord DM settings', { guild: null });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/inbox');
  const inbox = page.getByRole('region', { name: 'Actionable inbox' });
  await inbox.getByText('Discord DMs', { exact: true }).click();
  const weekly = inbox.getByLabel(/Weekly summaries ·/);
  await expect(weekly).toBeChecked();
  await expect(inbox.getByRole('button', { name: 'Save Discord DM settings' })).toBeDisabled();
  await weekly.uncheck();
  await inbox.getByLabel(/Market and bounties ·/).uncheck();
  await inbox.getByRole('button', { name: 'Save Discord DM settings' }).click();
  await expect(inbox.getByRole('status').filter({ hasText: 'Discord DM settings saved.' })).toBeVisible();
  await page.reload();
  await inbox.getByText('Discord DMs', { exact: true }).click();
  await expect(inbox.getByLabel(/Weekly summaries ·/)).not.toBeChecked();
  await expect(inbox.getByLabel(/Market and bounties ·/)).not.toBeChecked();
  await expect(inbox.getByLabel(/Base upkeep ·/)).toBeChecked();
});

test('Discord DMs can switch to one daily digest and back (#114)', async ({ page, context }) => {
  const member = await fakeConsole.newMember('Discord DM digest', { guild: null });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/inbox');
  const inbox = page.getByRole('region', { name: 'Actionable inbox' });
  await inbox.getByText('Discord DMs', { exact: true }).click();
  await expect(inbox.getByLabel('Right away, one DM per alert')).toBeChecked();
  await expect(inbox.getByLabel(/Send the digest at/)).toHaveCount(0);
  await inbox.getByLabel(/One daily digest/).check();
  await inbox.getByLabel(/Send the digest at/).selectOption('19');
  await inbox.getByLabel(/Time zone/).selectOption('Europe/Berlin');
  await inbox.getByRole('button', { name: 'Save Discord DM settings' }).click();
  await expect(inbox.getByRole('status').filter({ hasText: 'Discord DM settings saved.' })).toBeVisible();
  await page.reload();
  await inbox.getByText('Discord DMs', { exact: true }).click();
  await expect(inbox.getByLabel(/One daily digest/)).toBeChecked();
  await expect(inbox.getByLabel(/Send the digest at/)).toHaveValue('19');
  await expect(inbox.getByLabel(/Time zone/)).toHaveValue('Europe/Berlin');
  await inbox.getByLabel('Right away, one DM per alert').check();
  await inbox.getByRole('button', { name: 'Save Discord DM settings' }).click();
  await expect(inbox.getByRole('status').filter({ hasText: 'Discord DM settings saved.' })).toBeVisible();
  await page.reload();
  await inbox.getByText('Discord DMs', { exact: true }).click();
  await expect(inbox.getByLabel('Right away, one DM per alert')).toBeChecked();
});

test('search, type and read filters combine and "Mark all as read" acts on the filtered list (#181)', async ({
  page,
  context,
}) => {
  const member = await fakeConsole.newMember('Filter inbox', {
    guild: null,
    details: {
      vehicles: {
        rows: [
          {
            id: 'filter-vehicle',
            name: 'Dusty ornithopter',
            owner_name: 'Filter inbox',
            relationship: 'owner',
            condition_percent: 0,
            fuel_percent: 5,
          },
        ],
      },
    },
  });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/inbox');
  const inbox = page.getByRole('region', { name: 'Actionable inbox' });
  const alerts = inbox.locator('[data-inbox-alert]');
  await expect(inbox.getByRole('article', { name: 'Dusty ornithopter: check fuel' })).toBeVisible();
  // Typed before hydration, the search is lost on WebKit and the list stays unfiltered.
  await afterHydration(inbox.getByLabel('Search alerts'));
  // Shared readings (such as a restart another test queued) may also be listed; the search scopes to this member's.
  await inbox.getByLabel('Search alerts').fill('ornithopter');
  await expect(alerts).toHaveCount(2);
  await expect(alerts.and(page.locator('[data-read="false"]'))).toHaveCount(2);

  // Grouping (d255) adds a heading per category without changing which alerts show.
  await inbox.getByLabel('Group by category').check();
  await expect(inbox.locator('[data-inbox-group]')).not.toHaveCount(0);
  await expect(alerts).toHaveCount(2);
  await inbox.getByLabel('Group by category').uncheck();

  // Search is case- and accent-insensitive and combines with the type filter.
  await inbox.getByLabel('Search alerts').fill('FUEL');
  await expect(alerts).toHaveCount(1);
  await inbox.getByLabel('Alert type').selectOption('market');
  await expect(alerts).toHaveCount(0);
  await inbox.getByLabel('Alert type').selectOption('upkeep');
  await expect(alerts).toHaveCount(1);
  await inbox.getByLabel('Alert type').selectOption('mentions');
  await expect(alerts).toHaveCount(0);
  await inbox.getByLabel('Alert type').selectOption('upkeep');

  // Only the one filtered alert is marked read, in a single same-origin request.
  const posts: Array<{ action: string; ids?: string[] }> = [];
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().endsWith('/api/v2/inbox/preferences'))
      posts.push(request.postDataJSON());
  });
  const markRead = inbox.getByRole('button', { name: /Mark these as read/ });
  await expect(markRead).toHaveText(/\(1\)/);
  await markRead.click();
  await expect(inbox.getByText('Marked as read.')).toBeVisible();
  expect(posts).toHaveLength(1);
  expect(posts[0]).toMatchObject({ action: 'read' });
  expect(posts[0].ids).toHaveLength(1);
  await expect(markRead).toBeDisabled();

  // Widening the search shows the other alert still unread; the read filter splits them.
  await inbox.getByLabel('Search alerts').fill('ornithopter');
  await inbox.getByLabel('Read status').selectOption('unread');
  await expect(alerts).toHaveCount(1);
  await expect(inbox.getByRole('article', { name: 'Dusty ornithopter: check condition' })).toBeVisible();
  await inbox.getByLabel('Read status').selectOption('read');
  await expect(inbox.getByRole('article', { name: 'Dusty ornithopter: check fuel' })).toBeVisible();
  await expect(alerts).toHaveCount(1);

  // The read marker is saved on the account: it survives a reload.
  await page.reload();
  await afterHydration(inbox.getByLabel('Search alerts'));
  await inbox.getByLabel('Search alerts').fill('ornithopter');
  await inbox.getByLabel('Read status').selectOption('unread');
  await expect(alerts).toHaveCount(1);
  await inbox.getByLabel('Read status').selectOption('all');
  await expect(inbox.getByRole('button', { name: /Mark these as read \(1\)/ })).toBeEnabled();
});
