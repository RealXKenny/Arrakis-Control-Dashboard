import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { OVERFLOW_GROUP, POLICY_REPORT_GROUPS_PER_DAY } from '../../src/features/policy-reports/model';

/* #213: browser policy reports on real Redis (standalone or Cluster): grouping, the group cap and 30-day expiry. */
const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/policy-reports/server/store');
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/policy-reports/server/store');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

const NOW = Date.parse('2027-06-15T12:00:00.000Z');
const DAY = 86_400_000;
const report = (blocked: string) => ({ directive: 'img-src', blocked, page: '/map' });

it('groups and counts reports across days and forgets days past the window', async () => {
  await store.recordPolicyReports([report('data'), report('data')], NOW);
  await store.recordPolicyReports([report('data'), report('https://cdn.example')], NOW - 3 * DAY);
  await store.recordPolicyReports([report('data')], NOW - 31 * DAY);
  const summary = await store.readPolicyReports(NOW);
  expect(summary.total).toBe(4);
  expect(summary.groups).toEqual([
    { ...report('data'), count: 3, days: 2, lastSeen: NOW },
    { ...report('https://cdn.example'), count: 1, days: 1, lastSeen: NOW - 3 * DAY },
  ]);
  const ttl = await direct.ttl('arrakis:{policy-reports}:counts:2027-06-15');
  expect(ttl).toBeGreaterThan(30 * 86_400);
  expect(ttl).toBeLessThanOrEqual(31 * 86_400);
  expect(await direct.ttl('arrakis:{policy-reports}:seen:2027-06-15')).toBe(ttl);
});

it('counts new groups past the daily limit together', async () => {
  const many = Array.from({ length: POLICY_REPORT_GROUPS_PER_DAY + 5 }, (_, index) =>
    report(`https://h${index}.example`),
  );
  for (let index = 0; index < many.length; index += 50)
    await store.recordPolicyReports(many.slice(index, index + 50), NOW);
  // A known group still counts on its own once the day is full.
  await store.recordPolicyReports([report('https://h0.example')], NOW);
  expect(await direct.hlen('arrakis:{policy-reports}:counts:2027-06-15')).toBe(POLICY_REPORT_GROUPS_PER_DAY + 1);
  expect(await direct.hget('arrakis:{policy-reports}:counts:2027-06-15', OVERFLOW_GROUP)).toBe('5');
  const summary = await store.readPolicyReports(NOW);
  expect(summary).toMatchObject({
    total: POLICY_REPORT_GROUPS_PER_DAY + 6,
    overflow: 5,
    groupCount: POLICY_REPORT_GROUPS_PER_DAY,
  });
  expect(summary.groups[0]).toMatchObject({ blocked: 'https://h0.example', count: 2 });
  expect(summary.groups).toHaveLength(25);
});
