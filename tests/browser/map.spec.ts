import { test, expect } from '../helpers/browser-test';
import { createSectorGridOverlay } from '../../src/features/map/utils/sector-grid';
import { fakeConsole } from '../helpers/fake-console-client';

// The map is a signed-in page: every test starts as its own member, with the fake Console's default map.
test.beforeEach(async ({ context }) => {
  const member = await fakeConsole.newMember('Cartographer', { guild: null });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
});

test('new location pages show only verified position without a fabricated map', async ({ page }) => {
  await page.route('**/api/v2/map?*', (route) => {
    const map = new URL(route.request().url()).searchParams.get('map');
    return route.fulfill({
      json: {
        ok: true,
        location: map,
        position: { x: 1.25, y: -2, z: 3, partition: 4 },
        observedAt: new Date().toISOString(),
      },
    });
  });
  await page.route('**/api/v2/map/poi?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        points: [
          { id: 'Bank:1751:1740', subtype: 'Bank', x: 1751, y: 1740 },
          { id: 'TaxiService:-1390:26838', subtype: 'TaxiService', x: -1390, y: 26838 },
        ],
      },
    }),
  );
  for (const [path, name] of [
    ['arrakeen', 'Arrakeen'],
    ['harko-village', 'Harko Village'],
  ]) {
    await page.goto(`/map/${path}`);
    await expect(page.getByRole('heading', { name, exact: true }).first()).toBeVisible();
    await expect(page.getByText('Your linked character is in this location.')).toHaveCount(0);
    await expect(page.getByText('1.25', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Open community map (external)' })).toHaveCount(0);
    if (name === 'Arrakeen') {
      await expect(page.getByRole('img', { name: 'Your approximate position' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Central Plaza (Locations)', exact: true })).toBeVisible();
      expect((await page.request.get('/maps/arrakeen-marker-atlas.webp')).status()).toBe(200);
      await expect(page.getByRole('button', { name: 'Central Plaza (Locations)', exact: true })).toHaveCSS(
        'background-image',
        /arrakeen-marker-atlas\.webp/,
      );
      await page.getByLabel('Locations (9)').uncheck();
      await expect(page.getByRole('button', { name: 'Central Plaza (Locations)', exact: true })).toHaveCount(0);
      await page.getByLabel('Locations (9)').check();
      await page.getByRole('button', { name: 'Central Plaza (Locations)', exact: true }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status').filter({ hasText: 'Central Plaza — Locations' })).toBeVisible();
    } else {
      await expect(page.getByRole('button', { name: 'Guild Bank (Locations)', exact: true })).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Taxi Service (Services and trainers)', exact: true }),
      ).toBeVisible();
      await expect(page.getByText('Source: Dune Console points of interest.')).toBeVisible();
    }
    const image = page.getByRole('img', { name: `${name} map` });
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole('navigation', { name: 'Map', exact: true })).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('character marker remains visible during refresh and clears on failure', async ({ page }) => {
  let reads = 0;
  let release: (() => void) | undefined;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/v2/map?*', async (route) => {
    reads++;
    if (reads === 2) await delayed;
    if (reads === 3) return route.fulfill({ status: 503, json: { ok: false } });
    return route.fulfill({
      json: {
        ok: true,
        location: 'Arrakeen',
        position: { x: 1, y: 2, z: 3, partition: 3 },
        observedAt: new Date().toISOString(),
      },
    });
  });
  await page.goto('/map/arrakeen');
  const marker = page.getByRole('img', { name: 'Your approximate position' });
  await expect(marker).toBeVisible();
  await page.getByRole('button', { name: 'Refresh map' }).click();
  await expect.poll(() => reads).toBe(2);
  await expect(marker).toBeVisible();
  const refreshed = page.waitForResponse(
    (response) => response.url().includes('/api/v2/map?') && response.status() === 200,
  );
  release!();
  await refreshed;
  await expect(marker).toBeVisible();
  await page.getByRole('button', { name: 'Refresh map' }).click();
  await expect(page.getByText('Location reading is unavailable.')).toBeVisible();
  await expect(marker).toHaveCount(0);
});

test('Arrakeen uses the inferred live player position and returns to the Console position when unavailable', async ({
  page,
}) => {
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        location: 'Arrakeen',
        position: { x: 1, y: 2, z: 3, partition: 3 },
        observedAt: new Date().toISOString(),
      },
    }),
  );
  let reads = 0;
  let release: (() => void) | undefined;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/v2/map/player-live?*', async (route) => {
    reads++;
    if (reads > 1) await next;
    return route.fulfill({
      json: { ok: true, position: reads === 1 ? { x: 5000, y: 2, z: 3, partition: 3, pawnId: '6' } : null },
    });
  });
  await page.goto('/map/arrakeen');
  const marker = page.getByRole('img', { name: 'Your approximate position' });
  await expect(page.getByText('Live position · inferred match')).toBeVisible();
  const liveStyle = await marker.getAttribute('style');
  release!();
  await expect(page.getByText('Live position · inferred match')).toHaveCount(0, { timeout: 10000 });
  await expect(marker).toBeVisible();
  expect(await marker.getAttribute('style')).not.toBe(liveStyle);
});

test('Hagga Basin applies the linked live player position to its existing marker', async ({ page }) => {
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 1000, height: 1000, minX: 0, maxX: 1000, minY: 0, maxY: 1000 },
        markers: [{ id: '6', type: 'player', x: 100, y: 100, z: 0, name: 'You' }],
      },
    }),
  );
  await page.route('**/api/v2/map/player-live?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        position: { x: 200, y: 250, z: 3, partition: 1, pawnId: '6' },
      },
    }),
  );
  await page.goto('/map/hagga-basin');
  await page.getByRole('button', { name: '2D map', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Player: You', exact: true })).toHaveAttribute(
    'title',
    /X: 200, Y: 250/,
  );
  await page.getByRole('button', { name: 'Realtime on', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Player: You', exact: true })).toHaveAttribute(
    'title',
    /X: 100, Y: 100/,
  );
});

test('realtime layer updates, filters instances, clears failures and switches maps', async ({ page }) => {
  let realtimeReads = 0;
  let unavailable = false;
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 1000, height: 1000, minX: 0, maxX: 1000, minY: 0, maxY: 1000 },
        markers: [{ id: 'base', type: 'base', x: 200, y: 200, name: 'My base' }],
      },
    }),
  );
  await page.route('**/api/v2/map/realtime?*', (route) => {
    realtimeReads++;
    if (unavailable) return route.fulfill({ status: 503, json: { error: 'Realtime agent is unavailable.' } });
    const deep = new URL(route.request().url()).searchParams.get('map') === 'DeepDesert';
    return route.fulfill({
      json: {
        ok: true,
        gen: 1,
        capturedAt: Date.now(),
        sources: [
          { partition: 1, ready: true },
          { partition: 2, ready: true },
        ],
        markers: [
          {
            id: 'realtime:0:1',
            type: 'worm',
            name: deep ? 'Desert worm' : 'Sandworm',
            x: 300 + realtimeReads * 10,
            y: 300,
            z: 0,
            partition: 1,
            realtime: true,
          },
          { id: 'realtime:1:2', type: 'storm', name: 'Sandstorm', x: 600, y: 600, z: 0, partition: 2, realtime: true },
          { id: 'npc', type: 'realtime_npc', name: 'Scout', x: 400, y: 400, partition: 1, realtime: true },
          { id: 'civilian', type: 'civilian', name: 'Traveler', x: 500, y: 400, partition: 1, realtime: true },
        ],
      },
    });
  });
  await page.goto('/map/hagga-basin');
  await page.getByRole('button', { name: '2D map', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Base: My base', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Realtime on', exact: true })).toBeVisible();
  await expect.poll(() => realtimeReads).toBeGreaterThan(0);
  await expect(page.getByLabel('NPCs (realtime)', { exact: true })).not.toBeChecked();
  await expect(page.getByLabel('Civilians (realtime)', { exact: true })).not.toBeChecked();
  await expect(page.getByRole('button', { name: 'NPC: Scout', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Civilian: Traveler', exact: true })).toHaveCount(0);
  await page.getByLabel('NPCs (realtime)', { exact: true }).check();
  await expect(page.getByRole('button', { name: 'NPC: Scout', exact: true })).toBeVisible();
  await page.getByLabel('Civilians (realtime)', { exact: true }).check();
  await expect(page.getByRole('button', { name: 'Civilian: Traveler', exact: true })).toBeVisible();
  const worm = page.getByRole('button', { name: 'Sandworm: Sandworm', exact: true });
  await expect(worm).toBeVisible();
  await expect(worm.locator('.realtime-symbol')).toBeVisible();
  const initialLeft = await worm.evaluate((element) => element.style.left);
  await expect.poll(() => worm.evaluate((element) => element.style.left)).not.toBe(initialLeft);
  await page.getByLabel('Sandworms (realtime)', { exact: true }).uncheck();
  await expect(worm).toHaveCount(0);
  await page.getByLabel('Sandworms (realtime)', { exact: true }).check();
  await expect(worm).toBeVisible();
  await page.getByLabel('Realtime instance').selectOption('2');
  await expect(worm).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Sandstorm: Sandstorm', exact: true })).toBeVisible();
  await page.screenshot({ path: 'test-results/map-realtime.png', fullPage: true });
  await page.goto('/map/deep-desert');
  await expect(page.getByRole('button', { name: 'Sandstorm: Sandstorm', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Realtime on', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sandworm: Desert worm', exact: true })).toBeVisible();
  unavailable = true;
  await expect(page.getByText('Realtime agent is unavailable.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sandworm: Desert worm', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Base: My base', exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Realtime on', exact: true }).click();
  await expect(page.getByText('Realtime off', { exact: true })).toHaveCount(2);
});

test('map survives stylesheet extraction and refreshes independently', async ({ page }) => {
  test.setTimeout(process.env.CI ? 90_000 : 60_000);
  await page.clock.install();
  let mapReads = 0;
  let holdMapRead = false;
  let releaseMapRead = () => {};

  await page.route('**/api/v2/map?*', async (route) => {
    mapReads++;
    if (holdMapRead) {
      holdMapRead = false;
      await new Promise<void>((resolve) => {
        releaseMapRead = resolve;
      });
    }
    const deepDesert = new URL(route.request().url()).searchParams.get('map') === 'DeepDesert';
    const mapConfig = deepDesert
      ? {
          width: 8192,
          height: 8192,
          minX: -1268450,
          maxX: 1158400,
          minY: -1261434,
          maxY: 1165416,
          flipY: false,
          label: 'Deep Desert',
        }
      : { width: 1000, height: 1000, minX: 0, maxX: 1000, minY: 0, maxY: 1000, label: 'Hagga Basin' };
    return route.fulfill({
      json: {
        ok: true,
        coriolisLayout: deepDesert ? 6 : null,
        coriolisNextCycleAt: new Date(Date.now() + 90_061_000).toISOString(),
        gridOverlay: deepDesert ? createSectorGridOverlay('DeepDesert', mapConfig) : null,
        map: mapConfig,
        markers: deepDesert
          ? []
          : [
              { id: 'spice', type: 'spice', x: 400, y: 500, name: 'Possible spice' },
              { id: 'active-spice', type: 'spice_active', x: 600, y: 500, name: 'Active spice' },
            ],
      },
    });
  });
  await page.goto('/map/hagga-basin');
  await page.getByRole('button', { name: '2D map', exact: true }).click();
  const mapPanel = page.locator('[data-map-panel]');
  await expect.poll(async () => (await mapPanel.boundingBox())?.width ?? 0).toBeGreaterThan(500);
  await expect.poll(async () => (await mapPanel.boundingBox())?.height ?? 0).toBeGreaterThan(400);
  await expect(page.getByRole('checkbox', { name: 'Player', exact: true })).toHaveCount(0);
  await expect(page.getByRole('timer', { name: 'Coriolis cycle countdown' })).toContainText('1d 01:');
  await expect(page.getByRole('checkbox', { name: 'Storage', exact: true })).toHaveCount(0);
  const possibleSpice = page.getByRole('checkbox', { name: 'Possible Spice Locations', exact: true });
  await possibleSpice.uncheck();
  await expect(page.locator('button.marker-spice')).toHaveCount(0);
  await possibleSpice.focus();
  await page.keyboard.press('Space');
  await expect(possibleSpice).toBeChecked();
  await expect(page.locator('.marker-spice > .spice-status-badge')).toHaveText('?');
  await expect(page.locator('.marker-spice > .spice-status-badge')).toBeVisible();
  await expect(page.locator('.marker-spice_active > .spice-status-badge')).toHaveText('LIVE');
  await expect(page.locator('.marker-spice_active > .spice-status-badge')).toBeVisible();
  for (const category of ['Possible Spice Locations', 'Active Spice Fields']) {
    await expect(page.getByTitle(`Hide ${category}`, { exact: true })).toHaveCount(1);
  }
  for (const category of [
    'Storage',
    'Ore & Pickups',
    'Wreckage & Scrap',
    'Flora',
    'Fortresses',
    'Hazards',
    'Enemies',
  ]) {
    await expect(page.getByTitle(`Show ${category}`, { exact: true })).toHaveCount(0);
  }
  await expect(page.getByRole('img', { name: 'Hagga Basin' })).toBeVisible();
  // A fitted map shows the single 3072 px preview; the four 4096 px tiles wait until the zoom needs them.
  const haggaTiles = page.locator('[data-map-tiles="hagga-basin"] img');
  await expect(haggaTiles).toHaveCount(1);
  await expect(page.locator('[data-map-tiles="hagga-basin"]')).toHaveAttribute('data-map-detail', 'preview');
  await expect
    .poll(
      () =>
        haggaTiles.evaluateAll((images: HTMLImageElement[]) =>
          images.every((img) => img.complete && img.naturalWidth === 3072),
        ),
      { timeout: 20_000 },
    )
    .toBe(true);
  await expect
    .poll(async () => (await page.getByRole('img', { name: 'Hagga Basin' }).boundingBox())?.width ?? 0)
    .toBeGreaterThan(250);
  const fittedMapWidth = await page
    .locator('[data-map-resolution]')
    .evaluate((map) => map.getBoundingClientRect().width);
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect
    .poll(() => page.locator('[data-map-resolution]').evaluate((map) => map.getBoundingClientRect().width))
    .toBeGreaterThan(fittedMapWidth * 1.1);
  const zoomedWidth = await page.locator('[data-map-resolution]').evaluate((map) => map.getBoundingClientRect().width);
  const initialMapReads = mapReads;
  holdMapRead = true;
  await page.clock.fastForward(31_000);
  await expect.poll(() => mapReads).toBeGreaterThan(initialMapReads);
  await expect(page.locator('[data-loading]')).toHaveAttribute('data-loading', 'false');
  expect(await page.locator('[data-map-resolution]').evaluate((map) => map.getBoundingClientRect().width)).toBe(
    zoomedWidth,
  );
  const updated = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/v2/map');
  releaseMapRead();
  await updated;
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expect(page.locator('[data-loading]')).toHaveAttribute('data-loading', 'false');
  await expect
    .poll(() => page.locator('[data-map-resolution]').evaluate((map) => map.getBoundingClientRect().width))
    .toBe(zoomedWidth);
  const viewport = page.viewportSize();
  if (viewport) {
    await page.setViewportSize({ width: viewport.width - 1, height: viewport.height });
  }
  await expect
    .poll(() => page.locator('[data-map-resolution]').evaluate((map) => map.getBoundingClientRect().width))
    .toBeGreaterThan(fittedMapWidth * 1.05);
  await page.getByRole('button', { name: 'Fit map', exact: true }).click();
  await expect
    .poll(() =>
      page.locator('[data-map-resolution]').evaluate((map) => {
        const frame = map.parentElement;
        if (!frame) return false;
        const bounds = map.getBoundingClientRect();
        const fitsWidth = bounds.width <= frame.clientWidth + 2;
        const fitsHeight = bounds.height <= frame.clientHeight + 2;
        const touchesAnEdge =
          Math.abs(bounds.width - frame.clientWidth) <= 2 || Math.abs(bounds.height - frame.clientHeight) <= 2;
        // The redesigned viewport is rectangular; Fit must preserve the entire map.
        return fitsWidth && fitsHeight && touchesAnEdge;
      }),
    )
    .toBe(true);
  await expect(page.locator('button.live-map-marker').first()).toBeVisible();
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expect(page.getByRole('img', { name: 'Hagga Basin' })).toBeVisible();
  await page.screenshot({ path: 'test-results/map-desktop.png', fullPage: true });
  await expect(page).toHaveURL(/\/map\/hagga-basin$/);
  await expect(page.getByRole('navigation', { name: 'Map', exact: true })).toHaveCount(0);
  await page.goto('/map/deep-desert');
  await expect(page.getByRole('checkbox', { name: 'Sector Grid', exact: true })).toBeChecked();
  await expect(page.getByTitle('Show Storage', { exact: true })).toHaveCount(0);
  await expect(page).toHaveURL(/\/map\/deep-desert$/);
  // The Deep Desert opens in 2D.
  await expect(page.getByRole('button', { name: '3D map', exact: true })).toBeVisible();
  // CI's software renderer can spend over 20 seconds uploading the full legacy terrain.
  await expect(page.locator('canvas[aria-hidden="true"]')).toHaveCount(1, {
    timeout: process.env.CI ? 40_000 : 20_000,
  });
  const terrain = page.locator('[data-terrain-state]');
  await expect(terrain).toHaveAttribute('data-terrain-state', 'ready', { timeout: 20_000 });
  await expect(terrain).toHaveAttribute('data-map-resolution', '8192x8192');
  await expect(terrain.locator('canvas')).toHaveAttribute('data-terrain-resolution', '8192x8192', {
    timeout: 20_000,
  });
  const sectorGrid = page.locator('svg[data-sector-grid="deep-desert"]');
  await expect(sectorGrid).toHaveCount(1);
  await expect(sectorGrid.locator('text')).toHaveCount(81);
  await page.getByRole('checkbox', { name: 'Sector Grid', exact: true }).uncheck();
  await expect(sectorGrid).toHaveCount(0);
  await expect(terrain.getByRole('status')).toHaveCount(0);
  await expect
    .poll(() => terrain.locator('[data-map-tiles="deep-desert"]').evaluate((tiles) => getComputedStyle(tiles).opacity))
    .toBe('0');
  await page.setViewportSize({ width: 390, height: 844 });
  // The rendered terrain covers the image, so the 23 MB of full tiles are never fetched behind it.
  const desertTiles = page.locator('[data-map-tiles="deep-desert"] img');
  await expect(desertTiles).toHaveCount(1);
  expect(
    await desertTiles.evaluateAll((images: HTMLImageElement[]) => images.map((img) => new URL(img.src).pathname)),
  ).toEqual(['/maps/deep-desert/preview.webp']);
  await page.getByRole('button', { name: 'Fit map', exact: true }).click();
  await expect
    .poll(
      () =>
        terrain.evaluate((map) => {
          const frame = map.parentElement;
          if (!frame) return Number.POSITIVE_INFINITY;
          const bounds = map.getBoundingClientRect();
          return Math.max(bounds.width - frame.clientWidth, bounds.height - frame.clientHeight);
        }),
      { timeout: 20_000 },
    )
    .toBeLessThanOrEqual(8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/map-mobile.png', fullPage: true });
});

test('3D maps orbit with aligned markers and recover from context loss', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  await page.route('**/api/bases/*/export', (route) =>
    route.fulfill({ status: 403, json: { error: 'Unavailable export' } }),
  );
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /THREE.WebGLProgram|shader error/i.test(message.text()))
      errors.push(message.text());
  });
  let samples = 0;
  await page.route('**/api/v2/map/realtime?*', (route) => {
    samples++;
    const markers = [
      {
        id: 'worm-a',
        type: 'worm',
        name: 'Moving worm',
        x: 100000 + samples * 2000,
        y: 100000,
        partition: 1,
        realtime: true,
      },
      { id: 'worm-b', type: 'worm', name: 'Other worm', x: -170000, y: 100000, partition: 1, realtime: true },
    ];
    return route.fulfill({
      json: {
        ok: true,
        gen: 1,
        capturedAt: Date.now(),
        sources: [{ partition: 1, ready: true }],
        markers: samples % 2 ? markers : markers.reverse(),
      },
    });
  });
  await page.route('**/api/v2/map?*', (route) => {
    const deep = new URL(route.request().url()).searchParams.get('map') === 'DeepDesert';
    const map = deep
      ? { width: 8192, height: 8192, minX: -1268450, maxX: 1158400, minY: -1261434, maxY: 1165416, flipY: false }
      : { width: 8192, height: 8192, minX: -457200, maxX: 600000, minY: -457200, maxY: 355600, flipY: false };
    return route.fulfill({
      json: {
        ok: true,
        map,
        coriolisLayout: deep ? 6 : null,
        gridOverlay: deep ? createSectorGridOverlay('DeepDesert', map) : null,
        markers: [
          { id: 'base', type: 'base', name: '3D stronghold', x: -200000, y: -50000 },
          ...(!deep ? [{ id: 'uncovered', type: 'poi', name: 'Uncovered location', x: 500000, y: 0 }] : []),
          ...(deep ? [{ id: 'patch', type: 'poi', name: 'Terrain overlook', x: -711684, y: 196855 }] : []),
        ],
      },
    });
  });
  await page.goto('/map/hagga-basin');
  const scene = page.locator('[data-map-view="3d"]');
  await expect(scene).toHaveAttribute('data-scene-state', 'ready', { timeout: 30_000 });
  const marker = page.getByRole('button', { name: 'Base: 3D stronghold', exact: true, includeHidden: true });
  await expect(marker).toBeVisible();
  await expect(marker).toHaveAttribute('data-model-state', 'unavailable');
  const uncovered = page.getByRole('button', { name: "POI's: Uncovered location", exact: true, includeHidden: true });
  await expect(uncovered).toHaveAttribute('data-terrain-state', 'uncovered');
  await expect(uncovered).toBeHidden();
  await expect(scene.locator('[data-terrain-coverage]')).toHaveText(
    '1 location outside 3D terrain coverage. Use 2D to view all.',
  );
  const moving = page.getByRole('button', { name: 'Sandworm: Moving worm', exact: true });
  await expect(moving).toBeVisible();
  await moving.evaluate((el) => (el.dataset.preserved = 'true'));
  const snapshotPosition = await marker.evaluate((el) => [el.style.left, el.style.top]);
  expect(
    await scene
      .locator('canvas')
      .evaluate((el: HTMLCanvasElement) => el.getContext('webgl2')!.getContextAttributes()!.powerPreference),
  ).toBe('high-performance');
  await page.getByLabel('Terrain detail').selectOption('balanced');
  await expect(scene).toHaveAttribute('data-render-quality', 'balanced');
  const detailedPosition = await marker.evaluate((el) => [el.style.left, el.style.top]);
  // Terrain anchors follow the selected mesh, so finer triangles can adjust elevation slightly.
  detailedPosition.forEach((value, i) =>
    expect(Math.abs(parseFloat(value) - parseFloat(snapshotPosition[i]))).toBeLessThan(3),
  );
  await page.getByLabel('Terrain detail').selectOption('auto');
  const scrollPosition = await page.evaluate(() => scrollY);
  await scene.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    canvas.dataset.draws = '0';
    const gl = canvas.getContext('webgl2')!;
    const draw = gl.drawElements.bind(gl);
    gl.drawElements = (...args: Parameters<typeof gl.drawElements>) => {
      canvas.dataset.draws = String(Number(canvas.dataset.draws) + 1);
      const blip = canvas.parentElement!.querySelector<HTMLElement>('button.marker-base')!;
      canvas.dataset.blipAtDraw = JSON.stringify([blip.style.left, blip.style.top]);
      draw(...args);
    };
  });
  const initialSamples = samples;
  // Two 2-second polls can exceed five seconds while software WebGL uploads terrain.
  await expect.poll(() => samples, { timeout: 15_000 }).toBeGreaterThan(initialSamples + 1);
  await expect(moving).toHaveAttribute('data-preserved', 'true');
  await expect(scene.locator('canvas')).toHaveAttribute('data-draws', '0');
  expect(await marker.evaluate((el) => [el.style.left, el.style.top])).toEqual(snapshotPosition);
  expect(await page.evaluate(() => scrollY)).toBe(scrollPosition);
  await expect(moving).toHaveCSS('transition-duration', '1.8s, 1.8s');
  const before = await marker.evaluate((el) => el.style.top);
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect.poll(() => marker.evaluate((el) => el.style.top)).not.toBe(before);
  await marker.click();
  await expect(page.getByText('3D stronghold', { exact: true }).last()).toBeVisible();
  await page.getByRole('button', { name: 'Close location details', exact: true }).click();
  await page.getByRole('button', { name: 'Fit map', exact: true }).click();
  await page.screenshot({ path: 'test-results/map-3d-hagga.png', fullPage: true });
  const canvas = scene.locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  const beforeOrbit = await marker.evaluate((el) => [el.style.left, el.style.top]);
  const orbitBox = await marker.boundingBox();
  await page.mouse.move(box!.x + box!.width * 0.7, box!.y + box!.height * 0.6);
  await page.mouse.down();
  const samplesDuringDrag = samples;
  await expect.poll(() => samples).toBeGreaterThan(samplesDuringDrag);
  await expect(moving).toHaveCSS('transition-duration', '0s');
  await page.mouse.move(box!.x + box!.width * 0.5, box!.y + box!.height * 0.6, { steps: 8 });
  const draggedBox = await marker.boundingBox();
  if (draggedBox) expect(Math.hypot(draggedBox.x - orbitBox!.x, draggedBox.y - orbitBox!.y)).toBeGreaterThan(5);
  else await expect(marker).toHaveAttribute('data-terrain-state', 'hidden');
  await expect
    .poll(() => canvas.getAttribute('data-blip-at-draw'))
    .toBe(await marker.evaluate((el) => JSON.stringify([el.style.left, el.style.top])));
  await page.mouse.up();
  await expect.poll(() => marker.evaluate((el) => [el.style.left, el.style.top])).not.toEqual(beforeOrbit);
  const beforePan = await marker.evaluate((el) => [parseFloat(el.style.left), parseFloat(el.style.top)]);
  await page.mouse.move(box!.x + box!.width * 0.7, box!.y + box!.height * 0.65);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(box!.x + box!.width * 0.8, box!.y + box!.height * 0.7, { steps: 5 });
  const pannedPosition = await marker.evaluate((el) => [parseFloat(el.style.left), parseFloat(el.style.top)]);
  expect(Math.hypot(pannedPosition[0] - beforePan[0], pannedPosition[1] - beforePan[1])).toBeGreaterThan(5);
  await page.mouse.up({ button: 'right' });
  await page.goto('/map/deep-desert');
  // The Deep Desert opens in 2D; the 3D scene is one click away.
  await page.getByRole('button', { name: '3D map', exact: true }).click();
  await expect(scene).toHaveAttribute('data-scene-state', 'ready', { timeout: 30_000 });
  await expect(scene).toHaveAttribute('data-desert-terrain', 'combined');
  await expect(marker).toBeVisible();
  await page.getByRole('checkbox', { name: 'Sector Grid', exact: true }).uncheck();
  await page.screenshot({ path: 'test-results/map-3d-desert.png', fullPage: true });
  await page.getByLabel('Terrain detail').selectOption('balanced');
  await page.getByLabel('Find on map').fill('Terrain overlook');
  await page.getByRole('list', { name: 'Map search results' }).getByRole('button').click();
  await page.getByRole('button', { name: 'Close location details', exact: true }).click();
  await page.screenshot({ path: 'test-results/map-combined-desert.png', fullPage: true });
  await page.getByLabel('Terrain detail').selectOption('auto');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Fit map', exact: true }).click();
  await expect(canvas).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/map-3d-mobile.png', fullPage: true });
  await canvas.evaluate((el) => el.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  await expect(scene).toHaveCount(0);
  await expect(page.getByRole('button', { name: '3D map', exact: true })).toBeVisible();
  await expect(page.getByText(/3D unavailable: graphics context lost/)).toBeVisible();
  await expect(page.locator('[data-map-resolution]')).toBeVisible();
  await page.goto('/map/hagga-basin');
  await expect(scene).toHaveAttribute('data-scene-state', 'ready', { timeout: 30_000 });
  await page.getByRole('button', { name: '2D map', exact: true }).click();
  await expect(scene).toHaveCount(0);
  await expect(page.getByRole('button', { name: "POI's: Uncovered location", exact: true })).toBeVisible();
  await page.getByRole('button', { name: '3D map', exact: true }).click();
  await expect(scene).toHaveAttribute('data-scene-state', 'ready', { timeout: 30_000 });
  await page.getByLabel('Find on map').fill('Uncovered location');
  await page.getByRole('list', { name: 'Map search results' }).getByRole('button').click();
  await expect(scene).toHaveCount(0);
  await expect(page.getByText(/3D unavailable: this location has no 3D terrain coverage/)).toBeVisible();
  expect(errors).toEqual([]);
});

for (const mapName of ['Hagga Basin', 'Deep Desert']) {
  test(`dense 3D blips stay over rendered terrain at high detail on ${mapName}`, async ({ page }) => {
    test.setTimeout(120_000);
    const identityWarnings: string[] = [];
    page.on('console', (message) => {
      if (/same key|unique.*key/i.test(message.text())) identityWarnings.push(message.text());
    });
    await page.setViewportSize({ width: 1100, height: 800 });
    await page.route('**/api/v2/map/realtime?*', (route) =>
      route.fulfill({ json: { ok: true, gen: 1, sources: [], markers: [] } }),
    );
    await page.route('**/api/v2/map?*', (route) => {
      const deep = new URL(route.request().url()).searchParams.get('map') === 'DeepDesert';
      const map = deep
        ? { width: 8192, height: 8192, minX: -1268450, maxX: 1158400, minY: -1261434, maxY: 1165416 }
        : { width: 8192, height: 8192, minX: -457200, maxX: 355600, minY: -457200, maxY: 355600 };
      const markers = Array.from({ length: 450 }, (_, id) => ({
        id: `shared-template-${id % 4}`,
        type: 'flour_sand',
        name: `Location ${id}`,
        x: map.minX + (((id % 25) + 0.5) / 25) * (map.maxX - map.minX),
        y: map.minY + ((Math.floor(id / 25) + 0.5) / 18) * (map.maxY - map.minY),
      }));
      return route.fulfill({
        json: { ok: true, map, markers: [...markers, { ...markers[0] }], coriolisLayout: deep ? 6 : null },
      });
    });
    // Separate per-map budgets retain full geometry, marker density and wheel sequences.
    // A normal desktop canvas avoids making software rasterization an ultrawide benchmark.
    await page.goto(mapName === 'Deep Desert' ? '/map/deep-desert' : '/map/hagga-basin');
    if (mapName === 'Deep Desert') await page.getByRole('button', { name: '3D map', exact: true }).click();
    const scene = page.locator('[data-map-view="3d"]');
    await expect(scene).toHaveAttribute('data-scene-state', 'ready', { timeout: 30_000 });
    const markerNodes = scene.locator('[data-marker-id]');
    await expect(markerNodes).toHaveCount(450);
    expect(
      await markerNodes.evaluateAll(
        (nodes) => new Set(nodes.map((node) => (node as HTMLElement).dataset.markerId)).size,
      ),
    ).toBe(450);
    const controlsBox = await page.locator('[data-map-controls]').boundingBox();
    const sceneBox = await scene.boundingBox();
    expect(controlsBox!.y + controlsBox!.height).toBeLessThanOrEqual(sceneBox!.y + 1);
    await page.getByLabel('Terrain detail').selectOption('high');
    const canvas = scene.locator('canvas');
    await canvas.evaluate((element: HTMLCanvasElement) => {
      const gl = element.getContext('webgl2')!;
      const original = gl.drawElements.bind(gl);
      let framePixels = new Uint8Array(0);
      gl.drawElements = (...args: Parameters<typeof gl.drawElements>) => {
        original(...args);
        if (args[1] < 400000) return;
        // Read the framebuffer once: 20 synchronous GPU readbacks per draw overwhelm SwiftShader.
        const byteLength = element.width * element.height * 4;
        if (framePixels.length !== byteLength) framePixels = new Uint8Array(byteLength);
        gl.readPixels(0, 0, element.width, element.height, gl.RGBA, gl.UNSIGNED_BYTE, framePixels);
        const bad: string[] = [];
        const markers = Array.from(
          element.parentElement!.querySelectorAll<HTMLElement>('[data-terrain-state="visible"]'),
        ).slice(0, 20);
        for (const marker of markers) {
          const x = Math.round((parseFloat(marker.style.left) * element.width) / element.clientWidth);
          const y = element.height - Math.round((parseFloat(marker.style.top) * element.height) / element.clientHeight);
          if (x < 4 || y < 4 || x >= element.width - 4 || y >= element.height - 4) continue;
          let ground = false;
          for (let dy = -4; dy < 4 && !ground; dy++) {
            for (let dx = -4; dx < 4; dx++) {
              const offset = ((y + dy) * element.width + x + dx) * 4;
              if (
                framePixels[offset + 3] &&
                (Math.abs(framePixels[offset] - 16) > 2 ||
                  Math.abs(framePixels[offset + 1] - 17) > 2 ||
                  Math.abs(framePixels[offset + 2] - 19) > 2)
              ) {
                ground = true;
                break;
              }
            }
          }
          if (!ground) bad.push(marker.dataset.markerId!);
        }
        element.dataset.alignmentChecked = String(markers.length);
        const previous = JSON.parse(element.dataset.backgroundBlips ?? '[]') as string[];
        element.dataset.backgroundBlips = JSON.stringify([...new Set([...previous, ...bad])]);
      };
    });
    await page.getByRole('button', { name: 'Fit map', exact: true }).click();
    // Fit may already match the camera: an explicit zoom guarantees a terrain frame.
    await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
    await expect.poll(async () => Number(await canvas.getAttribute('data-alignment-checked'))).toBeGreaterThan(0);
    await expect(canvas).toHaveAttribute('data-background-blips', '[]');
    await canvas.evaluate(
      () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
    const blip = scene.locator('[data-terrain-state="visible"]').first();
    const beforeFrame = await blip.evaluate((el) => [el.style.left, el.style.top]);
    const zoomBox = await page.getByRole('button', { name: 'Zoom in', exact: true }).boundingBox();
    await canvas.evaluate((element) => {
      const original = window.requestAnimationFrame;
      const queued: FrameRequestCallback[] = [];
      window.requestAnimationFrame = (callback) => {
        queued.push(callback);
        return -1;
      };
      Object.defineProperty(element, 'resumeFrames', {
        configurable: true,
        value: () => {
          window.requestAnimationFrame = original;
          queued.forEach((callback) => original(callback));
        },
      });
    });
    // Use a toolbar zoom: dense marker buttons can intercept a drag's starting point.
    await page.mouse.click(zoomBox!.x + zoomBox!.width / 2, zoomBox!.y + zoomBox!.height / 2);
    // A queued terrain frame must not leave blips projected with a newer camera.
    expect(await blip.evaluate((el) => [el.style.left, el.style.top])).toEqual(beforeFrame);
    await canvas.evaluate((element) => Reflect.get(element, 'resumeFrames')());
    await expect
      .poll(() => blip.evaluate((el) => [el.style.left, el.style.top]), { timeout: 15000 })
      .not.toEqual(beforeFrame);
    const box = await canvas.boundingBox();
    await page.mouse.move(box!.x + box!.width * 0.95, box!.y + box!.height * 0.28);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width * 0.8, box!.y + box!.height * 0.28, { steps: 8 });
    await page.mouse.up();
    // Reverse the wheel across successive frames, preserving failures from every draw.
    await canvas.evaluate(async (element) => {
      const rect = element.getBoundingClientRect();
      for (let i = 0; i < 12; i++) {
        element.dispatchEvent(
          new WheelEvent('wheel', {
            deltaY: i % 2 ? 350 : -350,
            clientX: rect.x + rect.width / 2,
            clientY: rect.y + rect.height / 2,
            bubbles: true,
            cancelable: true,
          }),
        );
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      }
    });
    await expect(canvas).toHaveAttribute('data-background-blips', '[]');
    expect(identityWarnings).toEqual([]);
    await page.screenshot({ path: `test-results/map-aligned-${mapName.replaceAll(' ', '-')}.png`, fullPage: true });
  });
}

test('sandworm models appear up close, update in place, and respect the realtime filter', async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /THREE.WebGLProgram|shader error/i.test(message.text()))
      errors.push(message.text());
  });
  let samples = 0;
  await page.route('**/api/v2/map/realtime?*', (route) => {
    samples++;
    return route.fulfill({
      json: {
        ok: true,
        gen: 1,
        capturedAt: Date.now(),
        sources: [{ partition: 1, ready: true }],
        markers: [
          {
            id: 'custom-worm',
            type: 'worm',
            name: 'Shai-Hulud',
            x: 0,
            y: samples * 200,
            z: -50000,
            partition: 1,
            realtime: true,
          },
        ],
      },
    });
  });
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 8192, height: 8192, minX: -457200, maxX: 355600, minY: -457200, maxY: 355600, flipY: false },
        markers: [],
      },
    }),
  );
  await page.goto('/map/hagga-basin');
  const scene = page.locator('[data-map-view="3d"]');
  await expect(scene).toHaveAttribute('data-scene-state', 'ready', { timeout: 30_000 });
  const worm = page.getByRole('button', { name: 'Sandworm: Shai-Hulud', exact: true, includeHidden: true });
  await expect(worm).toHaveAttribute('data-model-state', 'ready');
  await expect(worm).toHaveAttribute('data-model-visible', 'false');
  await page.getByLabel('Find on map').fill('Shai-Hulud');
  await page.getByRole('list', { name: 'Map search results' }).getByRole('button').click();
  await page.getByRole('button', { name: 'Close location details', exact: true }).click();
  await expect(worm).toHaveAttribute('data-model-visible', 'true');
  await expect(worm).toHaveAttribute('data-model-prominent', 'true');
  await expect(worm.locator('.realtime-symbol')).toBeHidden();
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.screenshot({ path: 'test-results/map-sandworm-model.png', fullPage: true });
  const canvasBox = await scene.locator('canvas').boundingBox();
  await page.mouse.move(canvasBox!.x + canvasBox!.width * 0.3, canvasBox!.y + canvasBox!.height * 0.35);
  await page.mouse.down();
  await page.mouse.move(canvasBox!.x + canvasBox!.width * 0.6, canvasBox!.y + canvasBox!.height * 0.6, {
    steps: 8,
  });
  await page.mouse.up();
  await page.screenshot({ path: 'test-results/map-sandworm-orbit.png', fullPage: true });
  const firstElement = await worm.elementHandle();
  const before = samples;
  await expect.poll(() => samples).toBeGreaterThan(before);
  expect(await worm.evaluate((element, oldElement) => element === oldElement, firstElement)).toBe(true);
  await expect(worm).toHaveAttribute('data-model-visible', 'true');
  await page.getByLabel('Sandworms (realtime)', { exact: true }).uncheck();
  await expect(worm).toHaveCount(0);
  await page.getByLabel('Sandworms (realtime)', { exact: true }).check();
  await expect(worm).toHaveAttribute('data-model-visible', 'true');
  await page.getByRole('button', { name: 'Fit map', exact: true }).click();
  await expect(worm).toHaveAttribute('data-model-visible', 'false');
  await expect(worm.locator('.realtime-symbol')).toBeVisible();
  expect(errors).toEqual([]);
});

test('base models render from the full map and vehicles appear up close with map tools', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /THREE.WebGLProgram|shader error/i.test(message.text()))
      errors.push(message.text());
  });
  let exports = 0;
  const pieces: { building_type: string; x: number; y: number; z: number; rotation: number }[] = [];
  for (const x of [-512, 0, 512])
    for (const y of [-512, 0, 512]) {
      pieces.push({ building_type: 'Atreides_Outpost_Foundation', x, y, z: 0, rotation: 0 });
      pieces.push({ building_type: 'Atreides_Outpost_Floor', x, y, z: 768, rotation: 0 });
    }
  for (const x of [-512, 0, 512])
    for (const y of [-768, 768])
      pieces.push({ building_type: 'Atreides_Outpost_Wall_01', x, y, z: 384, rotation: y > 0 ? 180 : 0 });
  for (const y of [-512, 0, 512])
    for (const x of [-768, 768])
      pieces.push({ building_type: 'Atreides_Outpost_Wall_01', x, y, z: 384, rotation: x > 0 ? 90 : -90 });
  await page.route('**/api/v2/map/realtime?*', (r) =>
    r.fulfill({ json: { ok: true, gen: 1, capturedAt: Date.now(), sources: [], markers: [] } }),
  );
  await page.route('**/api/v2/map?*', (r) =>
    r.fulfill({
      json: {
        ok: true,
        map: { width: 8192, height: 8192, minX: -457200, maxX: 355600, minY: -457200, maxY: 355600, flipY: false },
        markers: [
          { id: 'model-base', type: 'base', name: 'Atreides stronghold', x: 0, y: 0 },
          { id: 'restricted-base', type: 'base', name: 'Unavailable building', x: 50000, y: 0 },
          { id: 'thopter', type: 'vehicle', subtype: 'TransportOrnithopter', name: 'Transport', x: 5000, y: 0 },
        ],
      },
    }),
  );
  await page.route('**/api/bases/*/export', (r) => {
    exports++;
    return r.request().url().includes('restricted-base')
      ? r.fulfill({ status: 403, json: { error: 'You do not own this base' } })
      : r.fulfill({ json: { instances: pieces, placeables: [] } });
  });
  await page.goto('/map/hagga-basin');
  const scene = page.locator('[data-map-view="3d"]');
  await expect(scene).toHaveAttribute('data-scene-state', 'ready', { timeout: 30_000 });
  const base = page.getByRole('button', { name: 'Base: Atreides stronghold', exact: true });
  await expect(base).toHaveAttribute('data-model-state', 'ready', { timeout: 20_000 });
  await expect(base).toHaveAttribute('data-model-visible', 'true');
  await expect(base).toHaveAttribute('data-model-prominent', 'false');
  expect(exports).toBe(2);
  await page.getByLabel('Find on map').fill('Atreides');
  await page.getByRole('list', { name: 'Map search results' }).getByRole('button').click();
  await page.getByRole('button', { name: 'Fly to', exact: true }).click();
  await expect(base).toHaveAttribute('data-model-state', 'ready', { timeout: 20_000 });
  await expect(base).toHaveAttribute('data-model-visible', 'true');
  await expect(base).toHaveAttribute('data-model-prominent', 'true');
  await expect(page.locator('button.marker-base').filter({ hasText: 'Unavailable building' })).toHaveAttribute(
    'data-model-state',
    'unavailable',
  );
  const vehicle = page.getByRole('button', { name: 'Vehicle: Transport Ornithopter', exact: true });
  await expect(vehicle).toHaveAttribute('data-model-visible', 'true');
  await page.getByRole('button', { name: 'Close location details', exact: true }).click();
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.screenshot({ path: 'test-results/map-building-model.png', fullPage: true });
  const canvas = scene.locator('canvas'),
    box = await canvas.boundingBox();
  await page.mouse.click(box!.x + box!.width * 0.5, box!.y + box!.height * 0.5);
  await expect(page.getByRole('button', { name: 'Fly to', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close location details', exact: true }).click();
  await vehicle.click();
  await page.getByRole('button', { name: 'Fly to', exact: true }).click();
  await page.getByRole('button', { name: 'Close location details', exact: true }).click();
  await page.screenshot({ path: 'test-results/map-vehicle-model.png', fullPage: true });
  const exportCount = exports;
  const positionBeforeQuality = await vehicle.evaluate((el) => [el.style.left, el.style.top]);
  await page.getByLabel('Terrain detail').selectOption('high');
  await expect(scene).toHaveAttribute('data-render-quality', 'high');
  const detailedVehiclePosition = await vehicle.evaluate((el) => [el.style.left, el.style.top]);
  detailedVehiclePosition.forEach((value, i) =>
    expect(Math.abs(parseFloat(value) - parseFloat(positionBeforeQuality[i]))).toBeLessThan(3),
  );
  await page.screenshot({ path: 'test-results/map-high-detail.png', fullPage: true });
  await page.getByLabel('Terrain detail').selectOption('auto');
  await page.getByLabel('Terrain style').selectOption('atlas');
  await page.getByRole('button', { name: 'Contours', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Contours', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Terrain style').selectOption('relief');
  await page.getByRole('button', { name: 'Top down', exact: true }).click();
  await page.getByRole('button', { name: 'Face north', exact: true }).click();
  expect(exports).toBe(exportCount);
  await page.getByRole('button', { name: 'Fit map', exact: true }).click();
  await expect(base).toHaveAttribute('data-model-visible', 'true');
  await expect(base).toHaveAttribute('data-model-prominent', 'false');
  expect(exports).toBe(exportCount);
  await expect(scene.locator('[data-scale-label]')).toHaveText(/\d+(?:\.\d+)? (?:m|km)/);
  await page.getByRole('button', { name: 'Fullscreen', exact: true }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await page.evaluate(() => document.exitFullscreen());
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/map-model-mobile.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('spice fields, shipwrecks, and flour sand have terrain models that follow layer filters', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (/THREE.WebGLProgram|shader error|same key/i.test(message.text())) errors.push(message.text());
  });
  await page.route('**/api/v2/map/realtime?*', (route) =>
    route.fulfill({ json: { ok: true, gen: 1, sources: [], markers: [] } }),
  );
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 8192, height: 8192, minX: -457200, maxX: 355600, minY: -457200, maxY: 355600 },
        markers: [
          { id: 'active-spice', type: 'spice_active', subtype: 'large', name: 'Active spice field', x: 0, y: 0 },
          { id: 'possible-spice', type: 'spice', subtype: 'medium', name: 'Possible spice field', x: 50000, y: 0 },
          { id: 'wreck', type: 'poi', subtype: 'shipwreck', name: 'Derelict ship', x: 25000, y: 0 },
          { id: 'flour', type: 'flour_sand', name: 'Flour deposit', x: -25000, y: 0 },
        ],
      },
    }),
  );
  await page.goto('/map/hagga-basin');
  const scene = page.locator('[data-map-view="3d"]');
  await expect(scene).toHaveAttribute('data-scene-state', 'ready', { timeout: 30_000 });
  for (const [name, kind] of [
    ['Active spice field', 'spice-active'],
    ['Possible spice field', 'spice'],
    ['Derelict ship', 'shipwreck'],
    ['Flour deposit', 'flour-sand'],
  ]) {
    await page.getByLabel('Find on map').fill(name);
    await page.getByRole('list', { name: 'Map search results' }).getByRole('button').click();
    const marker = scene.locator(`[data-model-kind="${kind}"]`);
    await expect(marker).toHaveAttribute('data-model-state', 'ready');
    await expect(marker).toHaveAttribute('data-model-visible', 'true');
    await expect(marker).toHaveAttribute('data-model-prominent', 'true');
    await page.screenshot({ path: `test-results/map-world-${kind}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/map-world-mobile.png', fullPage: true });
  await page.getByRole('checkbox', { name: 'Flour Sand', exact: true }).uncheck();
  await expect(scene.locator('[data-model-kind="flour-sand"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Polar Sink draws its own map, ice shelf, regions and 1.6.0 markers', async ({ page }) => {
  let requested = '';
  await page.route('**/api/v2/map?*', (route) => {
    requested = new URL(route.request().url()).searchParams.get('map') ?? '';
    return route.fulfill({
      json: {
        ok: true,
        coriolisLayout: null,
        gridOverlay: null,
        map: {
          key: 'PolarCap',
          label: 'Polar Sink',
          image: '/maps/polar-sink.webp',
          iceShelfImage: '/maps/polar-sink-ice-shelf.webp',
          width: 4096,
          height: 4096,
          minX: -203200,
          maxX: 203200,
          minY: -203200,
          maxY: 203200,
          flipY: false,
        },
        markers: [
          { id: 'facility', type: 'poi', subtype: 'Dungeon', name: 'The Facility', x: 47566, y: 118407 },
          { id: 'cave', type: 'poi', subtype: 'PolarCave', name: 'Polar Cave', x: -60000, y: 20000 },
          { id: 'fire', type: 'poi', subtype: 'HeatSource', name: 'Heat Source', x: -167672, y: -29962 },
          { id: 'ice', type: 'ore', subtype: 'GlacialIce', name: 'Glacial Ice', x: 10000, y: -40000 },
          { id: 'odd', type: 'poi', subtype: 'FrozenShrine', name: 'Frozen Shrine', x: 0, y: 0 },
        ],
      },
    });
  });
  await page.goto('/map/polar-sink');
  await expect(page.getByRole('heading', { name: 'Polar Sink', exact: true }).first()).toBeVisible();
  expect(requested).toBe('PolarSink');
  // Polar Sink has no rendered terrain: no 3D toggle, and the 2D map is shown at once.
  await expect(page.getByRole('button', { name: '3D map', exact: true })).toHaveCount(0);
  const image = page.locator('img[data-map-image="polar-sink"]');
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(4096);
  const iceShelf = page.locator('img[data-map-layer="ice-shelf"]');
  await expect(iceShelf).toHaveCount(1);
  await expect(page.locator('svg[data-map-layer="regions"] text')).toHaveText([
    'Ice Cap',
    'Polar Tundra',
    "Shakkad's Concession",
  ]);
  await expect(page.locator('button.subtype-dungeon')).toHaveCSS('background-image', /dungeon\.webp/);
  await expect(page.locator('button.subtype-heatsource')).toHaveCSS('background-image', /heatsource\.webp/);
  // A sub-type no list names yet still gets its own legend row.
  await page.getByTitle("Expand POI's", { exact: true }).click();
  for (const label of ['Polar Cave', 'Dungeon', 'Heat Source', 'Frozen Shrine'])
    await expect(page.getByTitle(`Hide ${label}`, { exact: true })).toHaveCount(1);
  await page.screenshot({ path: 'test-results/map-polar-sink.png' });
  await page.getByRole('checkbox', { name: 'Ice Shelf', exact: true }).uncheck();
  await expect(iceShelf).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'Regions', exact: true }).uncheck();
  await expect(page.locator('svg[data-map-layer="regions"]')).toHaveCount(0);
});

test('Deep Desert terrain draws on phone GPUs without BC7 and reopens from its cached picture', async ({ page }) => {
  test.setTimeout(process.env.CI ? 120_000 : 90_000);
  // Phones lack the desktop texture compression formats: hide them from the renderer.
  await page.addInitScript(() => {
    const original = WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension = function (name: string) {
      if (name === 'EXT_texture_compression_bptc' || name === 'WEBGL_compressed_texture_s3tc') return null;
      return original.call(this, name);
    } as typeof original;
  });
  const mapConfig = {
    width: 8192,
    height: 8192,
    minX: -1268450,
    maxX: 1158400,
    minY: -1261434,
    maxY: 1165416,
    flipY: false,
    label: 'Deep Desert',
  };
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        coriolisLayout: 6,
        gridOverlay: createSectorGridOverlay('DeepDesert', mapConfig),
        map: mapConfig,
        markers: [],
      },
    }),
  );
  const assets: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/api/assets/terrain/') || path.startsWith('/maps/deep-desert/')) assets.push(path);
  });
  await page.goto('/map/deep-desert');
  const terrain = page.locator('[data-terrain-state]');
  await expect(terrain).toHaveAttribute('data-terrain-state', 'ready', { timeout: process.env.CI ? 60_000 : 40_000 });
  // The uncompressed detail textures replace the BC7 ones, and the full map tiles are never fetched.
  expect(assets).toContain('/api/assets/terrain/tex/det1.rgba.gz');
  expect(assets).not.toContain('/api/assets/terrain/v2/tex/det1.bin.gz');
  expect(assets.filter((path) => /\/maps\/deep-desert\/[01]-[01]\.webp$/.test(path))).toEqual([]);
  // The picture of this layout is stored once the browser is idle. Drawing it with CI's software WebGL can block the
  // page for well over 20 seconds on a busy runner, so the first read only returns after that.
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const cache = await caches.open('arrakis-terrain-snapshots-v1');
          return (await cache.keys()).map((request) => new URL(request.url).pathname.split('/').at(-1));
        }),
      { timeout: process.env.CI ? 60_000 : 20_000 },
    )
    .toEqual(['layout-6']);
  // Next visit: the cached picture shows before the live terrain is ready.
  await page.route('**/api/assets/terrain/v2/meshes.bin.gz*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 3_000));
    await route.continue();
  });
  await page.reload();
  await expect(page.locator('img[data-terrain-snapshot="6"]')).toBeVisible({ timeout: 10_000 });
  await expect(terrain).toHaveAttribute('data-terrain-state', 'ready', { timeout: process.env.CI ? 60_000 : 40_000 });
  await expect(page.locator('img[data-terrain-snapshot]')).toHaveCount(0);
});
