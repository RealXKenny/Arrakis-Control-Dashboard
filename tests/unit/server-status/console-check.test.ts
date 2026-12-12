import { afterEach, expect, it, vi } from 'vitest';

const request = vi.fn();
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ LOG_LEVEL: 'FATAL', DUNE_API_URL: 'https://console.example', DUNE_API_KEY: 'test-key' }),
}));
vi.mock('../../../src/features/server-status/server/bot-heartbeat', () => ({ readBotHeartbeat: async () => null }));
vi.mock('../../../src/server/integrations/dune', async (load) => ({
  ...(await load<typeof import('../../../src/server/integrations/dune')>()),
  getDuneClient: () => ({ request }),
}));

import { CONSOLE_STATUS_TIMEOUT_MS, runStatusChecks } from '../../../src/features/server-status/server/checks';

afterEach(() => {
  request.mockReset();
  vi.useRealTimers();
});

it('counts a slow but successful Console answer as operational and waits up to the Console client timeout', async () => {
  vi.useFakeTimers();
  request.mockImplementation(async (_method: string, path: string) => {
    if (path.startsWith('/api/server/status')) {
      await new Promise((resolve) => setTimeout(resolve, 6_000));
      return {};
    }
    throw new Error('no realtime feed in this test');
  });
  const pending = runStatusChecks();
  await vi.advanceTimersByTimeAsync(6_000);
  const { components } = await pending;
  const consoleApi = components.find((component) => component.id === 'console-api');
  expect(consoleApi).toMatchObject({ state: 'operational' });
  expect(consoleApi?.latencyMs).toBeGreaterThanOrEqual(6_000);
  expect(CONSOLE_STATUS_TIMEOUT_MS).toBe(20_000);
  expect(request).toHaveBeenCalledWith('GET', '/api/server/status?raw=0', {
    timeoutMs: CONSOLE_STATUS_TIMEOUT_MS,
    retryRead: false,
  });
});
