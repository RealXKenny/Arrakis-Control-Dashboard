import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/map/server/spice-history');

const WEEK = 7 * 86_400_000;
const NOW = Date.UTC(2027, 1, 1, 12);
const at = (cycle: number) => NOW + cycle * WEEK;
const end = (cycle: number) => new Date(at(cycle) + 3_600_000).toISOString();
const field = (id: string, sector: string, size: 'small' | 'medium' | 'large') => ({ id, sector, size });

beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/map/server/spice-history');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('Deep Desert spice history in Redis (#123)', () => {
  it('records each field once per cycle with its first-seen time and an expiry', async () => {
    const first = await store.recordSpiceFields([field('f1', 'B2', 'large')], end(0), at(0));
    await store.recordSpiceFields([field('f1', 'B2', 'small'), field('f2', 'C3', 'medium')], end(0), at(0) + 300_000);
    const key = `arrakis:{spice-history}:cycle:${first.cycle}`;
    expect(await direct.hget(key, 'f1')).toBe(`B2|large|${at(0)}`);
    expect(await direct.hget(key, '@last')).toBe(String(at(0) + 300_000));
    expect(await direct.pttl(key)).toBeGreaterThan(9 * WEEK);
    const view = await store.readSpiceHistory(first.cycle, at(0) + 300_000);
    expect(view.cycles).toEqual([{ id: first.cycle, endsAt: new Date(first.cycle).toISOString(), current: true }]);
    expect(view.cycle).toMatchObject({ fields: 2, large: 1 });
    expect(view.cycle?.sectors.map((entry) => entry.sector)).toEqual(['B2', 'C3']);
  });

  it('keeps the running cycle and the eight before it, deleting older cycles', async () => {
    const ids: number[] = [];
    for (let index = 0; index <= 10; index += 1)
      ids.push((await store.recordSpiceFields([field(`f${index}`, 'D4', 'large')], end(index), at(index))).cycle);
    const history = await store.readSpiceHistory(ids[0], at(10));
    expect(history.cycles.map((entry) => entry.id)).toEqual(ids.slice(2).reverse());
    expect(history.cycle).toBeNull();
    expect(await direct.exists(`arrakis:{spice-history}:cycle:${ids[0]}`)).toBe(0);
    expect(await direct.exists(`arrakis:{spice-history}:cycle:${ids[1]}`)).toBe(0);
    expect(await direct.zcard('arrakis:{spice-history}:cycles')).toBe(9);
    expect((await store.readSpiceHistory(ids[5], at(10))).cycle).toMatchObject({ fields: 1, current: false });
  });
});
