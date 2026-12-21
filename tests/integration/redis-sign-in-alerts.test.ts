import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/** New sign-in alerts (#139) against a REAL Redis (standalone or Cluster). */
const target = integrationTarget();
configureApplication(target);
vi.mock('../../src/lib/assert-server', () => ({}));

let direct: Redis;
let alerts: typeof import('../../src/features/auth/server/sign-in-alerts');
const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0';

beforeAll(async () => {
  direct = connectDirect(target);
  alerts = await import('../../src/features/auth/server/sign-in-alerts');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

const sign = (userId: string, token: string, same = false, now = Date.now()) =>
  alerts.recordSignIn({
    userId,
    sessionId: `sid-${token}`,
    token,
    userAgent: FIREFOX,
    country: 'DE',
    sameMemberSession: same,
    now,
  });

it('records first, known and new browsers atomically in one hash slot, with no raw cookie stored', async () => {
  const laptop = alerts.deviceToken(undefined);
  const phone = alerts.deviceToken(undefined);
  expect(await sign('1001', laptop)).toBe('first');
  expect(await sign('1001', laptop)).toBe('known');
  expect(await sign('1001', alerts.deviceToken(undefined), true)).toBe('known');
  expect(await sign('1001', phone)).toBe('new');
  expect(await sign('1001', phone)).toBe('known');
  const list = await alerts.readSignInAlerts('1001');
  expect(list).toEqual([expect.objectContaining({ device: 'Firefox on Windows', country: 'DE' })]);

  const devices = await direct.hgetall(alerts.signInKeys.devices('1001'));
  expect(Object.keys(devices)).toHaveLength(3);
  expect(JSON.stringify(devices)).not.toContain(laptop);
  expect(await direct.ttl(alerts.signInKeys.devices('1001'))).toBeGreaterThan(399 * 86_400);
  expect(await direct.ttl(alerts.signInKeys.alerts('1001'))).toBeGreaterThan(29 * 86_400);
});

it('keeps at most 50 browsers and 20 alerts', async () => {
  const now = Date.now();
  await sign('2002', alerts.deviceToken(undefined), false, now - 100_000);
  for (let i = 0; i < 60; i++) await sign('2002', alerts.deviceToken(undefined), false, now - 60_000 + i);
  expect(await direct.hlen(alerts.signInKeys.devices('2002'))).toBe(50);
  expect(await direct.llen(alerts.signInKeys.alerts('2002'))).toBe(20);
  expect((await alerts.readSignInAlerts('2002', now)).length).toBe(20);
});

it('keeps members apart', async () => {
  const shared = alerts.deviceToken(undefined);
  await sign('3003', shared);
  await sign('4004', alerts.deviceToken(undefined));
  expect(await sign('4004', shared)).toBe('new');
  expect(await alerts.readSignInAlerts('3003')).toEqual([]);
});
