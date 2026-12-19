import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { guildKeys } from '../../src/lib/redis/keys';

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/guilds/server/ranks-store');
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/guilds/server/ranks-store');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('guild rank permissions storage (#116)', () => {
  it('starts from the defaults, saves per guild without expiry and resolves fresh roles against it', async () => {
    expect(await store.readRankPermissions('2')).toMatchObject({ revision: null, ranks: { officer: ['bank'] } });
    expect(await store.guildPermissionsFor('2', 50)).toMatchObject({ bank: true, events: false });
    const saved = await store.saveRankPermissions(
      '2',
      { revision: null, ranks: { officer: ['events'], member: ['projects'] } },
      'Leader',
    );
    expect(await direct.ttl(guildKeys.ranks('2'))).toBe(-1);
    expect((await store.readRankPermissions('2')).revision).toBe(saved.revision);
    expect((await store.readRankPermissions('3')).revision).toBeNull();
    expect(await store.guildPermissionsFor('2', 50)).toEqual({
      bank: false,
      projects: false,
      recruits: false,
      events: true,
    });
    expect(await store.guildPermissionsFor('2', 1)).toMatchObject({ projects: true, events: false });
    expect(Object.values(await store.guildPermissionsFor('2', 100)).every(Boolean)).toBe(true);
  });

  it('lets exactly one of two concurrent first saves win and rejects stale revisions', async () => {
    const attempts = await Promise.allSettled([
      store.saveRankPermissions('2', { revision: null, ranks: { officer: [], member: [] } }, 'One'),
      store.saveRankPermissions('2', { revision: null, ranks: { officer: ['bank'], member: [] } }, 'Two'),
    ]);
    expect(attempts.filter((attempt) => attempt.status === 'fulfilled')).toHaveLength(1);
    const current = await store.readRankPermissions('2');
    await store.saveRankPermissions('2', { revision: current.revision, ranks: { officer: [], member: [] } }, 'Leader');
    await expect(
      store.saveRankPermissions(
        '2',
        { revision: current.revision, ranks: { officer: ['bank'], member: [] } },
        'Leader',
      ),
    ).rejects.toMatchObject({ statusCode: 409, code: 'GUILD_RANKS_CONFLICT' });
  });

  it('withholds delegated permissions when the stored document is corrupt, and disband removes it', async () => {
    await direct.set(guildKeys.ranks('2'), '{"guildId":"9"}');
    await expect(store.readRankPermissions('2')).rejects.toThrow();
    expect(Object.values(await store.guildPermissionsFor('2', 50)).some(Boolean)).toBe(false);
    expect(Object.values(await store.guildPermissionsFor('2', 100)).every(Boolean)).toBe(true);

    await direct.del(guildKeys.ranks('2'));
    await store.saveRankPermissions('2', { revision: null, ranks: { officer: ['events'], member: [] } }, 'Leader');
    const { removeGuildStorage } = await import('../../src/features/guilds/server/membership');
    await removeGuildStorage('2');
    expect(await direct.exists(guildKeys.ranks('2'))).toBe(0);
  });
});
