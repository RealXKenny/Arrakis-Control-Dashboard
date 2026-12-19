import { Cluster, type Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { redisMemoryKeys } from '../../src/lib/redis/keys';

const target = integrationTarget();
configureApplication(target);

let direct: Redis | Cluster;
let memory: typeof import('../../src/features/server-status/server/redis-memory');
const masters = () => (direct instanceof Cluster ? direct.nodes('master') : [direct]);
async function setMaxMemory(bytes: (used: number) => number) {
  for (const node of masters()) {
    const info = String(await node.info('memory'));
    const used = Number(/^used_memory:(\d+)/m.exec(info)?.[1]);
    await node.config('SET', 'maxmemory', String(Math.ceil(bytes(used))));
  }
}

beforeAll(async () => {
  direct = connectDirect(target);
  memory = await import('../../src/features/server-status/server/redis-memory');
});
beforeEach(async () => {
  // The helper's flushdb checks each node's current role; the cached master list can be stale after a failover.
  await direct.flushdb();
});
afterAll(async () => {
  // Leave the disposable Redis without a limit, as it started.
  await Promise.all(masters().map((node) => node.config('SET', 'maxmemory', '0')));
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('Redis memory alerts (#158) against a real Redis', () => {
  it('turns the alert on past 80% of maxmemory, keeps the reading and clears below 75%', async () => {
    try {
      await setMaxMemory((used) => used / 0.9);
      const first = await memory.checkRedisMemory(1_000);
      expect(first?.reading).toMatchObject({ limitSource: 'maxmemory', nodes: masters().length });
      expect(first?.reading.percent).toBeGreaterThanOrEqual(80);
      expect(first?.alert).toMatchObject({ alerting: true, since: 1_000 });
      expect(await direct.ttl(redisMemoryKeys.alert)).toBe(-1);
      expect(await direct.ttl(redisMemoryKeys.latest)).toBeGreaterThan(0);

      await setMaxMemory((used) => used * 4);
      const cleared = await memory.checkRedisMemory(2_000);
      expect(cleared?.reading.percent).toBeLessThan(75);
      expect(cleared?.alert).toEqual({ alerting: false, since: null, peakPercent: null });
      const view = await memory.readRedisMemoryView();
      expect(view.alert.alerting).toBe(false);
      expect(view.reading?.checkedAt).toBe(2_000);
    } finally {
      await Promise.all(masters().map((node) => node.config('SET', 'maxmemory', '0')));
    }
  });

  it('falls back to machine memory when Redis has no limit', async () => {
    const check = await memory.checkRedisMemory(3_000);
    expect(check?.reading.limitSource).toBe('system');
    expect(check?.alert.alerting).toBe(false);
  });

  it('snapshots key groups once a day and reports the groups that grew since a week earlier', async () => {
    const now = Date.parse('2027-03-08T12:00:00Z');
    for (let index = 0; index < 30; index += 1)
      await direct.set(`arrakis:{bank:30191425400000${1000 + index}}:vault`, 'x'.repeat(200));
    await direct.set('arrakis:{staff}:settings', 'small');
    // Last week's snapshot: the bank vault group was much smaller, staff settings the same size.
    await direct.set(
      redisMemoryKeys.snapshot('2027-03-01'),
      JSON.stringify({
        day: '2027-03-01',
        takenAt: now - 7 * 86_400_000,
        scannedKeys: 2,
        partial: false,
        groups: [
          { group: 'arrakis:bank:*:vault', keys: 1, bytes: 100 },
          { group: 'arrakis:staff:settings', keys: 1, bytes: 1_000_000 },
        ],
      }),
    );

    const run = await memory.runKeyGroupReport(now);
    expect(run).toMatchObject({ snapshot: 'taken', day: '2027-03-08' });
    const stored = JSON.parse(String(await direct.get(redisMemoryKeys.snapshot('2027-03-08'))));
    const bank = stored.groups.find((entry: { group: string }) => entry.group === 'arrakis:bank:*:vault');
    expect(bank.keys).toBe(30);
    expect(bank.bytes).toBeGreaterThan(30 * 200);
    expect(stored.partial).toBe(false);
    expect(await direct.ttl(redisMemoryKeys.snapshot('2027-03-08'))).toBeGreaterThan(34 * 86_400);

    const view = await memory.readRedisMemoryView();
    expect(view.report?.fromDay).toBe('2027-03-01');
    expect(view.report?.top[0]).toMatchObject({ group: 'arrakis:bank:*:vault', keys: 30, previousKeys: 1 });
    expect(view.report?.top.some((entry) => entry.group === 'arrakis:staff:settings')).toBe(false);

    // Same day again: the snapshot already exists, nothing is walked twice.
    expect(await memory.runKeyGroupReport(now + 60_000)).toEqual({ snapshot: 'exists', day: '2027-03-08' });
  });

  it('waits for a week of snapshots before the first report', async () => {
    const run = await memory.runKeyGroupReport(Date.now());
    expect(run).toMatchObject({ snapshot: 'taken', report: 'waiting' });
    const view = await memory.readRedisMemoryView();
    expect(view.report).toBeNull();
    expect(view.firstReportDay).not.toBeNull();
  });
});
