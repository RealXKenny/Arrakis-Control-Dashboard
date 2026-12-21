import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

const mocks = vi.hoisted(() => ({ linked: vi.fn(), request: vi.fn(), env: vi.fn() }));
vi.mock('../../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: mocks.linked }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: mocks.env }));
vi.mock('../../../src/lib/logger', () => ({
  logger: { error: vi.fn(), warn: vi.fn() },
  createLogger: () => ({ debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
import { loadMapData } from '../../../src/features/map/server/load-map';
import { isVehicleOnMap } from '../../../src/features/map/server/vehicles';
import { POLAR_SINK_CONFIG, POLAR_SINK_REGIONS } from '../../../src/features/map/polar-sink';
import { CONSOLE_MAP_KEYS, MAP_PATHS, isLiveMapName, resolveMapName } from '../../../src/features/map/maps';
import { worldToMapPoint } from '../../../src/features/map/utils/coordinates';
import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';

const session = { guildId: 'guild', user: { id: 'account' }, roleIds: [], expiresAt: 1 } as DashboardSession;

function consoleReplies(markers: unknown) {
  mocks.request.mockImplementation(async (_method: string, path: string) => {
    if (path.startsWith('/api/map/markers')) return markers;
    if (path === '/api/vehicles')
      return {
        rows: [
          { id: 'v-polar', map: 'PolarCap_1', x: 1000, y: 2000, owner_id: 6, subtype: 'Tank' },
          { id: 'v-hagga', map: 'HaggaBasin', x: 1000, y: 2000, owner_id: 6 },
          { id: 'v-unknown', x: 1000, y: 2000, owner_id: 6 },
        ],
      };
    if (path === '/api/players/online') return { rows: [] };
    return { rows: [] };
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  resetSharedCacheForTests();
  mocks.linked.mockResolvedValue({ linked: true, pawnId: 6, controllerId: 9, character_name: 'Paul' });
  mocks.env.mockReturnValue({ DUNE_API_URL: 'https://console.test' });
});

describe('Polar Sink live map', () => {
  it('is a live map with its own page and Console key', () => {
    expect(isLiveMapName('PolarSink')).toBe(true);
    expect(isLiveMapName('Arrakeen')).toBe(false);
    expect(MAP_PATHS.PolarSink).toBe('/map/polar-sink');
    expect(resolveMapName('PolarSink')).toBe('PolarSink');
    expect(CONSOLE_MAP_KEYS.PolarSink).toBe('PolarCap');
  });

  it('keeps every region and its label inside the map square', () => {
    expect(POLAR_SINK_REGIONS.map((region) => region.name)).toEqual([
      'Ice Cap',
      'Polar Tundra',
      "Shakkad's Concession",
    ]);
    for (const region of POLAR_SINK_REGIONS) {
      const label = worldToMapPoint({ x: region.label[0], y: region.label[1] }, POLAR_SINK_CONFIG);
      expect(label?.inBounds).toBe(true);
      for (const [x, y] of region.points) {
        // Region splines may reach a little past the extents, never far.
        expect(Math.abs(x)).toBeLessThan(POLAR_SINK_CONFIG.maxX * 1.1);
        expect(Math.abs(y)).toBeLessThan(POLAR_SINK_CONFIG.maxY * 1.1);
      }
    }
  });

  it('asks the Console for PolarCap and draws it with the dashboard bounds', async () => {
    consoleReplies({
      map: { key: 'PolarCap', image: 'https://elsewhere.test/x.webp', minX: -1, maxX: 1, minY: -1, maxY: 1 },
      rows: [{ id: 'cave-1', type: 'poi', subtype: 'PolarCave', x: 0, y: 0 }],
    });
    const result = await loadMapData(session, 'PolarSink');
    expect(result.status).toBe(200);
    expect(mocks.request).toHaveBeenCalledWith('GET', '/api/map/markers?map=PolarCap');
    expect(result.body.map).toEqual({ ...POLAR_SINK_CONFIG });
    const ids = (result.body.markers as { id: string }[]).map((marker) => marker.id);
    expect(ids).toContain('cave-1');
    // Hagga Basin shares Polar Sink's coordinate range: only vehicles that say they are on Polar Sink are drawn.
    expect(ids).toContain('v-polar');
    expect(ids).not.toContain('v-hagga');
    expect(ids).not.toContain('v-unknown');
    expect(result.body.gridOverlay).toBeNull();
  });

  it('refuses an older Console that answers with its default map', async () => {
    consoleReplies({ map: { key: 'HaggaBasin', minX: -456752, maxX: 354547, minY: -450630, maxY: 353821 }, rows: [] });
    const result = await loadMapData(session, 'PolarSink');
    expect(result.status).toBe(503);
    expect(result.body).toMatchObject({ ok: false, map: null, markers: [] });
  });
});

describe('vehicle map filter', () => {
  it('matches Console and instance map names', () => {
    expect(isVehicleOnMap({ map: 'Survival_1' }, 'HaggaBasin')).toBe(true);
    expect(isVehicleOnMap({ map: 'DeepDesert_1' }, 'DeepDesert')).toBe(true);
    expect(isVehicleOnMap({ map: 'DeepDesert' }, 'HaggaBasin')).toBe(false);
    expect(isVehicleOnMap({ map: 'PolarCap_1' }, 'PolarSink')).toBe(true);
    expect(isVehicleOnMap({ map: 'PolarCap_1' }, 'HaggaBasin')).toBe(false);
    // Rows without a map keep the previous behaviour on the two original maps.
    expect(isVehicleOnMap({}, 'HaggaBasin')).toBe(true);
    expect(isVehicleOnMap({}, 'PolarSink')).toBe(false);
    expect(isVehicleOnMap({ map: 'PolarCap_1' }, 'Arrakeen')).toBe(false);
  });
});
