import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let guard: typeof import('../../src/server/webhook-guard');

const refused = () => new Response('{}', { status: 401 });
const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

beforeAll(async () => {
  direct = connectDirect(target);
  guard = await import('../../src/server/webhook-guard');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('webhook abuse limits in Redis (#119)', () => {
  it('blocks after five refusals, opens one incident and keeps it open on later refusals', async () => {
    const keys = guard.webhookGuardKeys('kofi', '203.0.113.7');
    for (let strike = 0; strike < 4; strike += 1)
      await guard.refuseWebhook('kofi', '203.0.113.7', 'bad-secret', refused());
    expect(await guard.webhookPenalty('kofi', '203.0.113.7')).toBe(0);
    expect(await direct.exists(keys.incident)).toBe(0);
    await guard.refuseWebhook('kofi', '203.0.113.7', 'bad-secret', refused());
    const penalty = await guard.webhookPenalty('kofi', '203.0.113.7');
    expect(penalty).toBeGreaterThan(890);
    expect(penalty).toBeLessThanOrEqual(900);
    const incident = await direct.get(keys.incident);
    expect(incident).toMatch(/^[0-9a-f-]{36}$/);
    const strikeTtl = await direct.pttl(keys.strikes);
    expect(strikeTtl).toBeGreaterThan(0);
    expect(strikeTtl).toBeLessThanOrEqual(10 * 60_000);
    // A refusal while blocked keeps the same incident (same id) and renews its quiet hour.
    await direct.pexpire(keys.incident, 1_000);
    await guard.refuseWebhook('kofi', '203.0.113.7', 'blocked', refused());
    expect(await direct.get(keys.incident)).toBe(incident);
    expect(await direct.pttl(keys.incident)).toBeGreaterThan(59 * 60_000);
    await settle();
  });

  it('opens an incident for twenty refusals from different addresses without blocking any', async () => {
    for (let n = 1; n <= 20; n += 1) await guard.refuseWebhook('release', `192.0.2.${n}`, 'bad-secret', refused());
    expect(await direct.exists(guard.webhookGuardKeys('release', '192.0.2.1').incident)).toBe(1);
    expect(await guard.webhookPenalty('release', '192.0.2.1')).toBe(0);
    await settle();
  });

  it('never blocks the unknown address', async () => {
    for (let n = 0; n < 6; n += 1) await guard.refuseWebhook('dune-docker', 'unknown', 'bad-secret', refused());
    expect(await direct.exists(guard.webhookGuardKeys('dune-docker', 'unknown').block)).toBe(0);
    expect(await guard.webhookPenalty('dune-docker', 'unknown')).toBe(0);
    await settle();
  });
});
