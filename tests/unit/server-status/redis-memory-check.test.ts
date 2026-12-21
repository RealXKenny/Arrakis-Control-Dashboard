import { afterEach, expect, it, vi } from 'vitest';

const { checkRedisMemory } = vi.hoisted(() => ({ checkRedisMemory: vi.fn() }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => ({ command: async () => 'PONG' }) }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL' }) }));
vi.mock('../../../src/features/server-status/server/bot-heartbeat', () => ({ readBotHeartbeat: async () => null }));
vi.mock('../../../src/features/server-status/server/redis-memory', () => ({ checkRedisMemory }));

import { runStatusChecks } from '../../../src/features/server-status/server/checks';
import { DETAILS } from '../../../src/features/server-status/model';

afterEach(() => checkRedisMemory.mockReset());
const redisCard = async () => (await runStatusChecks(5_000)).components.find((component) => component.id === 'redis');
const check = (percent: number, alerting: boolean) => ({
  reading: { checkedAt: 5_000, usedBytes: percent, limitBytes: 100, limitSource: 'maxmemory', percent, nodes: 1 },
  alert: { alerting, since: alerting ? 5_000 : null, peakPercent: alerting ? percent : null },
});

it('shows Redis as degraded with the memory sentence while the memory alert is on (#158)', async () => {
  checkRedisMemory.mockResolvedValue(check(83, true));
  expect(await redisCard()).toMatchObject({ state: 'degraded', detail: DETAILS.redisMemoryHigh, note: 'RAM 83%' });
  expect(checkRedisMemory).toHaveBeenCalledWith(5_000);
});

it('stays operational under the alert and shows the memory share', async () => {
  checkRedisMemory.mockResolvedValue(check(42, false));
  expect(await redisCard()).toMatchObject({ state: 'operational', detail: DETAILS.redisUp, note: 'RAM 42%' });
});

it('never turns an answering Redis into an outage when the memory read fails', async () => {
  checkRedisMemory.mockRejectedValue(new Error('INFO refused'));
  expect(await redisCard()).toMatchObject({ state: 'operational', detail: DETAILS.redisUp, note: null });
});
