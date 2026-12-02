import { expect, it, vi } from 'vitest';

const store = vi.hoisted(() => new Map<string, Map<string, string>>());
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    command: async ([name, key, ...rest]: string[]) => {
      const hash = store.get(key) ?? new Map<string, string>();
      store.set(key, hash);
      if (name === 'HGETALL') return [...hash].flat();
      if (name === 'HSET') for (let i = 0; i < rest.length; i += 2) hash.set(rest[i], rest[i + 1]);
      if (name === 'HDEL') hash.delete(rest[0]);
      return 1;
    },
  }),
}));
import { muteFilter, readMutes } from '../../../src/features/chat/server/mutes';
import { createHash } from 'node:crypto';

it('hides muted senders but never the member’s own dashboard messages (#27)', async () => {
  const key = `arrakis:chat-mutes:v1:${createHash('sha256').update('chat-mute\0member').digest('hex')}`;
  store.set(
    key,
    new Map([
      ['game:Spammer#1', 'Spammer'],
      ['dashboard:member', 'Me'],
    ]),
  );
  expect((await readMutes('member')).map((row) => row.name)).toEqual(['Me', 'Spammer']);
  const hidden = await muteFilter('member');
  const base = { senderName: 'x', content: 'hi' };
  expect(hidden({ ...base, source: 'game', senderId: 'Spammer#1' } as never)).toBe(true);
  expect(hidden({ ...base, source: 'game', senderId: 'Friend#2' } as never)).toBe(false);
  expect(hidden({ ...base, source: 'dashboard', senderId: 'member' } as never)).toBe(false);
  expect((await muteFilter('someone-else'))({ ...base, source: 'game', senderId: 'Spammer#1' } as never)).toBe(false);
});
