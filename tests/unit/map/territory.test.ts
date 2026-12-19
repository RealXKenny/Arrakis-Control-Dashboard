import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }),
}));

import { HAGGA_BASIN_REGIONS } from '../../../src/features/map/hagga-regions';
import {
  pointInPolygon,
  summarizeTerritory,
  territoryAreaFor,
  territoryHues,
  territoryMapOf,
} from '../../../src/features/map/territory';
import {
  crawlTerritory,
  parseOwnedBasePositions,
  parseStoredTerritory,
} from '../../../src/features/map/server/territory';
import { deepDesertSectorBounds } from '../../../src/features/map/utils/sector-grid';

const rift = HAGGA_BASIN_REGIONS.find((region) => region.name === 'Hagga Rift')!;
const sheol = HAGGA_BASIN_REGIONS.find((region) => region.name === 'Sheol')!;
const c4 = deepDesertSectorBounds('C4')!;
const inC4 = { x: (c4.minX + c4.maxX) / 2, y: (c4.minY + c4.maxY) / 2 };
const atreides = { id: 'g1', name: 'House Atreides' };
const harkonnen = { id: 'g2', name: 'House Harkonnen' };

describe('guild territory model (#164)', () => {
  it('maps Console map names and world positions to areas', () => {
    expect(territoryMapOf('Survival_1')).toBe('HaggaBasin');
    expect(territoryMapOf('DeepDesert_1')).toBe('DeepDesert');
    expect(territoryMapOf('PolarCap')).toBeNull();
    expect(
      pointInPolygon(1, 1, [
        [0, 0],
        [2, 0],
        [2, 2],
        [0, 2],
      ]),
    ).toBe(true);
    expect(
      pointInPolygon(3, 1, [
        [0, 0],
        [2, 0],
        [2, 2],
        [0, 2],
      ]),
    ).toBe(false);
    expect(territoryAreaFor('DeepDesert', inC4.x, inC4.y)).toBe('C4');
    expect(territoryAreaFor('HaggaBasin', rift.label[0], rift.label[1])).toBe(`region:${rift.areaId}`);
    expect(territoryAreaFor('DeepDesert', 9e9, 9e9)).toBeNull();
    expect(deepDesertSectorBounds('J1')).toBeNull();
  });

  it('gives each area to the guild with the most bases and marks a tie contested', () => {
    const maps = summarizeTerritory([
      { guild: atreides, map: 'HaggaBasin', x: rift.label[0], y: rift.label[1] },
      { guild: atreides, map: 'HaggaBasin', x: rift.label[0], y: rift.label[1] },
      { guild: harkonnen, map: 'HaggaBasin', x: rift.label[0], y: rift.label[1] },
      { guild: atreides, map: 'HaggaBasin', x: sheol.label[0], y: sheol.label[1] },
      { guild: harkonnen, map: 'HaggaBasin', x: sheol.label[0], y: sheol.label[1] },
      { guild: harkonnen, map: 'DeepDesert', x: inC4.x, y: inC4.y },
      // Outside the grid: ignored.
      { guild: harkonnen, map: 'DeepDesert', x: 9e9, y: 9e9 },
    ]);
    expect(maps.HaggaBasin).toEqual(
      expect.arrayContaining([
        { area: `region:${rift.areaId}`, holder: atreides },
        { area: `region:${sheol.areaId}`, holder: null },
      ]),
    );
    expect(maps.HaggaBasin).toHaveLength(2);
    expect(maps.DeepDesert).toEqual([{ area: 'C4', holder: harkonnen }]);
  });

  it('gives every holding guild its own colour', () => {
    const hues = territoryHues([
      { area: 'C4', holder: atreides },
      { area: 'C5', holder: harkonnen },
      { area: 'C6', holder: atreides },
      { area: 'C7', holder: null },
    ]);
    expect(hues.size).toBe(2);
    expect(hues.get('g1')).not.toBe(hues.get('g2'));
  });
});

describe('guild territory crawl (#164)', () => {
  beforeEach(() => {
    mocks.request.mockReset();
  });

  const fakeConsole =
    (bases: Record<string, unknown>, rosters: Record<string, unknown> = {}) =>
    (_method: string, path: string) => {
      if (path === '/api/guilds')
        return Promise.resolve({
          rows: [
            { guild_id: 'g1', guild_name: 'House Atreides' },
            { guild_id: 'g2', guild_name: 'House Harkonnen' },
          ],
        });
      const roster = /^\/api\/guilds\/(g\d)\/members$/.exec(path);
      if (roster) {
        const value =
          rosters[roster[1]!] ??
          (roster[1] === 'g1' ? { rows: [{ player_id: 'p1' }, { player_id: 'p2' }] } : { rows: [{ player_id: 'p3' }] });
        return value instanceof Error ? Promise.reject(value) : Promise.resolve(value);
      }
      const player = /^\/api\/players\/(p\d)\/bases$/.exec(path);
      if (player) {
        const value = bases[player[1]!] ?? { rows: [] };
        return value instanceof Error ? Promise.reject(value) : Promise.resolve(value);
      }
      return Promise.reject(new Error(`unexpected ${path}`));
    };

  it('joins rosters with owned bases and stores only areas and guilds', async () => {
    mocks.request.mockImplementation(
      fakeConsole({
        p1: {
          rows: [
            { relationship: 'Owner', map: 'DeepDesert_1', x: inC4.x, y: inC4.y, base_id: 1 },
            // Co-owned: counted for its owner, not here.
            { relationship: 'Co-owner', map: 'DeepDesert_1', x: inC4.x, y: inC4.y },
          ],
        },
        p3: { rows: [{ map: 'Survival_1', x: rift.label[0], y: rift.label[1], name: 'Secret base' }] },
      }),
    );
    const reading = await crawlTerritory({ request: mocks.request });
    expect(reading.maps.DeepDesert).toEqual([{ area: 'C4', holder: atreides }]);
    expect(reading.maps.HaggaBasin).toEqual([{ area: `region:${rift.areaId}`, holder: harkonnen }]);
    expect(reading).toMatchObject({ guilds: 2, members: 3, unreadable: 0, truncated: false });
    // Only the owner filter is asked for, and nothing identifying a base or player is kept.
    expect(mocks.request).toHaveBeenCalledWith(
      'GET',
      '/api/players/p1/bases',
      expect.objectContaining({ query: { access: 'owner' } }),
    );
    expect(JSON.stringify(reading)).not.toMatch(/p1|Secret base|base_id/);
    expect(parseStoredTerritory(JSON.parse(JSON.stringify(reading)))).toEqual(reading);
  });

  it('refuses a reading when too many rosters or members cannot be read', async () => {
    mocks.request.mockImplementation(fakeConsole({}, { g1: new Error('down') }));
    await expect(crawlTerritory({ request: mocks.request })).rejects.toThrow(/rosters/);
    mocks.request.mockImplementation(fakeConsole({ p1: new Error('down'), p2: { nope: true } }));
    await expect(crawlTerritory({ request: mocks.request })).rejects.toThrow(/members/);
  });

  it('parses owned base rows and rejects bad stored readings', () => {
    expect(parseOwnedBasePositions({ supported: false })).toEqual([]);
    expect(parseOwnedBasePositions({})).toBeNull();
    expect(
      parseOwnedBasePositions({
        rows: [
          { map: 'PolarCap', x: 1, y: 1 },
          { map: 'Survival_1', x: 'a' },
        ],
      }),
    ).toEqual([]);
    const good = { maps: { HaggaBasin: [], DeepDesert: [] }, guilds: 0, members: 0, unreadable: 0, truncated: false };
    expect(parseStoredTerritory(good)).toEqual(good);
    expect(() =>
      parseStoredTerritory({ ...good, maps: { ...good.maps, DeepDesert: [{ area: 'Z9', holder: null }] } }),
    ).toThrow();
    expect(() =>
      parseStoredTerritory({
        ...good,
        maps: { ...good.maps, DeepDesert: [{ area: 'C4', holder: { id: 'a b', name: 'x' } }] },
      }),
    ).toThrow();
  });
});
