import { randomUUID } from 'node:crypto';
import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import type { ModerationCase } from '../../src/features/moderation/model';

/* #210: report trend counters on real Redis (standalone or Cluster): counting, the one-time queue seed, expiry. */
const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/moderation/server/trends-store');
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/moderation/server/trends-store');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

const NOW = Date.parse('2027-06-15T12:30:00.000Z');
const iso = (ms: number) => new Date(ms).toISOString();
const report = (createdAt: string, patch: Partial<ModerationCase> = {}): ModerationCase => ({
  id: randomUUID(),
  type: 'player-report',
  reporterOwner: 'owner-a',
  reporterName: 'Reporter',
  subjectName: 'Subject',
  summary: 'A summary of the report',
  evidence: 'Some evidence for the report',
  sourceId: null,
  status: 'open',
  assigneeOwner: null,
  assigneeName: null,
  decision: null,
  decisionReason: null,
  createdAt,
  updatedAt: createdAt,
  closedAt: null,
  revision: randomUUID(),
  history: [],
  ...patch,
});

it('counts reports per UTC hour and type in self-expiring day hashes', async () => {
  await store.recordReportTrend('player-report', iso(NOW - 3_600_000));
  await store.recordReportTrend('player-report', iso(NOW - 3_000_000));
  await store.recordReportTrend('assistance-abuse', iso(NOW));
  const trends = await store.readReportTrends(NOW);
  expect(trends.since).toBe(iso(NOW - 3_600_000));
  expect(trends.buckets).toEqual([
    { hour: Date.parse('2027-06-15T11:00:00.000Z'), type: 'player-report', count: 2 },
    { hour: Date.parse('2027-06-15T12:00:00.000Z'), type: 'assistance-abuse', count: 1 },
  ]);
  const ttl = await direct.ttl('arrakis:{report-trends}:day:2027-06-15');
  expect(ttl).toBeGreaterThan(91 * 86_400);
  expect(ttl).toBeLessThanOrEqual(92 * 86_400);
  expect(await direct.ttl('arrakis:{report-trends}:meta')).toBe(-1);
});

it('counts the reports already in the queue once, never those counted live, and skips reports past the window', async () => {
  // Counted live after counting started: the seed must not add it again.
  await store.recordReportTrend('player-report', iso(NOW - 60_000));
  const cases = [
    report(iso(NOW - 2 * 86_400_000), {
      type: 'listing-report',
      mergedReports: [
        {
          id: randomUUID(),
          reporterOwner: 'owner-b',
          reporterName: 'B',
          summary: 'Merged report summary',
          evidence: 'Merged report evidence',
          createdAt: iso(NOW - 3 * 86_400_000),
        },
      ],
    }),
    report(iso(NOW - 60_000)),
    report(iso(NOW - 120 * 86_400_000)),
  ];
  const first = await store.readReportTrends(NOW, cases);
  const total = (type: string) =>
    first.buckets.filter((bucket) => bucket.type === type).reduce((sum, bucket) => sum + bucket.count, 0);
  expect(total('listing-report')).toBe(2);
  expect(total('player-report')).toBe(1);
  expect(await direct.hget('arrakis:{report-trends}:meta', 'seeded')).toBe(iso(NOW));
  // A second read never seeds again.
  const second = await store.readReportTrends(NOW, cases);
  expect(second.buckets).toEqual(first.buckets);
});

it('starts counting at the seed when no report was counted yet', async () => {
  const trends = await store.readReportTrends(NOW, [report(iso(NOW - 86_400_000))]);
  expect(trends.since).toBe(iso(NOW));
  expect(trends.buckets).toEqual([{ hour: Date.parse('2027-06-14T12:00:00.000Z'), type: 'player-report', count: 1 }]);
});

it('skips damaged fields instead of failing the chart', async () => {
  await direct.hset(
    'arrakis:{report-trends}:day:2027-06-15',
    '05:player-report',
    '3',
    'xx:bad',
    '1',
    '06:other',
    '2',
    '07:player-report',
    '-4',
  );
  const trends = await store.readReportTrends(NOW);
  expect(trends.buckets).toEqual([{ hour: Date.parse('2027-06-15T05:00:00.000Z'), type: 'player-report', count: 3 }]);
});

it('counts a saved player report from the case store, and never a refused one', async () => {
  const cases = await import('../../src/features/moderation/server/cases-store');
  const input = { subjectName: 'Reported player', summary: 'Verifiable summary', evidence: 'Verifiable evidence' };
  const created = await cases.createPlayerReport(input, 'reporter', 'Reporter');
  await expect(cases.createPlayerReport({ subjectName: '' }, 'reporter', 'Reporter')).rejects.toMatchObject({
    code: 'INVALID_PLAYER_REPORT',
  });
  const trends = await store.readReportTrends(Date.parse(created.createdAt) + 1_000);
  expect(trends.buckets).toEqual([
    { hour: Math.floor(Date.parse(created.createdAt) / 3_600_000) * 3_600_000, type: 'player-report', count: 1 },
  ]);
});
