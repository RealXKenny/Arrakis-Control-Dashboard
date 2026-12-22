import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/**
 * Weekly community jackpot (#126) on a real Redis: the per-round Lua contribution, the once-only draw record and the
 * payout as an idempotent bank vault step (the real vault script, so a repeated tick cannot pay twice).
 */

const audit = vi.hoisted(() => ({ recordAudit: vi.fn() }));
vi.mock('../../src/lib/assert-server', () => ({}));
vi.mock('../../src/lib/security/audit', () => audit);
vi.mock('../../src/config/env', async (original) => {
  const actual = await original<typeof import('../../src/config/env')>();
  return {
    ...actual,
    getServerEnv: () => ({ ...actual.getServerEnv(), BANK_ENABLED: true, CASINO_JACKPOT_SHARE_BPS: 200 }),
  };
});

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let jackpot: typeof import('../../src/features/casino/server/jackpot-store');
let bank: typeof import('../../src/features/bank/server/vault-store');

const WEEK = Date.UTC(2027, 1, 1, 5); // Monday 12:00 AM Eastern
const NEXT = WEEK + 7 * 86_400_000;

beforeAll(async () => {
  direct = connectDirect(target);
  jackpot = await import('../../src/features/casino/server/jackpot-store');
  bank = await import('../../src/features/bank/server/vault-store');
});
beforeEach(async () => {
  await direct.flushdb();
  audit.recordAudit.mockClear();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('casino weekly jackpot on Redis (#126)', () => {
  it('counts pot and tickets atomically per round, with an expiry', async () => {
    await Promise.all(
      Array.from({ length: 20 }, (_, index) =>
        jackpot.contributeToJackpot({ owner: index % 2 ? 'member-b' : 'member-a', wager: '1000' }, WEEK + 3_600_000),
      ),
    );
    const key = 'arrakis:casino-jackpot:v1:week:2027-02-01';
    expect(await direct.hgetall(key)).toEqual({ pot: '400', tickets: '20', 't:member-a': '10', 't:member-b': '10' });
    expect(await direct.pttl(key)).toBeGreaterThan(9 * 7 * 86_400_000);
  });

  it('draws once and credits the winner’s bank vault exactly once', async () => {
    await jackpot.contributeToJackpot({ owner: 'member-a', wager: '5000' }, WEEK + 1);
    await jackpot.contributeToJackpot({ owner: 'member-b', wager: '5000' }, WEEK + 2);
    expect(await jackpot.tickJackpot(NEXT + 1, () => 1)).toEqual({ drawn: 1, paid: 1, waiting: 0 });
    expect(await jackpot.tickJackpot(NEXT + 2, () => 0)).toEqual({ drawn: 0, paid: 0, waiting: 0 });
    const draw = await jackpot.loadJackpotDraw('2027-02-01');
    expect(draw).toMatchObject({ winner: 'member-b', pot: '200', tickets: 2 });
    expect(await direct.pttl('arrakis:casino-jackpot:v1:draw:2027-02-01')).toBeGreaterThan(25 * 7 * 86_400_000);
    expect((await bank.readVault('member-b')).solaris).toBe('200');
    // Paying the same week again through the vault is a replay: the balance does not move.
    await bank.vaultStore.apply('member-b', { type: 'credit_solaris', key: 'jackpot:2027-02-01', amount: 200n });
    expect((await bank.readVault('member-b')).solaris).toBe('200');
    expect((await bank.readVault('member-a')).solaris).toBe('0');
    const events = audit.recordAudit.mock.calls.map(([event]) => (event as { event: string }).event);
    expect(events).toEqual(['casino.jackpot_drawn', 'casino.jackpot_paid']);
  });
});
