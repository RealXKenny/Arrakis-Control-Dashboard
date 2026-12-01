import { expect, it, vi } from 'vitest';

const store = vi.hoisted(() => new Map<string, Map<string, string>>());
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    command: async ([name, key, ...rest]: string[]) => {
      const hash = store.get(key) ?? new Map<string, string>();
      store.set(key, hash);
      if (name === 'HGETALL') return [...hash].flat();
      if (name === 'HSET') hash.set(rest[0], rest[1]);
      if (name === 'HDEL') hash.delete(rest[0]);
      return 1;
    },
  }),
}));
vi.mock('../../../src/features/roadmap/server/roadmap', () => ({
  readRoadmap: async () => ({
    data: {
      entries: [
        { id: 'o/r#1', title: 'Sessions', status: 'testing' },
        { id: 'o/r#2', title: 'Votes', status: 'planned' },
      ],
    },
    fetchedAt: Date.now(),
    state: 'fresh',
  }),
}));
import { roadmapFollowAlerts } from '../../../src/features/roadmap/server/follows';
import { createHash } from 'node:crypto';

it('alerts once a followed entry changes status, using the cached roadmap only (#32)', async () => {
  const session = { user: { id: 'member-1' } } as never;
  expect((await roadmapFollowAlerts(session)).alerts).toEqual([]);
  const key = `arrakis:{roadmap-votes}:v1:follows:${createHash('sha256').update('roadmap-follow\0member-1').digest('hex')}`;
  store.set(
    key,
    new Map([
      ['o/r#1', 'planned'],
      ['o/r#2', 'planned'],
    ]),
  );
  const result = await roadmapFollowAlerts(session);
  expect(result.alerts).toHaveLength(1);
  expect(result.alerts[0]).toMatchObject({ category: 'roadmap', href: '/roadmap', title: 'Sessions is now Testing' });
});
