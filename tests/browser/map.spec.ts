import { test, expect, expectAddress, afterHydration } from '../helpers/browser-test';
import { createSectorGridOverlay } from '../../src/features/map/utils/sector-grid';
import { fakeConsole } from '../helpers/fake-console-client';

// The map is a signed-in page: every test starts as its own member, with the fake Console's default map.
test.beforeEach(async ({ context }) => {
  const member = await fakeConsole.newMember('Cartographer', { guild: null });
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
});

test('Social Hub maps use the live map layout with Console markers and the verified position only', async ({
  page,
}) => {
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
    // Same layout as the live maps: Live map title row, Map view box, Search + Layers, zoom toolbar.
    await expect(page.locator('#main').getByRole('heading', { name: 'Live map', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Auto-refresh' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Fit map', exact: true })).toBeVisible();
    await expect(page.getByLabel('Search map')).toBeVisible();
    // Every map shares the Map view tab row; the sidebar has one Live map entry.
    await expect(
      page.getByRole('navigation', { name: 'Live maps' }).getByRole('link', { name, exact: true }),
    ).toHaveAttribute('aria-current', 'page');
    await expect(page.getByText('Your linked character is in this location.')).toHaveCount(0);
    await expect(page.getByText('1.25', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Open community map (external)' })).toHaveCount(0);
    if (name === 'Arrakeen') {
      await expect(page.getByRole('button', { name: 'Your approximate position', exact: true })).toBeVisible();
      const plaza = page.getByRole('button', { name: 'Locations: Central Plaza', exact: true });
      await expect(plaza).toBeVisible();
      // Contracts start hidden and can be switched on.
      const contract = page.getByRole('button', { name: 'Contracts: Atreides: Hawat: A New Cultist', exact: true });
      await expect(page.getByLabel('Contracts', { exact: true })).not.toBeChecked();
      await expect(contract).toHaveCount(0);
      await page.getByLabel('Contracts', { exact: true }).check();
      await expect(contract).toBeVisible();
      expect((await page.request.get('/maps/arrakeen-marker-atlas.webp')).status()).toBe(200);
      // A place the Console has no icon for keeps its hub atlas sprite; others use the Console's icon.
      await expect(plaza).toHaveCSS('background-image', /arrakeen-marker-atlas\.webp/);
      await expect(page.getByRole('button', { name: 'Locations: Guild Bank', exact: true })).toHaveClass(
        /subtype-bank/,
      );
      await page.getByLabel('Locations', { exact: true }).uncheck();
      await expect(plaza).toHaveCount(0);
      await page.getByLabel('Locations', { exact: true }).check();
      await page.getByLabel('Search map').fill('plaza');
      await expect(page.getByRole('button', { name: 'Locations: Guild Bank', exact: true })).toHaveCount(0);
      await plaza.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog', { name: 'Locations: Central Plaza', exact: true })).toContainText(
        'Arrakeen',
      );
      await page.getByLabel('Search map').fill('');
    } else {
      await expect(page.getByRole('button', { name: 'Locations: Guild Bank', exact: true })).toHaveClass(
        /subtype-bank/,
      );
      await expect(page.getByRole('button', { name: 'Services and trainers: Taxi Service', exact: true })).toHaveClass(
        /subtype-taxiservice/,
      );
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
  const marker = page.getByRole('button', { name: 'Your approximate position', exact: true });
  await expect(marker).toBeVisible();
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expect.poll(() => reads).toBe(2);
  await expect(marker).toBeVisible();
  const refreshed = page.waitForResponse(
    (response) => response.url().includes('/api/v2/map?') && response.status() === 200,
  );
  release!();
  await refreshed;
  await expect(marker).toBeVisible();
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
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
  const marker = page.getByRole('button', { name: 'Your approximate position', exact: true });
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
  // The Console's popup names the marker's position.
  const you = page.getByRole('button', { name: 'Player: You', exact: true });
  await you.hover();
  await expect(page.getByRole('dialog', { name: 'Player: You', exact: true })).toContainText('200, 250');
  await page.mouse.move(0, 0);
  await page.getByRole('button', { name: /^Realtime/ }).click();
  await you.hover();
  await expect(page.getByRole('dialog', { name: 'Player: You', exact: true })).toContainText('100, 100');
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
  await expect(page.getByRole('button', { name: 'Base: My base', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Realtime/ })).toHaveAttribute('aria-pressed', 'true');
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
  await expect(page.getByRole('button', { name: /^Realtime/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Sandworm: Desert worm', exact: true })).toBeVisible();
  unavailable = true;
  await expect(page.getByText('Realtime agent is unavailable.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sandworm: Desert worm', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Base: My base', exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // The Realtime switch sits beside Auto-refresh in the title row, like the Console's.
  const realtimeSwitch = page.getByRole('button', { name: /^Realtime/ });
  await realtimeSwitch.click();
  await expect(realtimeSwitch).toHaveAttribute('aria-pressed', 'false');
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
        coriolisSeed: '5',
        partitions: [{ id: 1, name: 'Sietch Abbir', ready: true, alive: true }],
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
  const mapPanel = page.locator('[data-map-panel]');
  await expect.poll(async () => (await mapPanel.boundingBox())?.width ?? 0).toBeGreaterThan(500);
  await expect.poll(async () => (await mapPanel.boundingBox())?.height ?? 0).toBeGreaterThan(400);
  // Like the Console's live map, every world layer is listed, with a count of 0 when the reading has none.
  await expect(page.getByRole('checkbox', { name: 'Player', exact: true })).toBeChecked();
  // The Console's Overview tiles: the partition's state and the Coriolis seed.
  const overview = page.getByRole('region', { name: 'Map view', exact: true });
  await expect(overview.getByText('Partition Status', { exact: true })).toBeVisible();
  await expect(overview.getByText('Coriolis Seed', { exact: true })).toBeVisible();
  await expect(overview.getByText('Ready', { exact: true })).toBeVisible();
  await expect(page.getByRole('timer', { name: 'Coriolis cycle countdown' })).toContainText('1d 01:');
  await expect(page.getByRole('checkbox', { name: 'Storage', exact: true })).not.toBeChecked();
  const possibleSpice = page.getByRole('checkbox', { name: 'Possible Spice Locations', exact: true });
  await possibleSpice.uncheck();
  await expect(page.locator('.live-map-marker.marker-spice')).toHaveCount(0);
  await possibleSpice.focus();
  await page.keyboard.press('Space');
  await expect(possibleSpice).toBeChecked();
  // The Console's spice pills: "?" on possible spice, LIVE on active fields.
  const pill = (selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((node) => getComputedStyle(node, '::after').content);
  await expect.poll(() => pill('.live-map-marker.marker-spice')).toBe('"?"');
  await expect.poll(() => pill('.live-map-marker.marker-spice_active')).toBe('"LIVE"');
  for (const category of ['Possible Spice Locations', 'Active Spice Fields']) {
    await expect(page.getByTitle(`Hide ${category}`, { exact: true })).toHaveCount(1);
  }
  for (const category of [
    'Storage',
    'Ores & Metals',
    'Scrap & Wrecks',
    'Plants & Fibers',
    'Fortress',
    'Hazard Zones',
    'Enemy Camp/Outpost',
  ]) {
    await expect(page.getByTitle(`Show ${category}`, { exact: true })).toHaveCount(1);
  }
  // A section header switches every layer in it; the search box narrows the markers.
  const spiceSection = page.getByRole('checkbox', { name: 'Spice & Resources', exact: true });
  await expect(spiceSection).toHaveJSProperty('indeterminate', true);
  await spiceSection.check();
  await expect(page.getByRole('checkbox', { name: 'Ores & Metals', exact: true })).toBeChecked();
  await spiceSection.uncheck();
  await expect(page.locator('.live-map-marker.marker-spice')).toHaveCount(0);
  await spiceSection.check();
  await page.getByLabel('Search map').fill('Active');
  await expect(page.locator('.live-map-marker.marker-spice')).toHaveCount(0);
  await expect(page.locator('.live-map-marker.marker-spice_active')).toHaveCount(1);
  await expect(page.getByText('matching markers')).toBeVisible();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.locator('.live-map-marker.marker-spice')).toHaveCount(1);
  await expect(page.getByRole('slider', { name: 'Zoom' })).toBeVisible();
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
  await expect(page.locator('.live-map-marker').first()).toBeVisible();
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expect(page.getByRole('img', { name: 'Hagga Basin' })).toBeVisible();
  await page.screenshot({ path: 'test-results/map-desktop.png', fullPage: true });
  await expectAddress(page, /\/map\/hagga-basin$/);
  await expect(page.getByRole('navigation', { name: 'Map', exact: true })).toHaveCount(0);
  await page.goto('/map/deep-desert');
  await expect(page.getByRole('checkbox', { name: 'Sector Grid', exact: true })).toBeChecked();
  await expect(page.getByTitle('Show Storage', { exact: true })).toHaveCount(1);
  await expectAddress(page, /\/map\/deep-desert$/);
  // Every map is the flat 2D map, as in the RedBlink Console: there is no 3D switch.
  await expect(page.getByRole('button', { name: '3D map', exact: true })).toHaveCount(0);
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
  // The Console's Live Map title row and Map View: map buttons, Overview tiles and the Auto-Refresh switch.
  await expect(page.getByRole('heading', { name: 'Live map', exact: true, level: 1 })).toBeVisible();
  const liveMaps = page.getByRole('navigation', { name: 'Live maps', exact: true });
  await expect(liveMaps.getByRole('link', { name: 'Polar Sink', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(liveMaps.getByRole('link')).toHaveCount(5);
  const view = page.getByRole('region', { name: 'Map view', exact: true });
  for (const tile of ['Visible', 'In bounds', 'Zoom'])
    await expect(view.getByText(tile, { exact: true })).toBeVisible();
  const autoRefresh = page.getByRole('button', { name: /^Auto-refresh/ });
  await expect(autoRefresh).toHaveAttribute('aria-pressed', 'true');
  await autoRefresh.click();
  await expect(autoRefresh).toHaveAttribute('aria-pressed', 'false');
  await autoRefresh.click();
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
  await expect(page.locator('.live-map-marker.subtype-dungeon')).toHaveCSS('background-image', /dungeon\.webp/);
  await expect(page.locator('.live-map-marker.subtype-heatsource')).toHaveCSS('background-image', /heatsource\.webp/);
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

test('Deep Desert terrain draws on phone GPUs without BC7 and reopens from its cached picture', async ({
  page,
  browserName,
}) => {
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
  // Playwright's WebKit runs every context as an ephemeral session whose Cache Storage is emptied by any navigation,
  // reload included (a page that stores one entry and reloads finds none), while Safari keeps it. So WebKit checks
  // that the picture is drawn and stored, and the reopening from it is checked on the other engines.
  if (browserName === 'webkit') return;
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

test('a point of interest opens the Console popup with what it yields and each item picture', async ({ page }) => {
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 1000, height: 1000, minX: 0, maxX: 1000, minY: 0, maxY: 1000 },
        markers: [
          { id: 'cave-1', type: 'poi', subtype: 'Cave', x: 500, y: 500, z: 0, name: 'Cave', yieldGroup: 'cave' },
        ],
        poiYields: { cave: [{ id: 'FremenComponent2', name: 'Micro-sandwich Fabric' }, { name: 'Basic Resources' }] },
      },
    }),
  );
  await page.goto('/map/hagga-basin');
  await page.getByRole('button', { name: "POI's: Cave", exact: true }).click();
  const popup = page.getByRole('dialog', { name: "POI's: Cave", exact: true });
  await expect(popup).toContainText('Found here');
  await expect(popup.getByText('Micro-sandwich Fabric')).toBeVisible();
  await expect(popup.locator('img[src="/items/FremenComponent2.png"]')).toBeVisible();
  // No Teleport on the member dashboard.
  await expect(popup.getByRole('button', { name: 'Teleport' })).toHaveCount(0);
  await popup.getByRole('button', { name: 'Close' }).click();
  await page.mouse.move(0, 0);
  await expect(popup).toHaveCount(0);
});

test('Deep Desert markers draw above the terrain canvas and the sector grid', async ({ page }) => {
  // Drawing the Deep Desert terrain with CI's software WebGL can block the page for well over 20 seconds.
  test.setTimeout(process.env.CI ? 120_000 : 60_000);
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
        markers: [
          { id: 'spice', type: 'spice', subtype: 'large', x: 0, y: 0, name: 'Possible spice' },
          { id: 'cave', type: 'poi', subtype: 'cave', x: 100000, y: 0, name: 'Cave' },
        ],
      },
    }),
  );
  await page.goto('/map/deep-desert');
  const spice = page.locator('.live-map-marker.marker-spice');
  await expect(spice).toBeVisible();
  const grid = page.locator('svg[data-sector-grid="deep-desert"]');
  await expect(grid).toBeVisible();
  // Let the terrain finish its first (blocking) draw before reading styles, so the reads do not wait behind it.
  await expect(page.locator('[data-terrain-state]')).toHaveAttribute('data-terrain-state', /^(ready|unavailable)$/, {
    timeout: process.env.CI ? 90_000 : 40_000,
  });
  const layer = (selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((node) => Number(getComputedStyle(node).zIndex) || 0);
  // Siblings in the map canvas: a marker must stack above the terrain canvas (1) and the sector grid (3).
  const gridZ = await layer('svg[data-sector-grid="deep-desert"]');
  for (const marker of ['.live-map-marker.marker-spice', '.live-map-marker.marker-poi']) {
    expect(await layer(marker)).toBeGreaterThan(gridZ);
  }
  const terrain = page.locator('canvas[data-terrain-resolution]');
  if (await terrain.count())
    expect(await layer('.live-map-marker.marker-spice')).toBeGreaterThan(
      await layer('canvas[data-terrain-resolution]'),
    );
});

test('sandworms glide between readings, trail their recent path and report their speed', async ({ page }) => {
  let reads = 0;
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 1000, height: 1000, minX: 0, maxX: 100_000, minY: 0, maxY: 100_000 },
        markers: [],
      },
    }),
  );
  await page.route('**/api/v2/map/realtime?*', (route) => {
    reads++;
    return route.fulfill({
      json: {
        ok: true,
        gen: reads,
        capturedAt: Date.now(),
        sources: [{ partition: 1, ready: true }],
        markers: [
          // About 40 m (4 map pixels) further east on every reading.
          {
            id: 'realtime:0:7',
            type: 'worm',
            name: 'Sandworm',
            x: 30_000 + reads * 4_000,
            y: 50_000,
            z: 0,
            partition: 1,
            realtime: true,
          },
        ],
      },
    });
  });
  await page.goto('/map/hagga-basin');
  const worm = page.getByRole('button', { name: 'Sandworm: Sandworm', exact: true });
  await expect(worm).toBeVisible();
  // A trail appears once the worm has moved, and stays under the markers.
  const trail = page.locator('[data-map-layer="worm-trails"] [data-worm-trail="realtime:0:7"]');
  await expect(trail).toHaveCount(1, { timeout: 10_000 });
  await expect.poll(() => trail.locator('line').count(), { timeout: 10_000 }).toBeGreaterThan(1);
  // Between readings the marker moves in small steps rather than one jump per reading.
  const lefts = new Set<string>();
  for (let sample = 0; sample < 12; sample++) {
    lefts.add(await worm.evaluate((element) => element.style.left));
    await page.waitForTimeout(150);
  }
  expect(lefts.size).toBeGreaterThan(3);
  // A moving worm never holds still for a hover check, so pin its popup with a click.
  await worm.click({ force: true });
  const popup = page.getByRole('dialog', { name: 'Sandworm: Sandworm', exact: true });
  await expect(popup).toContainText('Tracked path');
  await expect(popup).toContainText(/Speed\s*\d+ km\/h/, { timeout: 10_000 });
  await page.screenshot({ path: 'test-results/map-sandworm-trail.png' });
  // Hiding the worm layer hides its trail too.
  await page.getByLabel('Sandworms (realtime)', { exact: true }).uncheck();
  await expect(worm).toHaveCount(0);
  await expect(trail).toHaveCount(0);
});

test('the Deep Desert lists active spice fields by sector, richest first, and Hagga Basin does not', async ({
  page,
}) => {
  test.setTimeout(process.env.CI ? 120_000 : 60_000);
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
  const active = (id: string, subtype: string, sector: string) => ({
    id,
    type: 'spice_active',
    subtype,
    sector,
    x: 0,
    y: 0,
    name: `Active ${subtype} Spice`,
  });
  await page.route('**/api/v2/map?*', (route) => {
    const deepDesert = new URL(route.request().url()).searchParams.get('map') === 'DeepDesert';
    return route.fulfill({
      json: {
        ok: true,
        coriolisLayout: deepDesert ? 6 : null,
        gridOverlay: deepDesert ? createSectorGridOverlay('DeepDesert', mapConfig) : null,
        map: deepDesert
          ? mapConfig
          : { width: 1000, height: 1000, minX: 0, maxX: 1000, minY: 0, maxY: 1000, label: 'Hagga Basin' },
        markers: deepDesert
          ? [
              active('1', 'Small', 'B2'),
              active('2', 'Small', 'B2'),
              active('3', 'Large', 'F4'),
              active('4', 'Medium', 'F4'),
              active('5', 'Medium', 'A7'),
              { id: '6', type: 'spice', subtype: 'Large', sector: 'C3', x: 0, y: 0, name: 'Large Spice' },
            ]
          : [{ id: 'h', type: 'spice_active', subtype: 'Small', x: 400, y: 500, name: 'Active Small Spice' }],
      },
    });
  });
  await page.goto('/map/deep-desert');
  const panel = page.getByRole('region', { name: 'Spice by sector', exact: true });
  await expect(panel).toBeVisible();
  const rows = panel.locator('[data-spice-sector]');
  await expect(rows).toHaveCount(3);
  // Most Large fields first, then most fields; the possible-spice pool is not counted.
  expect(await rows.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-spice-sector')))).toEqual([
    'F4',
    'B2',
    'A7',
  ]);
  await expect(rows.first()).toHaveAttribute('data-rich', 'true');
  await expect(rows.first()).toContainText('1 Large');
  await expect(rows.first()).toContainText('1 Medium');
  await expect(rows.nth(1)).toContainText('2 Small');
  if (process.env.SPICE_SCREENSHOT)
    await page.locator('[data-map-workspace]').screenshot({ path: process.env.SPICE_SCREENSHOT });
  await page.goto('/map/hagga-basin');
  await expect(page.locator('.live-map-marker.marker-spice_active')).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Spice by sector', exact: true })).toHaveCount(0);
});

test('the spice panel shows a past wipe from the picker and returns to the live list (#123)', async ({ page }) => {
  test.setTimeout(process.env.CI ? 120_000 : 60_000);
  const current = Date.UTC(2030, 0, 8, 9);
  const past = Date.UTC(2026, 0, 6, 9);
  const asked: string[] = [];
  await page.route('**/api/v2/map/spice-history*', (route) => {
    const cycle = new URL(route.request().url()).searchParams.get('cycle');
    asked.push(cycle ?? 'list');
    const cycles = [
      { id: current, endsAt: new Date(current).toISOString(), current: true },
      { id: past, endsAt: new Date(past).toISOString(), current: false },
    ];
    return route.fulfill({
      json: {
        ok: true,
        cycles,
        cycle:
          cycle === String(past)
            ? {
                ...cycles[1],
                fields: 5,
                large: 3,
                lastRecordedAt: new Date(past - 60_000).toISOString(),
                sectors: [
                  { sector: 'H9', large: 2, medium: 0, small: 1, total: 3 },
                  { sector: 'D1', large: 1, medium: 1, small: 0, total: 2 },
                ],
              }
            : null,
      },
    });
  });
  await page.goto('/map/deep-desert');
  const panel = page.getByRole('region', { name: 'Spice by sector', exact: true });
  const picker = panel.getByRole('combobox', { name: 'Wipe' });
  await expect(picker).toHaveValue('live');
  await expect(picker.locator('option')).toHaveText(['Now (live)', 'This cycle so far', /^Cycle ending /]);
  await afterHydration(picker);
  await picker.selectOption(String(past));
  const recorded = panel.locator(`[data-spice-cycle="${past}"]`);
  await expect(recorded).toContainText('Fields: 5 · Large: 3');
  await expect(recorded.locator('[data-spice-sector]')).toHaveCount(2);
  await expect(recorded.locator('[data-spice-sector]').first()).toContainText('2 Large');
  await picker.selectOption('live');
  await expect(panel.locator('[data-spice-cycle]')).toHaveCount(0);
  // The list is read once, the current cycle once for the spawn estimate, and another cycle only when picked.
  expect(asked).toEqual(['list', String(current), String(past)]);
});

test('the player finder jumps to a player, follows them as they move and stops when they leave (#101)', async ({
  page,
}) => {
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 10000, height: 10000, minX: 0, maxX: 10000, minY: 0, maxY: 10000 },
        markers: [{ id: '6', type: 'player', x: 100, y: 100, z: 0, name: 'Me' }],
      },
    }),
  );
  let alia: { x: number; y: number } | null = { x: 6000, y: 6000 };
  let sharingUntil: string | null = null;
  let finderReads = 0;
  await page.route('**/api/v2/map/players?*', (route) => {
    finderReads += 1;
    return route.fulfill({
      json: {
        ok: true,
        data: {
          scope: 'guild',
          map: 'HaggaBasin',
          players: [
            { id: '6', name: 'Me', x: 100, y: 100, self: true },
            ...(alia ? [{ id: '7', name: 'Alia', ...alia, self: false }] : []),
          ],
          truncated: false,
          sharingUntil,
          canShare: true,
          observedAt: new Date().toISOString(),
        },
      },
    });
  });
  await page.route('**/api/v2/map/players/sharing', async (route) => {
    const body = route.request().postDataJSON() as { share: boolean };
    sharingUntil = body.share ? new Date(Date.now() + 12 * 3_600_000).toISOString() : null;
    await route.fulfill({ json: { ok: true, data: { sharingUntil } } });
  });
  await page.goto('/map/hagga-basin');

  // Nothing is read until the finder is opened.
  await expect(page.getByRole('button', { name: 'Player: Me', exact: true })).toBeVisible();
  expect(finderReads).toBe(0);
  await page.getByRole('button', { name: 'Find a player' }).click();
  await expect(page.getByText('Guild-mates who share their position, and you.')).toBeVisible();

  await page.getByLabel('Character name').fill('ali');
  await expect(page.getByRole('list', { name: 'Find a player' }).getByRole('button')).toHaveText(['Alia']);
  await page.getByRole('button', { name: 'Alia', exact: true }).click();
  const frame = page.getByRole('region', { name: 'Map', exact: true });
  // The jump scrolls the map so Alia's marker sits in the middle of the map frame.
  const alias = page.getByRole('button', { name: 'Player: Alia', exact: true });
  const offCentre = async () => {
    const [box, marker] = await Promise.all([frame.boundingBox(), alias.boundingBox()]);
    if (!box || !marker) return Infinity;
    return Math.hypot(
      marker.x + marker.width / 2 - (box.x + box.width / 2),
      marker.y + marker.height / 2 - (box.y + box.height / 2),
    );
  };
  await expect.poll(offCentre).toBeLessThan(40);
  const firstScroll = await frame.evaluate((element) => element.scrollLeft);
  expect(firstScroll).toBeGreaterThan(0);

  const follow = page.getByRole('switch', { name: /Follow Alia/ });
  await follow.click();
  await expect(follow).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('status').filter({ hasText: 'Following Alia' })).toBeAttached();

  // She moves: the next reading re-centres the map on her.
  alia = { x: 7000, y: 7000 };
  await expect
    .poll(() => frame.evaluate((element) => element.scrollLeft), { timeout: 15_000 })
    .toBeGreaterThan(firstScroll);
  await expect.poll(offCentre).toBeLessThan(40);

  // She logs out: following stops and says why.
  alia = null;
  await expect(
    page.getByText('Stopped following: the player left this map, logged out or stopped sharing.'),
  ).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole('switch', { name: /Follow/ })).toHaveCount(0);

  // The member's own guild sharing switch.
  const share = page.getByRole('switch', { name: 'Share my position with my guild' });
  await expect(share).toHaveAttribute('aria-checked', 'false');
  await share.click();
  await expect(share).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Sharing until')).toBeVisible();
});

test('the live map works from the keyboard: pan, zoom, step through markers in view, open and close (#108)', async ({
  page,
}) => {
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 4000, height: 4000, minX: 0, maxX: 4000, minY: 0, maxY: 4000 },
        markers: [
          { id: '6', type: 'player', x: 2000, y: 2000, z: 0, name: 'Me' },
          { id: 'b1', type: 'base', x: 2100, y: 1800, name: 'Sietch Home', owner_name: 'Me' },
          { id: 'p1', type: 'poi', subtype: 'cave', x: 1900, y: 2200, name: 'Hidden Cave' },
        ],
      },
    }),
  );
  await page.goto('/map/hagga-basin');
  const frame = page.getByRole('region', { name: 'Map', exact: true });
  await expect(page.getByRole('button', { name: 'Player: Me', exact: true })).toBeAttached();
  await expect(frame).toHaveAccessibleDescription(/Arrow keys pan/);

  // Markers are not separate Tab stops; the frame is.
  await frame.focus();
  await expect(frame).toBeFocused();

  // + zooms in around the middle of the frame, so the view stays on the same place.
  const zoomText = page.locator('[data-map-panel]').getByText(/% zoom/);
  const before = await zoomText.textContent();
  for (let press = 0; press < 12; press += 1) await page.keyboard.press('+');
  await expect(zoomText).not.toHaveText(before ?? '');
  const scroll = () => frame.evaluate((element) => ({ left: element.scrollLeft, top: element.scrollTop }));
  const zoomed = await scroll();
  expect(zoomed.left).toBeGreaterThan(0);

  // Arrows pan like dragging.
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await scroll()).left).toBeGreaterThan(zoomed.left);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(async () => (await scroll()).left).toBe(zoomed.left);

  // Tab steps through the markers in view in reading order: top row first, left to right.
  await page.keyboard.press('Tab');
  const base = page.getByRole('button', { name: 'Base: Sietch Home', exact: true });
  await expect(base).toBeFocused();
  // Focus previews the popup as hovering does.
  await expect(page.getByRole('dialog', { name: 'Base: Sietch Home', exact: true })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Player: Me', exact: true })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(base).toBeFocused();

  // Enter pins the popup; Escape closes it and keeps focus on the marker; Escape again returns to the map.
  await page.keyboard.press('Enter');
  await expect(base).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(base).toHaveAttribute('aria-expanded', 'false');
  await expect(base).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(frame).toBeFocused();

  // Tab past the last marker in view leaves the map: focus is never trapped.
  let presses = 0;
  while (presses < 10 && (await frame.evaluate((element) => element.contains(document.activeElement)))) {
    await page.keyboard.press('Tab');
    presses += 1;
  }
  // Three markers, then out.
  expect(presses).toBe(4);
});

test('saves a layer set, applies it in one click and keeps at most five (#144)', async ({ page }) => {
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 1000, height: 1000, minX: 0, maxX: 1000, minY: 0, maxY: 1000 },
        markers: [{ id: 'base', type: 'base', x: 200, y: 200, name: 'My base' }],
      },
    }),
  );
  await page.route('**/api/v2/map/realtime?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        gen: 1,
        capturedAt: Date.now(),
        sources: [{ partition: 1, ready: true }],
        markers: [{ id: 'npc', type: 'realtime_npc', name: 'Scout', x: 400, y: 400, partition: 1, realtime: true }],
      },
    }),
  );
  // The server keeps the sets per account; a small in-memory stand-in is enough to drive the card.
  let state: { revision: string | null; sets: Record<string, unknown>[] } = { revision: null, sets: [] };
  const saved: Record<string, unknown>[] = [];
  await page.route('**/api/v2/map/layer-sets', async (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: state });
    const body = route.request().postDataJSON() as Record<string, unknown>;
    saved.push(body);
    const id = `00000000-0000-4000-8000-${String(saved.length).padStart(12, '0')}`;
    state = {
      revision: id,
      sets: [
        ...state.sets,
        { id, name: body.name, map: body.map, disabled: body.disabled, savedAt: new Date().toISOString() },
      ],
    };
    return route.fulfill({ json: state });
  });
  await page.goto('/map/hagga-basin');
  const card = page.getByRole('region', { name: 'Saved layer sets' });
  await expect(card).toContainText('Save the layers you use most');
  const npcs = page.getByLabel('NPCs (realtime)', { exact: true });
  await expect(npcs).not.toBeChecked();
  await card.getByLabel('Name for the current layers').fill('Quiet desert');
  await card.getByRole('button', { name: 'Save set' }).click();
  await expect(card.getByRole('button', { name: 'Quiet desert', exact: true })).toBeVisible();
  expect(saved[0]).toMatchObject({ action: 'save', revision: null, name: 'Quiet desert', map: 'HaggaBasin' });
  expect((saved[0]!.disabled as Record<string, boolean>).realtime_npc).toBe(true);
  // Change the layers, then switch back with one click.
  await npcs.check();
  await expect(page.getByRole('button', { name: 'NPC: Scout', exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'Quiet desert', exact: true }).click();
  await expect(npcs).not.toBeChecked();
  await expect(page.getByRole('button', { name: 'NPC: Scout', exact: true })).toHaveCount(0);
  // Five sets fill the list: saving another is refused in the page before the server would refuse it.
  for (const name of ['Two', 'Three', 'Four', 'Five']) {
    await card.getByLabel('Name for the current layers').fill(name);
    await card.getByRole('button', { name: 'Save set' }).click();
    await expect(card.getByRole('button', { name, exact: true })).toBeVisible();
  }
  await card.getByLabel('Name for the current layers').fill('Six');
  await expect(card.getByRole('button', { name: 'Save set' })).toBeDisabled();
  await expect(card).toContainText('You have five saved sets.');
});

test('a member drops a pin with a note and shares a link that reopens it; only the author can remove it (#102)', async ({
  page,
  context,
}) => {
  await page.goto('/map/hagga-basin');
  const card = page.getByRole('region', { name: 'Shared pin' });
  const drop = card.getByRole('button', { name: 'Drop a pin' });
  await afterHydration(drop);
  await expect(drop).toBeEnabled();
  // Zoom in first so the link has a zoom of its own to restore.
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  const zoomShown = page.locator('[data-map-panel]').getByText(/^\d+%$/);
  const zoomBefore = await zoomShown.innerText();
  await drop.click();
  // The draft starts in the middle of the view and a click on the map moves it.
  await expect(page.getByText(/New pin · X/)).toBeVisible();
  const frame = page.getByRole('region', { name: 'Map', exact: true });
  const box = (await frame.boundingBox())!;
  await page.mouse.click(box.x + box.width / 3, box.y + box.height / 3);
  await expect(page.getByText(/New pin · X/)).toBeVisible();
  await card.getByLabel('Note').fill('Spice field, meet here at 20:00');
  await card.getByRole('button', { name: 'Create link' }).click();
  const link = card.getByLabel('Link to this pin');
  await expect(link).toHaveValue(/\/map\/hagga-basin\?share=[A-Za-z0-9_-]{22}$/);
  await expect(card.getByText('Spice field, meet here at 20:00')).toBeVisible();
  await expect(card.getByText(/Dropped by/)).toBeVisible();
  await expect(card.getByRole('button', { name: 'Remove pin' })).toBeVisible();
  const url = new URL(await link.inputValue());

  // Another member opens the link: same map, the pin and its note, but no Remove button.
  const other = await fakeConsole.newMember('Pin Visitor', { guild: null });
  await context.setExtraHTTPHeaders({ Cookie: other.cookie });
  await page.goto(`${url.pathname}${url.search}`);
  await expect(page.getByText(/Spice field, meet here at 20:00 · X/)).toBeVisible();
  const visitorCard = page.getByRole('region', { name: 'Shared pin' });
  await expect(visitorCard.getByText('Spice field, meet here at 20:00')).toBeVisible();
  await expect(visitorCard.getByRole('button', { name: 'Remove pin' })).toHaveCount(0);
  // Same zoom as when the pin was shared (the window size is unchanged).
  await expect(page.locator('[data-map-panel]').getByText(/^\d+%$/)).toHaveText(zoomBefore);
});

test('measures a route by clicking the map, reopens it from a link and clears it (#124)', async ({ page }) => {
  // A route link opens with its points: 3 km then 4 km at right angles, 7 km in all.
  await page.goto('/map/deep-desert?route=0,0~300000,0~300000,400000');
  const card = page.getByRole('region', { name: 'Measure distance' });
  await expect(card.getByRole('status')).toContainText('Total: 7 km · 3 points');
  await expect(card.getByRole('list', { name: 'Route legs' })).toContainText('1 → 2: 3 km');
  await expect(card.getByRole('list', { name: 'Route legs' })).toContainText('2 → 3: 4 km');
  // 7 km at the assumed 20 km/h on foot is 21 minutes.
  await expect(card.getByText('21 min')).toBeVisible();
  await expect(card.getByLabel('Link to this route')).toHaveValue(
    /\/map\/deep-desert\?route=0,0~300000,0~300000,400000$/,
  );
  await expect(page.locator('[data-map-layer="route"] circle')).toHaveCount(3);

  await card.getByRole('button', { name: 'Clear route' }).click();
  await expect(card.getByLabel('Link to this route')).toHaveCount(0);
  await expect(page.locator('[data-map-layer="route"]')).toHaveCount(0);

  // Measuring: clicks on the map add points; the centre button adds one from the keyboard.
  const start = card.getByRole('button', { name: 'Start measuring' });
  await afterHydration(start);
  await start.click();
  await expect(card.getByRole('button', { name: 'Stop measuring' })).toHaveAttribute('aria-pressed', 'true');
  const frame = page.getByRole('region', { name: 'Map', exact: true });
  const box = (await frame.boundingBox())!;
  await page.mouse.click(box.x + box.width / 3, box.y + box.height / 3);
  await page.mouse.click(box.x + (box.width * 2) / 3, box.y + box.height / 3);
  await card.getByRole('button', { name: 'Add point at centre' }).click();
  await expect(card.getByRole('status')).toContainText('3 points');
  await expect(page.locator('[data-map-layer="route"] circle')).toHaveCount(3);
  await expect(card.getByLabel('Link to this route')).toHaveValue(/\?route=-?\d+,-?\d+~-?\d+,-?\d+~-?\d+,-?\d+$/);
  await card.getByRole('button', { name: 'Remove last point' }).click();
  await expect(card.getByRole('status')).toContainText('2 points');
  // Stopping keeps the route; a click then pans instead of adding a point.
  await card.getByRole('button', { name: 'Stop measuring' }).click();
  await page.mouse.click(box.x + box.width / 2, box.y + (box.height * 2) / 3);
  await expect(card.getByRole('status')).toContainText('2 points');
});

test('a shared pin link that has expired or was removed says so', async ({ page }) => {
  await page.goto('/map/deep-desert?share=AAAAAAAAAAAAAAAAAAAAAA');
  await expect(page.getByRole('region', { name: 'Shared pin' }).getByRole('alert')).toContainText(
    'This pin has expired or was removed by its author.',
  );
});

test('warns while a sandworm moves toward your online character and clears when it turns away (#166)', async ({
  page,
}) => {
  test.slow();
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 1000, height: 1000, minX: 0, maxX: 200_000, minY: 0, maxY: 200_000 },
        markers: [{ id: '6', type: 'player', x: 50_000, y: 50_000, z: 0, name: 'Me', online: true }],
      },
    }),
  );
  let reads = 0;
  let approaching = true;
  let x = 100_000;
  await page.route('**/api/v2/map/realtime?*', (route) => {
    reads += 1;
    // 40 m a reading, toward the character (from 500 m) and later away again.
    x += approaching ? -4_000 : 4_000;
    return route.fulfill({
      json: {
        ok: true,
        gen: reads,
        capturedAt: Date.now(),
        sources: [{ partition: 1, ready: true }],
        markers: [
          { id: 'realtime:0:9', type: 'worm', name: 'Sandworm', x, y: 50_000, z: 0, partition: 1, realtime: true },
        ],
      },
    });
  });
  await page.goto('/map/hagga-basin');
  const warning = page.locator('[data-worm-warning]');
  await expect(warning).toBeVisible({ timeout: 15_000 });
  await expect(warning).toContainText('Sandworm moving toward you');
  await expect(warning).toContainText(/\d+ m/);
  approaching = false;
  await expect(warning).toHaveCount(0, { timeout: 30_000 });
});

test('shows no sandworm warning while your character is offline (#166)', async ({ page }) => {
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 1000, height: 1000, minX: 0, maxX: 200_000, minY: 0, maxY: 200_000 },
        markers: [{ id: '6', type: 'player', x: 50_000, y: 50_000, z: 0, name: 'Me', online: false }],
      },
    }),
  );
  let x = 100_000;
  let reads = 0;
  await page.route('**/api/v2/map/realtime?*', (route) => {
    reads += 1;
    x -= 4_000;
    return route.fulfill({
      json: {
        ok: true,
        gen: reads,
        capturedAt: Date.now(),
        sources: [{ partition: 1, ready: true }],
        markers: [
          { id: 'realtime:0:9', type: 'worm', name: 'Sandworm', x, y: 50_000, z: 0, partition: 1, realtime: true },
        ],
      },
    });
  });
  await page.goto('/map/hagga-basin');
  await expect.poll(() => reads, { timeout: 15_000 }).toBeGreaterThan(3);
  await expect(page.locator('[data-worm-warning]')).toHaveCount(0);
});

test('lists your own vehicles on the map with fuel and when they were seen, and nobody else’s (#165)', async ({
  page,
}) => {
  await page.route('**/api/v2/map?*', (route) =>
    route.fulfill({
      json: {
        ok: true,
        map: { width: 1000, height: 1000, minX: 0, maxX: 10_000, minY: 0, maxY: 10_000 },
        markers: [],
      },
    }),
  );
  let fleetReads = 0;
  await page.route('**/api/v2/vehicles/fleet', (route) => {
    fleetReads += 1;
    const base = {
      conditionPercent: 80,
      conditionEstimated: false,
      components: [],
      componentsLimited: false,
      storedAt: null,
      region: null,
      sector: null,
    };
    return route.fulfill({
      json: {
        observedAt: '2027-04-10T12:00:00.000Z',
        excluded: 0,
        limited: false,
        vehicles: [
          {
            ...base,
            id: '11',
            name: 'Left behind bike',
            type: 'Sandbike',
            relationship: 'owner',
            fuelPercent: 35,
            lifecycle: 'deployed',
            map: 'Survival_1',
            position: { x: 4000, y: 4000 },
          },
          {
            ...base,
            id: '12',
            name: 'Friend thopter',
            type: 'Ornithopter',
            relationship: 'co-owner',
            fuelPercent: 90,
            lifecycle: 'deployed',
            map: 'Survival_1',
            position: { x: 5000, y: 5000 },
          },
          {
            ...base,
            id: '13',
            name: 'Garage buggy',
            type: 'Buggy',
            relationship: 'owner',
            fuelPercent: null,
            lifecycle: 'stored-backup',
            map: null,
            position: null,
          },
        ],
      },
    });
  });
  await page.goto('/map/hagga-basin');
  await expect(page.getByRole('button', { name: 'Where are my vehicles' })).toBeVisible();
  // Nothing is read until the card opens.
  expect(fleetReads).toBe(0);
  await page.getByRole('button', { name: 'Where are my vehicles' }).click();
  const card = page.locator('[data-my-vehicles]');
  await expect(card.getByRole('button', { name: /Left behind bike/ })).toContainText('Fuel: 35%');
  await expect(card.getByRole('button', { name: /Left behind bike/ })).toContainText('Seen');
  await expect(card).not.toContainText('Friend thopter');
  await expect(card).toContainText('Stored or in transit (no position): 1');
  await expect(page.getByRole('button', { name: 'Vehicle: Left behind bike', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vehicle: Friend thopter', exact: true })).toHaveCount(0);
  // The marker's popup names you as the owner and says when its position was seen.
  await page.getByRole('button', { name: 'Vehicle: Left behind bike', exact: true }).hover();
  const popup = page.getByRole('dialog', { name: 'Vehicle: Left behind bike', exact: true });
  await expect(popup).toContainText('You');
  await expect(popup).toContainText('Fuel');
  await expect(popup).toContainText('35%');
  await expect(popup).toContainText('Position seen');
  await page.mouse.move(0, 0);
  // Closing the card takes the markers away again.
  await page.getByRole('button', { name: 'Where are my vehicles' }).click();
  await expect(page.getByRole('button', { name: 'Vehicle: Left behind bike', exact: true })).toHaveCount(0);
});

test('the guild territory layer shades each guild’s areas with its name and turns on and off (#164)', async ({
  page,
}) => {
  let territoryReads = 0;
  await page.route('**/api/v2/map/territory?*', (route) => {
    territoryReads += 1;
    return route.fulfill({
      json: {
        ok: true,
        territory: {
          map: 'HaggaBasin',
          observedAt: '2027-04-10T12:00:00.000Z',
          partial: false,
          areas: [
            { area: 'region:3', holder: { id: 'g1', name: 'House Atreides' } },
            { area: 'region:11', holder: null },
          ],
        },
      },
    });
  });
  await page.goto('/map/hagga-basin');
  const toggle = page.getByRole('checkbox', { name: 'Guild territory', exact: true });
  // Off until a member asks for it, and nothing is read before that.
  await expect(toggle).not.toBeChecked();
  expect(territoryReads).toBe(0);
  await toggle.check();
  const layer = page.locator('svg[data-map-layer="territory"]');
  await expect(layer.locator('g[data-territory-area="region:3"] text')).toHaveText('House Atreides');
  await expect(layer.locator('g[data-territory-area="region:11"] text')).toHaveText('Contested');
  // The same facts for screen readers, by region name.
  await expect(page.getByRole('list', { name: 'Guild territory' }).getByRole('listitem')).toHaveText([
    'Hagga Rift: House Atreides',
    'Sheol: Contested',
  ]);
  expect(territoryReads).toBe(1);
  await toggle.uncheck();
  await expect(layer).toHaveCount(0);
});

test('the resource heatmap shades each switched-on resource type and reads only when asked (#122)', async ({
  page,
}) => {
  let reads = 0;
  await page.route('**/api/v2/map/heatmap?*', (route) => {
    reads += 1;
    return route.fulfill({
      json: {
        ok: true,
        heatmap: {
          map: 'HaggaBasin',
          cellSize: 50000,
          days: 28,
          samples: 10,
          from: '2027-01-14',
          to: '2027-02-10',
          types: {
            spice_active: [],
            flour_sand: [],
            ore: [
              [0, 0, 8],
              [1, 0, 2],
            ],
            scrap: [],
            flora: [[-2, 3, 5]],
          },
        },
      },
    });
  });
  await page.goto('/map/hagga-basin');
  const ore = page.getByRole('checkbox', { name: 'Ores & metals heatmap', exact: true });
  const plants = page.getByRole('checkbox', { name: 'Plants & fibers heatmap', exact: true });
  // Off until a member asks for it, and nothing is read before that.
  await expect(ore).not.toBeChecked();
  await expect(plants).not.toBeChecked();
  expect(reads).toBe(0);
  await afterHydration(ore);
  await ore.check();
  const layer = page.locator('svg[data-map-layer="heatmap"]');
  await expect(layer.locator('g[data-heatmap-type="ore"] rect')).toHaveCount(2);
  await expect(layer.locator('g[data-heatmap-type="flora"]')).toHaveCount(0);
  // The busiest cell is the most opaque.
  const opacities = await layer
    .locator('g[data-heatmap-type="ore"] rect')
    .evaluateAll((rects) => rects.map((rect) => Number(rect.getAttribute('fill-opacity'))));
  expect(opacities[0]).toBeGreaterThan(opacities[1]);
  await expect(page.getByRole('list', { name: 'Resource heatmap' }).getByRole('listitem')).toHaveText([
    'Ores & metals heatmap: Areas 2 · Busiest area 80%',
  ]);
  // A second type uses the same answer.
  await plants.check();
  await expect(layer.locator('g[data-heatmap-type="flora"] rect')).toHaveCount(1);
  expect(reads).toBe(1);
  await ore.uncheck();
  await plants.uncheck();
  await expect(layer).toHaveCount(0);
});

test('map images arrive in the smallest format the browser asks for and are kept between visits (#136)', async ({
  page,
}) => {
  const hubResponse = page.waitForResponse((res) => new URL(res.url()).pathname === '/maps/arrakeen.png');
  await page.goto('/map/arrakeen');
  const hub = await hubResponse;
  const rev = new URL(hub.url()).searchParams.get('v');
  expect(rev, 'the Arrakeen hub image carries the map asset hash').toBeTruthy();
  const accept = (await hub.request().allHeaders())['accept'] ?? '';
  expect(hub.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
  expect(hub.headers()['vary']).toBe('Accept');
  if (/image\/webp/.test(accept)) expect(hub.headers()['content-type']).toBe('image/webp');
  await expect
    .poll(() =>
      page.evaluate(() => [...document.images].find((img) => img.src.includes('/maps/arrakeen.png'))?.naturalWidth),
    )
    .toBe(1200);

  // A real <img> load, so the browser sends its own image Accept header through the /maps rewrite.
  const tileResponse = page.waitForResponse((res) => new URL(res.url()).pathname === '/maps/deep-desert/0-0.webp');
  await page.evaluate((url) => {
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    img.hidden = true;
    img.dataset.probe = 'tile';
    document.body.append(img);
  }, `/maps/deep-desert/0-0.webp?v=${rev}`);
  const tile = await tileResponse;
  expect(tile.status()).toBe(200);
  expect(tile.headers()['vary']).toBe('Accept');
  expect(tile.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
  if (/image\/avif/.test(accept)) {
    expect(tile.headers()['content-type']).toBe('image/avif');
    expect(Number(tile.headers()['content-length'])).toBeLessThan(1024 * 1024);
  } else {
    expect(tile.headers()['content-type']).toBe('image/webp');
  }
  await expect
    .poll(() => page.evaluate(() => document.querySelector<HTMLImageElement>('img[data-probe="tile"]')?.naturalWidth))
    .toBe(4096);
});
