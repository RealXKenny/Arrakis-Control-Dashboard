import { expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/redis/subscriber', () => ({
  createRedisPatternSubscriber: async () => ({ close: () => undefined }),
}));
const published: string[][] = [];
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({ command: async (args: string[]) => published.push(args) }),
}));
vi.mock('../../../src/server/http', () => ({
  requireApiSession: async () => ({ user: { id: 'member-1' } }),
}));
import { listeners, liveChannel, publishWalletChange } from '../../../src/features/casino/server/live';
import { casinoEvents } from '../../../src/features/casino/server/live-http';

it('streams only a bare change signal to the member whose wallet changed (#26)', async () => {
  const abort = new AbortController();
  const response = await casinoEvents(new Request('http://x/api/v2/casino/events', { signal: abort.signal }));
  expect(response.headers.get('content-type')).toContain('text/event-stream');
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  expect(decoder.decode((await reader.read()).value)).toContain('event: ready');

  publishWalletChange('member-1');
  expect(published.at(-1)).toEqual(['PUBLISH', liveChannel('member-1'), 'changed']);
  expect(liveChannel('member-1')).not.toContain('member-1');

  // The pattern subscriber hands the channel to the listeners registered for it.
  for (const listener of listeners.get(liveChannel('member-2')) ?? []) listener();
  for (const listener of listeners.get(liveChannel('member-1')) ?? []) listener();
  expect(decoder.decode((await reader.read()).value)).toBe('event: wallet\ndata: changed\n\n');

  abort.abort();
  expect(listeners.has(liveChannel('member-1'))).toBe(false);
});
