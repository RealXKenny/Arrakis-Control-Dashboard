import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { tourKeys } from '../../src/lib/redis/keys';

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/tour/server/store');
const OWNER = '301914254000000001';
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/tour/server/store');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('first-visit tour storage (#121)', () => {
  it('starts every existing account unseen, records per account and never expires', async () => {
    expect(await store.readTourState(OWNER)).toEqual({ seen: false, record: null });
    await store.recordTourSeen(OWNER, 'completed', 14);
    await store.recordTourSeen(OWNER, 'skipped', 2);
    expect((await store.readTourState(OWNER)).record).toMatchObject({ outcome: 'skipped', step: 2 });
    expect(await store.readTourState('301914254000000002')).toEqual({ seen: false, record: null });
    expect(await direct.ttl(tourKeys.seen)).toBe(-1);
    expect(await direct.hlen(tourKeys.seen)).toBe(1);
  });

  it('reads a damaged record as seen', async () => {
    await direct.hset(tourKeys.seen, OWNER, '{oops');
    expect(await store.readTourState(OWNER)).toEqual({ seen: true, record: null });
  });
});
