import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/hall-of-fame';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { readHallOfFame } from '../../src/features/hall-of-fame/server/hall-of-fame';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/features/hall-of-fame/server/hall-of-fame', () => ({ readHallOfFame: vi.fn() }));

async function call(authorization?: string, url = '/api/v1/bot/hall-of-fame') {
  const res = responseMock();
  await route({ method: 'GET', url, headers: { authorization } }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 29, retryAfter: 60 });
  vi.mocked(readHallOfFame).mockResolvedValue({
    weeks: [{ weekId: '2026-11-23', solaris: [{ place: 1, name: 'Vox', gain: '9', prize: '5' }], dungeons: [] }],
    champions: { solaris: [{ name: 'Vox', wins: 1, podiums: 1 }], dungeons: [] },
    weeksKept: 8,
  });
});

it('needs the bot token', async () => {
  expect((await call()).res.statusCode).toBe(401);
  expect(readHallOfFame).not.toHaveBeenCalled();
});

it('serves the hall of fame and takes no parameters', async () => {
  const { res, body } = await call(`Bearer ${config.BOT_API_TOKEN}`);
  expect(res.statusCode).toBe(200);
  expect(body).toMatchObject({ ok: true, apiVersion: '1', weeksKept: 8 });
  expect(body.weeks[0].solaris[0]).toMatchObject({ name: 'Vox', place: 1 });
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, '/api/v1/bot/hall-of-fame?x=1')).res.statusCode).toBe(400);
});
