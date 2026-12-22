import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/** The daily stake limit scripts (#125) against real Redis: counting, the 24-hour wait, release and fail-closed. */
const target = integrationTarget();
configureApplication(target);
vi.mock('../../src/lib/assert-server', () => ({}));

let direct: Redis;
let limits: typeof import('../../src/features/casino/server/play-limits');

beforeAll(async () => {
  direct = connectDirect(target);
  limits = await import('../../src/features/casino/server/play-limits');
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});
beforeEach(async () => {
  await direct.flushdb();
});

const O = '400000000000000004';
const S = 'arrakis';
const NOON = Date.parse('2027-02-10T12:00:00.000Z');
const HOUR = 3_600_000;
const code = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return (error as { code?: string }).code;
  }
  return 'NO_ERROR';
};

describe('Redis casino daily limits', () => {
  it('counts every stake once per key, refuses the one that would pass the limit, and resets at 12:00 AM Eastern', async () => {
    await limits.setDailyLimit(O, S, '1000', NOON);
    let clock = NOON;
    const port = limits.stakeLimitPort(() => clock);
    await port.claim(O, S, 'r_a.reserve0', 600n);
    await port.claim(O, S, 'r_a.reserve0', 600n); // a retry counts once
    expect(await code(port.claim(O, S, 'r_b.reserve0', 401n))).toBe('DAILY_LIMIT');
    await port.claim(O, S, 'r_b.reserve0', 400n); // exactly up to the limit
    expect((await limits.readPlayLimits(O, S, NOON)).usedToday).toBe('1000');
    expect(await limits.dailyLimitReached(O, S, NOON)).toBe(true);
    // The stakes key expires on its own; nothing is kept beyond two days.
    const ttl = await direct.ttl(`arrakis:{casino:${O}:${S}}:stakes:2027-02-10`);
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(2 * 86_400);
    clock = Date.parse('2027-02-11T05:00:01.000Z');
    await port.claim(O, S, 'r_c.reserve0', 1000n);
    expect((await limits.readPlayLimits(O, S, clock)).usedToday).toBe('1000');
    expect((await limits.readPlayLimits(O, S, clock)).resetsAt).toBe(Date.parse('2027-02-12T05:00:00.000Z'));
  });

  it('gives back a released stake once, and two concurrent stakes cannot both fit', async () => {
    await limits.setDailyLimit(O, S, '1000', NOON);
    const port = limits.stakeLimitPort(() => NOON);
    await port.claim(O, S, 'r_a.reserve0', 700n);
    await port.release(O, S, 'r_a.reserve0');
    await port.release(O, S, 'r_a.reserve0');
    expect((await limits.readPlayLimits(O, S, NOON)).usedToday).toBe('0');
    const results = await Promise.all([
      code(port.claim(O, S, 'r_x.reserve0', 600n)),
      code(port.claim(O, S, 'r_y.reserve0', 600n)),
    ]);
    expect(results.sort()).toEqual(['DAILY_LIMIT', 'NO_ERROR']);
    expect((await limits.readPlayLimits(O, S, NOON)).usedToday).toBe('600');
  });

  it('counts stakes without a limit, so a limit set later in the day already includes them', async () => {
    const port = limits.stakeLimitPort(() => NOON);
    await port.claim(O, S, 'r_a.reserve0', 5_000n);
    expect((await limits.readPlayLimits(O, S, NOON)).dailyLimit).toBeNull();
    await limits.setDailyLimit(O, S, '4000', NOON + HOUR);
    expect(await limits.dailyLimitReached(O, S, NOON + HOUR)).toBe(true);
    expect(await code(port.claim(O, S, 'r_b.reserve0', 1n))).toBe('DAILY_LIMIT');
  });

  it('lowers at once but raises or removes only after 24 hours', async () => {
    expect((await limits.setDailyLimit(O, S, '5000', NOON)).applied).toBe('now');
    expect((await limits.setDailyLimit(O, S, '2000', NOON)).applied).toBe('now');
    const raised = await limits.setDailyLimit(O, S, '9000', NOON + HOUR);
    expect(raised.applied).toBe('pending');
    expect(raised.limits).toMatchObject({ dailyLimit: '2000', pending: { limit: '9000', from: NOON + 25 * HOUR } });
    // Still the lower limit an hour before the wait ends.
    expect((await limits.readPlayLimits(O, S, NOON + 24 * HOUR)).dailyLimit).toBe('2000');
    expect(await limits.readPlayLimits(O, S, NOON + 25 * HOUR)).toMatchObject({ dailyLimit: '9000', pending: null });

    const removed = await limits.setDailyLimit(O, S, null, NOON + 26 * HOUR);
    expect(removed.limits).toMatchObject({ dailyLimit: '9000', pending: { limit: null } });
    // Lowering while a removal waits applies at once and cancels the removal.
    expect((await limits.setDailyLimit(O, S, '100', NOON + 27 * HOUR)).limits).toMatchObject({
      dailyLimit: '100',
      pending: null,
    });
    await limits.setDailyLimit(O, S, null, NOON + 28 * HOUR);
    expect((await limits.readPlayLimits(O, S, NOON + 52 * HOUR)).dailyLimit).toBeNull();
  });

  it('applies a finished wait inside the stake check, not only when the page is read', async () => {
    await limits.setDailyLimit(O, S, '100', NOON);
    await limits.setDailyLimit(O, S, '1000', NOON);
    const port = limits.stakeLimitPort(() => NOON + 25 * HOUR);
    await port.claim(O, S, 'r_a.reserve0', 900n);
    expect(await direct.hget(`arrakis:{casino:${O}:${S}}:limits`, 'dailyLimit')).toBe('1000');
  });

  it('refuses malformed limits and fails closed when the stored limit is unreadable', async () => {
    expect(await code(limits.setDailyLimit(O, S, '0', NOON))).toBe('INVALID_REQUEST');
    expect(await code(limits.setDailyLimit(O, S, '01', NOON))).toBe('INVALID_REQUEST');
    expect(await code(limits.setDailyLimit(O, S, '1000000000001', NOON))).toBe('INVALID_REQUEST');
    await direct.set(`arrakis:{casino:${O}:${S}}:limits`, 'not a hash');
    expect(await code(limits.readPlayLimits(O, S, NOON))).toBe('LIMITS_UNAVAILABLE');
    expect(await code(limits.stakeLimitPort(() => NOON).claim(O, S, 'r_a.reserve0', 1n))).toBe('LIMITS_UNAVAILABLE');
  });
});
