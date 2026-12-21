import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/factions';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { readFactionSplit } from '../../src/features/factions/server/split';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/features/factions/server/split', () => ({ readFactionSplit: vi.fn() }));

async function call(authorization?: string, url = '/api/v1/bot/factions') {
  const res = responseMock();
  await route({ method: 'GET', url, headers: { authorization } }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 29, retryAfter: 60 });
  vi.mocked(readFactionSplit).mockResolvedValue({
    data: { atreides: 12, harkonnen: 9, unaligned: 4, unknown: 1, truncated: false },
    fetchedAt: Date.parse('2026-12-06T20:00:00Z'),
    attemptedAt: Date.parse('2026-12-06T20:00:00Z'),
    state: 'fresh',
    refreshFailed: false,
  });
});

it('needs the bot token', async () => {
  expect((await call()).res.statusCode).toBe(401);
  expect(readFactionSplit).not.toHaveBeenCalled();
});

it('serves the faction counts and takes no parameters', async () => {
  const { res, body } = await call(`Bearer ${config.BOT_API_TOKEN}`);
  expect(res.statusCode).toBe(200);
  expect(body).toEqual({
    ok: true,
    apiVersion: '1',
    fetchedAt: '2026-12-06T20:00:00.000Z',
    atreides: 12,
    harkonnen: 9,
    unaligned: 4,
    unknown: 1,
    truncated: false,
  });
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, '/api/v1/bot/factions?x=1')).res.statusCode).toBe(400);
});
