import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/staff-roles';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';

const config = vi.hoisted(() => ({
  BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined,
  OWNER_DISCORD_USER_IDS: '100000000000000001' as string | undefined,
  OWNER_DISCORD_ROLE_IDS: '200000000000000001' as string | undefined,
  ADMINISTRATOR_DISCORD_ROLE_IDS: '200000000000000002, 200000000000000003' as string | undefined,
  MODERATOR_DISCORD_ROLE_IDS: undefined as string | undefined,
}));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));

async function call(authorization?: string, url = '/api/v1/bot/staff-roles') {
  const res = responseMock();
  await route({ method: 'GET', url, headers: { authorization } }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 9, retryAfter: 60 });
});

it('needs the bot token', async () => {
  expect((await call()).res.statusCode).toBe(401);
  expect((await call('Bearer wrong')).res.statusCode).toBe(401);
});

it('serves the role IDs per tier, never owner user IDs, and takes no parameters', async () => {
  const { res, body } = await call(`Bearer ${config.BOT_API_TOKEN}`);
  expect(res.statusCode).toBe(200);
  expect(body).toEqual({
    ok: true,
    apiVersion: '1',
    tiers: {
      owner: ['200000000000000001'],
      administrator: ['200000000000000002', '200000000000000003'],
      moderator: [],
    },
  });
  expect(JSON.stringify(body)).not.toContain(config.OWNER_DISCORD_USER_IDS);
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, '/api/v1/bot/staff-roles?x=1')).res.statusCode).toBe(400);
});

it('answers 429 when the budget is spent', async () => {
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: false, remaining: 0, retryAfter: 30 });
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`)).res.statusCode).toBe(429);
});
