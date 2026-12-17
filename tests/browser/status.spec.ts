import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect, expectAddress } from '../helpers/browser-test';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

test('capability checks are manual and report sanitized states', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  let calls = 0;
  await page.route('**/api/v2/monitoring/capabilities', (route) => {
    calls++;
    return route.fulfill({
      json: {
        ok: true,
        readings: [
          {
            id: 'population',
            label: 'Online population',
            state: 'permission',
            checkedAt: new Date().toISOString(),
            lastSuccessAt: null,
          },
        ],
      },
    });
  });
  await page.goto('/status');
  const report = page.getByRole('region', { name: 'Integration capabilities' });
  expect(calls).toBe(0);
  await report.getByRole('button', { name: 'Check capabilities' }).click();
  await expect(report).toContainText('Credential or permission refused');
  await expect(report).toContainText('not recorded');
  expect(calls).toBe(1);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(axeSource);
  const violations = await page.evaluate(async () => {
    const axe = (
      window as unknown as {
        axe: { run(document: Document, options: object): Promise<{ violations: { id: string }[] }> };
      }
    ).axe;
    return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(
      (item) => item.id,
    );
  });
  expect(violations).toEqual([]);
});

test('shows the confirmed queue and clears it when the provider becomes unavailable', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  let available = true;
  await page.route('**/api/v2/monitoring/restart-queue', (route) => {
    const now = Date.now();
    return route.fulfill({
      status: available ? 200 : 503,
      json: available
        ? {
            ok: true,
            serverTime: now,
            observedAt: now,
            entries: [
              { id: 'one', status: 'counting', target: 'map', mapLabel: 'Hagga Basin', restartAt: now + 600000 },
            ],
          }
        : { ok: false },
    });
  });
  await page.clock.install();
  await page.goto('/status');
  const queue = page.getByRole('region', { name: 'Active restart queue' });
  const history = page.getByRole('region', { name: 'Recent verified restarts' });
  await expect(history).toContainText('Hagga Basin');
  await expect(history).toContainText('1 min');
  await expect(history).toContainText('Completed');
  await expect(history).not.toContainText('private-operator-reason');
  await expect(queue).toContainText('Hagga Basin');
  await expect(queue).toContainText('may restart in 10 min');
  await expect(queue).toContainText('Daily and IP-change restarts may not appear');
  available = false;
  await page.clock.fastForward(21000);
  await expect(queue).toContainText('Restart information is unavailable.');
  await expect(queue).not.toContainText('Hagga Basin');
});

test('service status requires a dashboard session', async ({ page }) => {
  await page.goto('/status');
  await expectAddress(page, /\/login/);
});

function days(count: number, state: string) {
  const today = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
  return Array.from({ length: count }, (_, index) => ({
    day: new Date(today - (count - 1 - index) * 86400000).toISOString().slice(0, 10),
    state: index < count - 3 ? 'none' : state,
    uptime: index < count - 3 ? null : state === 'down' ? 0.9 : 1,
    checked: index < count - 3 ? 0 : 1440,
    down: state === 'down' ? 144 : 0,
    degraded: 0,
  }));
}

test('shows our own status board under Server on wide screens and mobile, with no third-party frame', async ({
  page,
}) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  const now = Date.now();
  await page.route('**/api/v2/status', (route) =>
    route.fulfill({
      json: {
        ok: true,
        checkedAt: now - 30000,
        stale: false,
        overall: 'down',
        historyDays: 90,
        components: [
          {
            id: 'game-server',
            group: 'game',
            name: 'Game server',
            state: 'operational',
            detail: 'All game servers are ready.',
            days: days(90, 'operational'),
            uptime30: 1,
            uptime90: 1,
          },
          {
            id: 'maps',
            group: 'game',
            name: 'Map servers',
            state: 'degraded',
            detail: 'Some map servers are not ready.',
            note: '1/2',
            parts: [
              { name: 'Survival_1', state: 'operational', note: 'READY · 2h' },
              { name: 'DeepDesert_1', state: 'degraded', note: 'WARMING · 1m' },
            ],
            days: days(90, 'operational'),
            uptime30: 1,
            uptime90: 1,
          },
          {
            id: 'bot',
            group: 'arrakis',
            name: 'Discord bot',
            state: 'down',
            detail: 'No check-in from the bot for a few minutes.',
            days: days(90, 'down'),
            uptime30: 0.9,
            uptime90: 0.9,
          },
          {
            id: 'music',
            group: 'arrakis',
            name: 'Music player',
            state: 'off',
            detail: 'Not set up on this server.',
            days: days(90, 'operational'),
            uptime30: null,
            uptime90: null,
          },
        ],
        events: [
          {
            at: now - 120000,
            id: 'bot',
            name: 'Discord bot',
            from: 'operational',
            to: 'down',
            detail: 'No check-in from the bot for a few minutes.',
          },
        ],
      },
    }),
  );
  for (const width of [1920, 1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    if (width >= 1280) {
      const primary = page.getByRole('navigation', { name: 'Primary', exact: true });
      await primary.getByRole('link', { name: 'News & status', exact: true }).click();
      await page
        .getByRole('navigation', { name: 'News & status', exact: true })
        .getByRole('link', { name: 'Service status', exact: true })
        .click();
    } else {
      await page.getByRole('button', { name: 'Open menu', exact: true }).click();
      const drawer = page.getByRole('dialog', { name: 'Navigation', exact: true });
      await drawer.getByRole('heading', { name: 'Server', exact: true }).click();
      await expect(drawer.getByRole('heading', { name: 'News & status', exact: true })).toBeVisible();
      await drawer.getByRole('link', { name: 'Service status', exact: true }).click();
    }
    await expectAddress(page, /\/status$/);
    const board = page.getByRole('region', { name: 'Live service status' });
    await expect(board).toContainText('Some services are down');
    await expect(board.getByRole('region', { name: 'Game server' })).toContainText('All game servers are ready.');
    await expect(board.getByRole('region', { name: 'Arrakis Control' })).toContainText('Discord bot');
    await expect(board.locator('[data-component="bot"]')).toContainText('Down');
    await expect(board.locator('[data-component="bot"]')).toContainText('Uptime 90.00%');
    await expect(board.locator('[data-component="music"]')).toContainText('Not set up');
    await board.locator('[data-component="maps"]').getByText('Show details').click();
    await expect(board.locator('[data-component="maps"]')).toContainText('DeepDesert_1');
    await expect(page.getByRole('region', { name: 'Recent status changes' })).toContainText('Discord bot');
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.evaluate(axeSource);
  const violations = await page.evaluate(async () => {
    const axe = (
      window as unknown as {
        axe: { run(document: Document, options: object): Promise<{ violations: { id: string }[] }> };
      }
    ).axe;
    return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(
      (item) => item.id,
    );
  });
  expect(violations).toEqual([]);
});

test('health timeline separates observations from restarts and remains accessible on mobile', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  await page.goto('/status');
  const timeline = page.getByRole('region', { name: 'Health and restart timeline' });
  await expect(timeline).toContainText('Outage');
  await expect(timeline).toContainText('Recovered');
  await expect(timeline).toContainText('Restart');
  await expect(timeline).not.toContainText('private-operator-reason');
  await timeline.getByLabel('Entry type').selectOption('observation');
  await expect(timeline.getByRole('list')).not.toContainText('Restart');
  await timeline.getByLabel('Observed state').selectOption('unavailable');
  await expect(timeline).toContainText('No health episodes or restart records match this view.');
  await timeline.getByLabel('Observed state').selectOption('outage');
  await expect(timeline.getByRole('list')).toContainText('Outage');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(axeSource);
  const violations = await page.evaluate(async () => {
    const axe = (
      window as unknown as {
        axe: { run(document: Document, options: object): Promise<{ violations: { id: string }[] }> };
      }
    ).axe;
    return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(
      (item) => item.id,
    );
  });
  expect(violations).toEqual([]);
});

test('shows open incidents above the service cards and resolved ones in the 90-day history (#156)', async ({
  page,
}) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  const now = Date.now();
  const at = (minutes: number) => new Date(now - minutes * 60_000).toISOString();
  await page.route('**/api/v2/status/incidents', (route) =>
    route.fulfill({
      json: {
        revision: '00000000-0000-4000-8000-000000000001',
        open: [
          {
            id: '00000000-0000-4000-8000-000000000010',
            title: 'Chat bridge delayed',
            impact: 'major',
            state: 'identified',
            createdAt: at(30),
            resolvedAt: null,
            updates: [
              { id: 'u2', at: at(10), state: 'identified', message: 'RabbitMQ reconnect loop found.' },
              { id: 'u1', at: at(30), state: 'investigating', message: 'Messages from Discord are late.' },
            ],
          },
        ],
        history: [
          {
            id: '00000000-0000-4000-8000-000000000011',
            title: 'Login outage',
            impact: 'critical',
            state: 'resolved',
            createdAt: at(3000),
            resolvedAt: at(2900),
            updates: [{ id: 'u3', at: at(2900), state: 'resolved', message: 'Discord OAuth recovered.' }],
          },
        ],
      },
    }),
  );
  await page.goto('/status');
  const current = page.getByRole('region', { name: 'Current incidents' });
  await expect(current).toContainText('Chat bridge delayed');
  await expect(current).toContainText('Major impact');
  await expect(current).toContainText('RabbitMQ reconnect loop found.');
  // Members get no staff forms.
  await expect(current.getByRole('button', { name: 'Post an incident' })).toHaveCount(0);
  const order = await page.evaluate(() => {
    const incidents = document.querySelector('[data-incidents="open"]');
    const board = document.getElementById('status-board-heading');
    return incidents && board ? incidents.compareDocumentPosition(board) & Node.DOCUMENT_POSITION_FOLLOWING : 0;
  });
  expect(order).toBeTruthy();
  const history = page.getByRole('region', { name: 'Past incidents' });
  await expect(history).toContainText('Login outage');
  await history.getByText('Login outage').click();
  await expect(history).toContainText('Discord OAuth recovered.');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(axeSource);
  const violations = await page.evaluate(async () => {
    const axe = (
      window as unknown as {
        axe: { run(document: Document, options: object): Promise<{ violations: { id: string }[] }> };
      }
    ).axe;
    return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(
      (item) => item.id,
    );
  });
  expect(violations).toEqual([]);
});

test('shows the Discord bot’s last 24 hours of commands, errors, ping and memory (#95)', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ Cookie: '__Host-dashboard_session=browser-member-session' });
  const now = Date.now();
  const currentHour = Math.floor(now / 3_600_000) * 3_600_000;
  const hours = Array.from({ length: 24 }, (_, index) => {
    const hour = currentHour - (23 - index) * 3_600_000;
    const empty = index < 4;
    return {
      hour,
      samples: empty ? 0 : 60,
      avgPingMs: empty ? null : 40 + index,
      maxMemoryMb: empty ? null : 300 + index,
      maxEventLoopP99Ms: empty ? null : 10,
      commands: empty ? null : index * 3,
      errors: empty ? null : index === 20 ? 2 : 0,
    };
  });
  await page.route('**/api/v2/status', (route) =>
    route.fulfill({
      json: {
        ok: true,
        checkedAt: now - 30_000,
        stale: false,
        overall: 'operational',
        historyDays: 90,
        components: [],
        events: [],
        pausedModules: [],
        botMetrics: {
          hours,
          totals: { commands: 1284, errors: 2, samples: 1200 },
          latest: { at: now - 30_000, pingMs: 63, memoryMb: 323 },
        },
      },
    }),
  );
  await page.goto('/status');
  const card = page.getByRole('region', { name: 'Discord bot, last 24 hours' });
  await expect(card).toBeVisible();
  await expect(card.locator('[data-metric="commands"]').first()).toContainText('Total 1,284');
  await expect(card.locator('[data-metric="errors"]').first()).toContainText('Total 2');
  await expect(card.locator('[data-metric="ping"]').first()).toContainText('Latest 63 ms');
  await expect(card.locator('[data-metric="memory"]').first()).toContainText('Latest 323 MB');
  // One bar per hour; the four hours without check-ins are stubs, not zero-height bars.
  await expect(card.locator('div[data-metric="commands"] span[data-metric="commands"]')).toHaveCount(24);
  await expect(card.locator('div[data-metric="commands"] span[data-empty="true"]')).toHaveCount(4);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(axeSource);
  const violations = await page.evaluate(async () => {
    const axe = (
      window as unknown as {
        axe: { run(context: Element, options: object): Promise<{ violations: { id: string }[] }> };
      }
    ).axe;
    const card = document.querySelector('[data-bot-metrics]') as Element;
    return (await axe.run(card, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(
      (item) => item.id,
    );
  });
  expect(violations).toEqual([]);
});
