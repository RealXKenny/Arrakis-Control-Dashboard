import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/* #171: the staff watchlist on real Redis (standalone or Cluster): the capped add script, seen state and expiry. */
const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/staff/server/watchlist');
const by = '100000000000000001';
const paul = '200000000000000002';
const T0 = Date.UTC(2027, 3, 1, 12);
const row = (name: string, status: string) => ({ actor_id: '11', character_name: name, online_status: status });
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/staff/server/watchlist');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

it('stores entries in the {staff} slot without a key expiry and reads them back', async () => {
  await store.addWatch({ id: paul, character: 'Paul', note: 'trades', days: 3, by, now: T0 });
  expect(await store.readWatchEntry(paul, T0)).toMatchObject({ character: 'Paul', note: 'trades', online: false });
  expect(await direct.ttl('arrakis:{staff}:v1:watchlist')).toBe(-1);
});

it('records a login, and a re-add clears the seen state atomically', async () => {
  await store.addWatch({ id: paul, character: 'Paul', note: '', days: 3, by, now: T0 });
  expect(await store.tickWatchlist([row('Paul', 'Online')], T0 + 1)).toMatchObject({ logins: 1 });
  expect((await store.readWatchEntry(paul, T0 + 1))?.lastLoginAt).toBe(T0 + 1);
  await store.addWatch({ id: paul, character: 'Paul', note: 'again', days: 3, by, now: T0 + 2 });
  expect(await direct.hexists('arrakis:{staff}:v1:watchlist-seen', paul)).toBe(0);
  expect(await store.tickWatchlist([row('Paul', 'Online')], T0 + 3)).toMatchObject({ logins: 1 });
});

it('refuses new entries past the cap even when added at the same time', async () => {
  await Promise.all(
    Array.from({ length: 200 }, (_, index) =>
      store.addWatch({
        id: String(300000000000000000n + BigInt(index)),
        character: `C${index}`,
        note: '',
        days: 1,
        by,
      }),
    ),
  );
  const results = await Promise.allSettled(
    ['400000000000000001', '400000000000000002'].map((id) =>
      store.addWatch({ id, character: 'X', note: '', days: 1, by }),
    ),
  );
  expect(results.every((result) => result.status === 'rejected')).toBe(true);
  expect(await direct.hlen('arrakis:{staff}:v1:watchlist')).toBe(200);
});

it('removes expired entries and their seen state', async () => {
  await store.addWatch({ id: paul, character: 'Paul', note: '', days: 1, by, now: T0 });
  await store.tickWatchlist([row('Paul', 'Online')], T0 + 1);
  expect(await store.tickWatchlist([], T0 + 2 * 24 * 60 * 60_000)).toMatchObject({ expired: 1 });
  expect(await direct.hlen('arrakis:{staff}:v1:watchlist')).toBe(0);
  expect(await direct.hlen('arrakis:{staff}:v1:watchlist-seen')).toBe(0);
});
