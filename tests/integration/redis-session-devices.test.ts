import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/** Signed-in device list (#19) against a REAL Redis (standalone or Cluster). */
const target = integrationTarget();
configureApplication(target);
vi.mock('../../src/lib/assert-server', () => ({}));

let direct: Redis;
let sessions: typeof import('../../src/features/auth/server/session-store');
let devices: typeof import('../../src/features/auth/server/session-devices');

const live = (id: string, authenticatedAt = Date.now() - 1_000) => ({
  user: { id, username: `user-${id}` },
  guildId: 'guild',
  roleIds: ['role'],
  verifiedAt: Date.now(),
  authenticatedAt,
  expiresAt: Date.now() + 3_600_000,
});
const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0';
const SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

beforeAll(async () => {
  direct = connectDirect(target);
  sessions = await import('../../src/features/auth/server/session-store');
  devices = await import('../../src/features/auth/server/session-devices');
});
beforeEach(async () => {
  await direct.flushdb();
  (globalThis as { arrakisSessionTouches?: Map<string, number> }).arrakisSessionTouches?.clear();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

it('lists only the member’s own live sessions with coarse labels and no identifiers or raw user agents', async () => {
  await sessions.saveSession('laptop', live('1001'));
  await sessions.saveSession('phone', live('1001'));
  await sessions.saveSession('other-member', live('2002'));
  await devices.recordSessionActivity('laptop', live('1001'), FIREFOX);
  await devices.recordSessionActivity('phone', live('1001'), SAFARI);
  await devices.recordSessionActivity('other-member', live('2002'), FIREFOX);

  const list = await devices.listSessionDevices('1001', 'laptop', live('1001'));
  expect(list.map((d) => [d.device, d.current])).toEqual([
    ['Firefox on Windows', true],
    ['Safari on iPhone', false],
  ]);
  const stored = JSON.stringify(await direct.hgetall((await direct.keys('arrakis:session-devices:*'))[0]));
  expect(stored).not.toMatch(/Mozilla|laptop|phone|\b2002\b/); // \b: hex hashes and timestamps can contain "2002"
  expect(JSON.stringify(list)).not.toMatch(/laptop|phone|arrakis:|Mozilla/);
});

it('signs out exactly one other device, refuses the current one and ignores another member’s entry', async () => {
  await sessions.saveSession('laptop', live('1001'));
  await sessions.saveSession('phone', live('1001'));
  await sessions.saveSession('theirs', live('2002'));
  for (const [id, owner] of [
    ['laptop', '1001'],
    ['phone', '1001'],
    ['theirs', '2002'],
  ])
    await devices.recordSessionActivity(id, live(owner), FIREFOX);
  const list = await devices.listSessionDevices('1001', 'laptop', live('1001'));
  const phone = list.find((d) => !d.current)!;
  const mine = list.find((d) => d.current)!;
  const theirs = (await devices.listSessionDevices('2002', 'theirs', live('2002')))[0];

  expect(await devices.revokeSessionDevice('1001', 'laptop', mine.id)).toBe('current');
  expect(await devices.revokeSessionDevice('1001', 'laptop', theirs.id)).toBe('not_found');
  expect((await sessions.readSession('theirs'))?.user.id).toBe('2002');
  expect(await devices.revokeSessionDevice('1001', 'laptop', phone.id)).toBe('revoked');
  expect(await sessions.readSession('phone')).toBeNull();
  expect((await sessions.readSession('laptop'))?.user.id).toBe('1001');
  expect(await devices.revokeSessionDevice('1001', 'laptop', phone.id)).toBe('not_found');
  expect((await devices.listSessionDevices('1001', 'laptop', live('1001'))).length).toBe(1);
});

it('drops ended sessions from the list and empties it after sign out everywhere', async () => {
  await sessions.saveSession('a', live('1001'));
  await sessions.saveSession('b', live('1001'));
  await devices.recordSessionActivity('a', live('1001'), FIREFOX);
  await devices.recordSessionActivity('b', live('1001'), SAFARI);
  await sessions.deleteSession('b');
  expect((await devices.listSessionDevices('1001', 'a', live('1001'))).map((d) => d.current)).toEqual([true]);
  const key = (await direct.keys('arrakis:session-devices:*'))[0];
  expect(await direct.hlen(key)).toBe(1);
  expect(await direct.ttl(key)).toBeGreaterThan(29 * 86_400);

  await sessions.revokeAllSessionsForUser('1001');
  await devices.clearSessionDevices('1001');
  expect(await sessions.readSession('a')).toBeNull();
  expect(await direct.exists(key)).toBe(0);
});

it('writes activity at most once per interval and keeps the list bounded', async () => {
  await sessions.saveSession('busy', live('1001'));
  await devices.recordSessionActivity('busy', live('1001'), FIREFOX);
  const key = (await direct.keys('arrakis:session-devices:*'))[0];
  const first = await direct.hgetall(key);
  await devices.recordSessionActivity('busy', live('1001'), SAFARI);
  expect(await direct.hgetall(key)).toEqual(first);

  for (let i = 0; i < 55; i += 1) await devices.recordSessionActivity(`s${i}`, live('1001'), FIREFOX);
  expect(await direct.hlen(key)).toBeLessThanOrEqual(50);
});
