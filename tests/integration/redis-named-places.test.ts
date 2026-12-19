import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/* #202: named places on real Redis (standalone or Cluster): create limit, revision checks, removal, damaged records. */
const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/map/server/named-places');
let keys: typeof import('../../src/lib/redis/keys');
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/map/server/named-places');
  keys = await import('../../src/lib/redis/keys');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

const fields = { name: 'Rally point', kind: 'meeting' as const, visibility: 'everyone' as const, x: 1.6, y: -2.4 };

it('creates, edits at the current revision only, and removes a place', async () => {
  const created = await store.createPlace({ ...fields, map: 'DeepDesert', note: 'Bring water' }, 'Mod');
  expect(created).toMatchObject({ x: 2, y: -2, note: 'Bring water', updatedByName: 'Mod' });
  const edited = await store.updatePlace(created.id, created.revision, { ...fields, name: 'Spice camp' }, 'Admin');
  expect(edited).toMatchObject({
    name: 'Spice camp',
    note: null,
    createdAt: created.createdAt,
    updatedByName: 'Admin',
  });
  await expect(store.updatePlace(created.id, created.revision, fields, 'Mod')).rejects.toMatchObject({
    code: 'MAP_PLACE_CONFLICT',
  });
  await expect(store.removePlace(created.id, created.revision)).rejects.toMatchObject({ code: 'MAP_PLACE_CONFLICT' });
  await store.removePlace(created.id, edited.revision);
  expect(await store.readPlaces()).toEqual([]);
  await expect(store.removePlace(created.id, edited.revision)).rejects.toMatchObject({ code: 'MAP_PLACE_NOT_FOUND' });
});

it('stops at the place limit and skips damaged records', async () => {
  const filler = Object.fromEntries(Array.from({ length: 299 }, (_, index) => [`filler-${index}`, '{}']));
  await direct.hset(keys.namedPlaceKeys.records, filler);
  await store.createPlace({ ...fields, map: 'HaggaBasin' }, 'Mod');
  await expect(store.createPlace({ ...fields, map: 'HaggaBasin' }, 'Mod')).rejects.toMatchObject({
    code: 'MAP_PLACES_FULL',
  });
  const places = await store.readPlaces();
  expect(places).toHaveLength(1);
  expect(await direct.ttl(keys.namedPlaceKeys.records)).toBe(-1);
});
