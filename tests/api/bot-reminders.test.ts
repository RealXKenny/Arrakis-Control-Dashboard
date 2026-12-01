import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/reminders';
import { responseMock } from '../helpers/response';
import { reminderFeed } from '../../src/features/guilds/server/discord-reminders';
import { checkRateLimit } from '../../src/lib/security/rate-limit';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/features/guilds/server/discord-reminders', () => ({
  reminderFeed: vi.fn(),
  REMINDER_WINDOW_MS: 900_000,
  ANNOUNCE_WINDOW_MS: 7_200_000,
}));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));

async function call(authorization?: string, url = '/api/v1/bot/reminders') {
  const res = responseMock();
  await route({ method: 'GET', url, headers: { authorization, cookie: 'dashboard_session=member' } }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  config.BOT_API_TOKEN = 'independent-bot-credential-32-characters';
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 29, retryAfter: 60 });
  vi.mocked(reminderFeed).mockResolvedValue([]);
});

it('needs the bot token and never a browser session (#29)', async () => {
  config.BOT_API_TOKEN = undefined;
  expect((await call()).res.statusCode).toBe(503);
  config.BOT_API_TOKEN = 'independent-bot-credential-32-characters';
  expect((await call()).res.statusCode).toBe(401);
  expect((await call('Bearer wrong')).res.statusCode).toBe(401);
  expect(reminderFeed).not.toHaveBeenCalled();
});

it('serves the versioned feed with its windows and refuses parameters', async () => {
  const { res, body } = await call(`Bearer ${config.BOT_API_TOKEN}`);
  expect(res.statusCode).toBe(200);
  expect(body).toMatchObject({ ok: true, apiVersion: '1', reminderWindowSeconds: 900, items: [] });
  expect(checkRateLimit).toHaveBeenCalledWith('bot:v1:reminders', { limit: 30, windowMs: 60000 });
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, '/api/v1/bot/reminders?x=1')).res.statusCode).toBe(400);
});
