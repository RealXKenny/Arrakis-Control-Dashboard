import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/map/server/shared-pins');
let keys: typeof import('../../src/lib/redis/keys');

// A full-length Discord id: a short one such as '111' can turn up by chance in the random pin id or a timestamp,
// which made the "never returned" check below fail now and then.
const AUTHOR_ID = '304817612345678901';
const author = { user: { id: AUTHOR_ID, username: 'chani', guild_nickname: 'Chani' } };
const input = { map: 'HaggaBasin' as const, x: 1200, y: -3400, zoom: 4, note: 'Spice here' };

beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/map/server/shared-pins');
  keys = await import('../../src/lib/redis/keys');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('shareable map pins in Redis (#102)', () => {
  it('stores a pin for seven days, shows it to everyone and marks only the author as owner', async () => {
    const pin = await store.createSharedPin(author, input, Date.now());
    expect(pin).toMatchObject({ ...input, author: 'Chani', mine: true });
    expect(pin.id).toMatch(/^[A-Za-z0-9_-]{22}$/);
    const ttl = await direct.pttl(keys.mapPinKeys.pin(pin.id));
    expect(ttl).toBeGreaterThan(6.9 * 86_400_000);
    expect(ttl).toBeLessThanOrEqual(7 * 86_400_000);
    expect(await store.readSharedPin(pin.id, '222')).toMatchObject({ note: 'Spice here', mine: false });
    // The author's Discord id is stored for removal but never returned.
    expect(JSON.stringify(await store.readSharedPin(pin.id, '222'))).not.toContain(AUTHOR_ID);
    expect((await store.listOwnPins(AUTHOR_ID)).map((entry) => entry.id)).toEqual([pin.id]);
    expect(await store.listOwnPins('222')).toEqual([]);
  });

  it('lets only the author remove a pin, removing its index entry too', async () => {
    const pin = await store.createSharedPin(author, input);
    await expect(store.removeSharedPin(pin.id, '222')).rejects.toMatchObject({ statusCode: 403 });
    await store.removeSharedPin(pin.id, AUTHOR_ID);
    await expect(store.readSharedPin(pin.id, AUTHOR_ID)).rejects.toMatchObject({ statusCode: 404 });
    expect(await direct.zcard(keys.mapPinKeys.author(AUTHOR_ID))).toBe(0);
    await expect(store.removeSharedPin(pin.id, AUTHOR_ID)).rejects.toMatchObject({ statusCode: 404 });
  });

  it('caps active pins per member and frees a slot once a pin expires', async () => {
    const now = Date.now();
    for (let index = 0; index < 20; index++) await store.createSharedPin(author, input, now);
    await expect(store.createSharedPin(author, input, now)).rejects.toMatchObject({
      statusCode: 409,
      code: 'MAP_PINS_FULL',
    });
    // Eight days on, every index entry has expired and is swept before counting.
    await expect(store.createSharedPin(author, input, now + 8 * 86_400_000)).resolves.toMatchObject({ mine: true });
  });

  it('treats a missing, malformed or damaged pin as not found', async () => {
    await expect(store.readSharedPin('not-an-id', '1')).rejects.toMatchObject({ statusCode: 404 });
    const id = 'A'.repeat(22);
    await direct.set(keys.mapPinKeys.pin(id), 'not json');
    await expect(store.readSharedPin(id, '1')).rejects.toMatchObject({ statusCode: 404 });
  });
});
