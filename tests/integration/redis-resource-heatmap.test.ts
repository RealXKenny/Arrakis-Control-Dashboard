import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/map/server/heatmap');

const NOW = Date.UTC(2027, 1, 10, 12);
const DAY = 86_400_000;
const row = (type: string, x: number, y: number) => ({ type, x, y });

beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/map/server/heatmap');
});
beforeEach(async () => {
  await direct.flushdb();
  store.resetHeatmapForTests();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('resource heatmap in Redis (#122)', () => {
  it('counts readings and sightings per map and day with a four-week expiry', async () => {
    await store.recordHeatmapReading(
      'DeepDesert',
      [row('ore', 10, 10), row('ore', 20, 20), row('flora', 60_000, 0)],
      NOW,
    );
    await store.recordHeatmapReading('DeepDesert', [row('ore', 10, 10)], NOW + 600_000);
    await store.recordHeatmapReading('DeepDesert', [], NOW - DAY);
    const key = 'arrakis:resource-heatmap:v1:DeepDesert:2027-02-10';
    expect(await direct.hgetall(key)).toEqual({ '@samples': '2', 'ore|0,0': '2', 'flora|1,0': '1' });
    expect(await direct.pttl(key)).toBeGreaterThan(28 * DAY);
    const view = await store.readHeatmap('DeepDesert', NOW + 600_000);
    expect(view.samples).toBe(3);
    expect(view.types.ore).toEqual([[0, 0, 2]]);
    expect(view.types.flora).toEqual([[1, 0, 1]]);
    expect((await store.readHeatmap('HaggaBasin', NOW)).samples).toBe(0);
  });

  it('serves a five-minute copy, then the new readings', async () => {
    await store.recordHeatmapReading('HaggaBasin', [row('scrap', 1, 1)], NOW);
    expect((await store.readHeatmap('HaggaBasin', NOW)).samples).toBe(1);
    await store.recordHeatmapReading('HaggaBasin', [row('scrap', 1, 1)], NOW + 60_000);
    expect((await store.readHeatmap('HaggaBasin', NOW + 60_000)).samples).toBe(1);
    expect((await store.readHeatmap('HaggaBasin', NOW + 6 * 60_000)).samples).toBe(2);
  });
});
