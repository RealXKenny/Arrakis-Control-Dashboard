import { Cluster, type Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);

let direct: Redis | Cluster;
let store: typeof import('../../src/features/server-status/server/bot-heartbeat');
const masters = () => (direct instanceof Cluster ? direct.nodes('master') : [direct]);
const SAMPLES = 'arrakis:status:v1:bot-samples';
const heartbeat = (total: number, errors: number) => ({
  version: '2.1.1',
  intervalSeconds: 60,
  startedAt: '2027-03-08T00:00:00.000Z',
  gateway: { ready: true, pingMs: 40 },
  database: { configured: true, healthy: true },
  chatBridge: { configured: false, connected: false },
  music: { configured: false, connected: false },
  eventLoopP99Ms: 10,
  memoryMb: 300,
  commands: { total, errors },
});

beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/server-status/server/bot-heartbeat');
});
beforeEach(async () => {
  await Promise.all(masters().map((node) => node.flushdb()));
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('bot metrics history (#95) against a real Redis', () => {
  it('keeps one sample per check-in for 25 hours and folds them into hourly bars', async () => {
    const now = Date.parse('2027-03-08T12:30:00Z');
    await store.saveBotHeartbeat(heartbeat(10, 0), now - 26 * 3_600_000); // falls out of the window
    await store.saveBotHeartbeat(heartbeat(100, 1), now - 3 * 60_000);
    await store.saveBotHeartbeat(heartbeat(130, 2), now - 2 * 60_000);
    await store.saveBotHeartbeat(heartbeat(131, 2), now - 60_000);
    expect(await direct.zcard(SAMPLES)).toBe(3);
    expect(await direct.ttl(SAMPLES)).toBeGreaterThan(24 * 3600);

    const metrics = await store.readBotMetrics(now);
    expect(metrics?.hours.at(-1)).toMatchObject({ samples: 3, commands: 31, errors: 1, avgPingMs: 40 });
    expect(metrics?.totals).toEqual({ commands: 31, errors: 1, samples: 3 });
    expect((await store.readBotHeartbeat())?.commands).toEqual({ total: 131, errors: 2 });
  });

  it('reads no metrics before the first check-in and skips damaged samples', async () => {
    expect(await store.readBotMetrics()).toBeNull();
    const now = Date.now();
    await direct.zadd(SAMPLES, now - 1000, '{"at":"broken"}');
    await store.saveBotHeartbeat(heartbeat(5, 0), now);
    expect((await store.readBotSamples(now)).map((sample) => sample.commands)).toEqual([5]);
  });
});
