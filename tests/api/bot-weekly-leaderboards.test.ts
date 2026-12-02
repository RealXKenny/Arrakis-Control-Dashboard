import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/weekly-leaderboards';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { weeklyView } from '../../src/features/solaris/server/http';
import { dungeonWeeklyView } from '../../src/features/dungeons/server/http';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/features/solaris/server/http', () => ({ weeklyView: vi.fn() }));
vi.mock('../../src/features/dungeons/server/http', () => ({ dungeonWeeklyView: vi.fn() }));

async function call(authorization?: string, url = '/api/v1/bot/weekly-leaderboards') {
  const res = responseMock();
  await route({ method: 'GET', url, headers: { authorization } }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

const week = (standings: unknown[]) => ({ id: '2026-11-30', startsAt: 1, endsAt: 2, updatedAt: null, standings });

beforeEach(() => {
  vi.clearAllMocks();
  config.BOT_API_TOKEN = 'independent-bot-credential-32-characters';
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 29, retryAfter: 60 });
  vi.mocked(weeklyView).mockResolvedValue({
    rows: [{ id: '501', name: 'Chani', gain: '9' }],
    body: {
      ok: true,
      week: week(Array.from({ length: 30 }, (_, index) => ({ rank: index + 1, name: `P${index}`, gain: '1' }))),
      prizes: ['500000'],
      last: {
        id: '2026-11-23',
        winners: [{ place: 1, name: 'Vox', gain: '447216', prize: '500000', payment: 'paid' }],
      },
    },
  } as never);
  vi.mocked(dungeonWeeklyView).mockRejectedValue(new Error('down'));
});

it('needs the bot token', async () => {
  expect((await call()).res.statusCode).toBe(401);
  expect(weeklyView).not.toHaveBeenCalled();
});

it('serves both weekly boards, top ten only, without player ids', async () => {
  const { res, body } = await call(`Bearer ${config.BOT_API_TOKEN}`);
  expect(res.statusCode).toBe(200);
  expect(body).toMatchObject({ ok: true, apiVersion: '1', dungeons: null });
  expect(body.solaris.week.standings).toHaveLength(10);
  expect(body.solaris.last.winners[0]).toMatchObject({ name: 'Vox', payment: 'paid' });
  expect(JSON.stringify(body)).not.toContain('501');
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, '/api/v1/bot/weekly-leaderboards?x=1')).res.statusCode).toBe(
    400,
  );
});
