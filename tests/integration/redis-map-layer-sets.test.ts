import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { mapLayerSetKeys } from '../../src/lib/redis/keys';

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/map/server/layer-sets');
const OWNER = '301914254000000001';
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/map/server/layer-sets');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('saved map layer sets storage (#144)', () => {
  it('saves per account with a 90-day expiry and refuses a stale revision', async () => {
    expect(await store.readLayerSets(OWNER)).toEqual({ revision: null, sets: [] });
    const first = await store.changeLayerSets(OWNER, {
      action: 'save',
      revision: null,
      name: 'Spice',
      map: 'DeepDesert',
      disabled: { storage: true },
    });
    expect(await direct.ttl(mapLayerSetKeys.sets(OWNER))).toBeGreaterThan(89 * 86_400);
    expect((await store.readLayerSets('301914254000000002')).sets).toEqual([]);
    await expect(
      store.changeLayerSets(OWNER, { action: 'save', revision: null, name: 'Again', map: 'DeepDesert', disabled: {} }),
    ).rejects.toMatchObject({ statusCode: 409, code: 'LAYER_SETS_CONFLICT' });
    const read = await store.readLayerSets(OWNER);
    expect(read.revision).toBe(first.revision);
    expect(read.sets[0]).toMatchObject({ name: 'Spice', disabled: { storage: true } });
    const deleted = await store.changeLayerSets(OWNER, {
      action: 'delete',
      revision: read.revision,
      id: read.sets[0]!.id,
    });
    expect(deleted.sets).toEqual([]);
  });

  it('refuses the sixth set and a damaged document', async () => {
    let revision: string | null = null;
    for (let index = 0; index < 5; index += 1)
      revision = (
        await store.changeLayerSets(OWNER, {
          action: 'save',
          revision,
          name: `Set ${index}`,
          map: 'HaggaBasin',
          disabled: {},
        })
      ).revision;
    await expect(
      store.changeLayerSets(OWNER, { action: 'save', revision, name: 'Sixth', map: 'HaggaBasin', disabled: {} }),
    ).rejects.toMatchObject({ statusCode: 422, code: 'LAYER_SET_LIMIT' });
    await direct.set(mapLayerSetKeys.sets(OWNER), '{"revision":"x","sets":[{"bad":1}]}');
    await expect(store.readLayerSets(OWNER)).rejects.toMatchObject({ statusCode: 503 });
  });
});
