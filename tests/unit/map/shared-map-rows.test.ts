import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
import { readSharedMapRows } from '../../../src/features/map/server/load-map';
import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';

const reading = (key: string | undefined) => ({
  map: key ? { key, width: 1, height: 1 } : { width: 1, height: 1 },
  rows: [{ id: 'o1', type: 'ore', x: 1, y: 2 }],
});

beforeEach(() => {
  vi.resetAllMocks();
  resetSharedCacheForTests();
});

describe('shared map rows for background recorders (#122)', () => {
  it('reads the same shared marker reading the map pages use', async () => {
    mocks.request.mockResolvedValue(reading('HaggaBasin'));
    expect(await readSharedMapRows('HaggaBasin')).toEqual([{ id: 'o1', type: 'ore', x: 1, y: 2 }]);
    expect(await readSharedMapRows('HaggaBasin')).toHaveLength(1);
    expect(mocks.request).toHaveBeenCalledTimes(1);
    expect(mocks.request).toHaveBeenCalledWith('GET', '/api/map/markers?map=HaggaBasin');
  });

  it('accepts a reading without a map key but never rows filed under another map', async () => {
    mocks.request.mockResolvedValueOnce(reading(undefined));
    expect(await readSharedMapRows('DeepDesert')).toHaveLength(1);
    mocks.request.mockResolvedValueOnce(reading('HaggaBasin'));
    // An older Console answers Polar Sink with its default map: those rows are not Polar Sink's.
    expect(await readSharedMapRows('PolarSink')).toBeNull();
    expect(mocks.request).toHaveBeenLastCalledWith('GET', '/api/map/markers?map=PolarCap');
  });

  it('needs the Polar Sink key for Polar Sink rows', async () => {
    mocks.request.mockResolvedValueOnce(reading(undefined));
    expect(await readSharedMapRows('PolarSink')).toBeNull();
    resetSharedCacheForTests();
    mocks.request.mockResolvedValueOnce(reading('PolarCap'));
    expect(await readSharedMapRows('PolarSink')).toHaveLength(1);
  });
});
