import { beforeEach, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  values: new Map<string, unknown>(),
  hashes: new Map<string, Map<string, number>>(),
  zsets: new Map<string, { score: number; member: unknown }[]>(),
}));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    get: async (key: string) => store.values.get(key) ?? null,
    set: async (key: string, value: unknown) => store.values.set(key, JSON.parse(JSON.stringify(value))),
    expire: async () => 1,
    zadd: async (key: string, entry: { score: number; member: unknown }) =>
      store.zsets.set(key, [...(store.zsets.get(key) ?? []), entry]),
    zremrangebyscore: async () => 0,
    zrange: async (key: string) => [...(store.zsets.get(key) ?? [])].reverse().map((entry) => entry.member),
    command: async ([name, key, field, amount]: [string, string, string, number]) => {
      if (name === 'HINCRBY') {
        const hash = store.hashes.get(key) ?? new Map();
        hash.set(field, (hash.get(field) ?? 0) + amount);
        store.hashes.set(key, hash);
      }
      if (name === 'HGETALL') return [...(store.hashes.get(key) ?? new Map())].flat().map(String);
      return 0;
    },
  }),
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL' }) }));

import { readStatusPage, recordStatusChecks } from '../../../src/features/server-status/server/history';

beforeEach(() => {
  store.values.clear();
  store.hashes.clear();
  store.zsets.clear();
});

it('keeps minutes per day, records state changes and serves the board', async () => {
  const start = Date.parse('2026-12-08T13:00:00Z');
  const row = (state: 'operational' | 'down') => ({
    id: 'redis',
    group: 'arrakis' as const,
    name: 'Redis',
    state,
    detail: state === 'down' ? 'Not answering.' : 'Answering.',
  });
  await recordStatusChecks([row('operational')], start);
  // Six minutes down: long enough to count (five or fewer is treated as a blip).
  for (let minute = 1; minute <= 6; minute += 1) await recordStatusChecks([row('down')], start + minute * 60_000);
  await recordStatusChecks([row('operational')], start + 420_000);
  const page = await readStatusPage(start + 450_000);
  expect(page.overall).toBe('operational');
  expect(page.stale).toBe(false);
  const redis = page.components[0];
  expect(redis.days.at(-1)).toMatchObject({ day: '2026-12-08', checked: 8, down: 6, state: 'down' });
  expect(redis.uptime90).toBeCloseTo(2 / 8);
  expect(page.events.map((event) => [event.from, event.to])).toEqual([
    ['down', 'operational'],
    ['operational', 'down'],
  ]);
});

it('lists paused bot modules with the time they were paused, and drops them once resumed', async () => {
  const at = Date.parse('2026-12-09T03:00:00Z');
  store.values.set('arrakis:bot-control:v1:switches', {
    revision: 2,
    paused: ['chatbot', 'honeypot'],
    pausedAt: { chatbot: at - 3_600_000 },
    updatedAt: at - 60_000,
    updatedBy: '100000000000000001',
  });
  const page = await readStatusPage(at);
  expect(page.pausedModules).toEqual([
    { id: 'chatbot', name: 'Chatbot', pausedAt: at - 3_600_000 },
    // No own time (saved before 2.0.43): the last change to the switches.
    { id: 'honeypot', name: 'Honeypot', pausedAt: at - 60_000 },
  ]);
  expect(JSON.stringify(page)).not.toContain('100000000000000001');

  store.values.set('arrakis:bot-control:v1:switches', {
    revision: 3,
    paused: [],
    pausedAt: {},
    updatedAt: at,
    updatedBy: '100000000000000001',
  });
  // The board is cached for 30 seconds.
  expect((await readStatusPage(at + 31_000)).pausedModules).toEqual([]);
});

it('derives the outage banner from the board and the Console state change (#177)', async () => {
  const { readOutageState, resetOutageCacheForTests } =
    await import('../../../src/features/server-status/server/history');
  const start = Date.parse('2027-04-10T12:00:00Z');
  const consoleRow = (state: 'operational' | 'down') => ({
    id: 'console-api',
    group: 'game' as const,
    name: 'Console API',
    state,
    detail: 'x',
  });
  await recordStatusChecks([consoleRow('operational')], start);
  await recordStatusChecks([consoleRow('down')], start + 60_000);
  resetOutageCacheForTests();
  expect(await readOutageState(start + 90_000)).toMatchObject({ kind: 'console', since: start + 60_000 });
  await recordStatusChecks([consoleRow('operational')], start + 120_000);
  resetOutageCacheForTests();
  expect((await readOutageState(start + 130_000)).kind).toBe(null);
});
