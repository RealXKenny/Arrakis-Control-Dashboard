import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/** Roadmap votes (#32) against a REAL Redis (standalone or Cluster): one vote per account, atomic counts. */
const target = integrationTarget();
configureApplication(target);
const state = vi.hoisted(() => ({ session: { user: { id: 'member-a' } } as { user: { id: string } } | null }));
vi.mock('../../src/lib/assert-server', () => ({}));
vi.mock('../../src/server/read-budget', () => ({ spendReadBudget: async () => ({ allowed: true, retryAfter: 0 }) }));
vi.mock('../../src/features/auth/server/session', () => ({ currentSession: async () => state.session }));
vi.mock('../../src/features/roadmap/server/roadmap', () => ({
  readRoadmap: async () => ({
    data: {
      entries: [
        { id: 'o/r#1', status: 'planned' },
        { id: 'o/r#2', status: 'released' },
      ],
    },
  }),
}));

let direct: Redis;
let votes: typeof import('../../src/features/roadmap/server/votes');
let route: typeof import('../../src/server/http').route;
const post = (body: unknown) =>
  route(votes.postRoadmapVote)(
    new Request('http://localhost/api/v2/roadmap/votes', {
      method: 'POST',
      headers: { origin: 'http://localhost', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  );
const read = async () => (await votes.getRoadmapVotes()).json();

beforeAll(async () => {
  direct = connectDirect(target);
  votes = await import('../../src/features/roadmap/server/votes');
  ({ route } = await import('../../src/server/http'));
});
beforeEach(async () => {
  await direct.flushdb();
  state.session = { user: { id: 'member-a' } };
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

it('counts one vote per account, lets it be removed and never exposes who voted', async () => {
  expect(await (await post({ entry: 'o/r#1', vote: true })).json()).toMatchObject({ count: 1, voted: true });
  expect(await (await post({ entry: 'o/r#1', vote: true })).json()).toMatchObject({ count: 1 });
  state.session = { user: { id: 'member-b' } };
  expect(await (await post({ entry: 'o/r#1', vote: true })).json()).toMatchObject({ count: 2 });
  const b = await read();
  expect(b).toMatchObject({ counts: { 'o/r#1': 2 }, mine: ['o/r#1'], signedIn: true });
  expect(JSON.stringify(b)).not.toMatch(/member-a|member-b/);
  expect(await (await post({ entry: 'o/r#1', vote: false })).json()).toMatchObject({ count: 1, voted: false });
  expect(await (await post({ entry: 'o/r#1', vote: false })).json()).toMatchObject({ count: 1 });
  state.session = null;
  expect(await read()).toMatchObject({ counts: { 'o/r#1': 1 }, mine: [], signedIn: false });
});

it('refuses unknown or released entries, anonymous votes and extra fields', async () => {
  expect((await post({ entry: 'o/r#9', vote: true })).status).toBe(404);
  expect((await post({ entry: 'o/r#2', vote: true })).status).toBe(409);
  expect((await post({ entry: 'o/r#1', vote: true, user: 'x' })).status).toBe(400);
  state.session = null;
  expect((await post({ entry: 'o/r#1', vote: true })).status).toBe(401);
  expect((await read()).counts).toEqual({});
});
