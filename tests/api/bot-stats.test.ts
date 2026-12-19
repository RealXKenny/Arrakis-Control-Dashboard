import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/stats';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { saveBotStats } from '../../src/features/bot/server/bot-stats-store';
import { botFeed } from '../../src/features/staff/server/dashboard';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/features/bot/server/bot-stats-store', async (original) => ({
  ...(await original<typeof import('../../src/features/bot/server/bot-stats-store')>()),
  saveBotStats: vi.fn(),
}));

const days = Array.from({ length: 14 }, (_, index) => index);
const stats = {
  version: '2.0.24',
  collectedAt: '2026-12-08T20:00:00.000Z',
  members: { total: 812, online: 120 },
  tickets: {
    open: 4,
    unclaimed: 1,
    opened24h: 2,
    opened7d: 9,
    closed7d: 8,
    medianCloseHours7d: 5.5,
    openedPerDay: days,
    byCategory: [{ label: 'Bug', value: 3 }],
  },
  suggestions: { posts: 40, new7d: 3, inProgress: 2, implemented: 11 },
  giveaways: null,
  honeypot: { caught24h: 1, caught7d: 4, caught30d: 9 },
  applications: { pending: 2, decided30d: 5 },
  reminders: { pending: 7 },
  levels: { members: 300, active7d: 90 },
  messages: { archived24h: 1500, deleted24h: 12, perDay: days },
  voiceRooms: { active: 3 },
};

async function call(authorization: string | undefined, body: unknown) {
  const res = responseMock();
  await route({ method: 'POST', url: '/api/v1/bot/stats', headers: { authorization }, body }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 5, retryAfter: 60 });
});

it('needs the bot token', async () => {
  expect((await call(undefined, stats)).res.statusCode).toBe(401);
  expect(saveBotStats).not.toHaveBeenCalled();
});

it('stores valid counts, drops unknown sections and refuses bad numbers', async () => {
  const ok = await call(`Bearer ${config.BOT_API_TOKEN}`, { ...stats, futureSection: { count: 1 } });
  expect(ok.res.statusCode).toBe(200);
  expect(ok.body).toEqual({ ok: true, apiVersion: '1' });
  expect(saveBotStats).toHaveBeenCalledWith(stats);
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, { ...stats, reminders: { pending: -1 } })).res.statusCode).toBe(
    400,
  );
  expect(
    (await call(`Bearer ${config.BOT_API_TOKEN}`, { ...stats, messages: { ...stats.messages, perDay: [1] } })).res
      .statusCode,
  ).toBe(400);
});

it('takes the 30-day command usage (#142) and refuses bad names, extra fields and long lists', async () => {
  const commandUsage = {
    days: 30,
    since: '2026-11-09',
    total: 12,
    used: [
      { name: 'bank balance', uses: 10 },
      { name: 'Report message', uses: 2 },
    ],
    unused: ['server broadcast'],
  };
  const auth = `Bearer ${config.BOT_API_TOKEN}`;
  expect((await call(auth, { ...stats, commandUsage })).res.statusCode).toBe(200);
  expect(saveBotStats).toHaveBeenLastCalledWith({ ...stats, commandUsage });
  expect((await call(auth, { ...stats, commandUsage: null })).res.statusCode).toBe(200);
  const bad = [
    { ...commandUsage, used: [{ name: '<@123>', uses: 1 }] },
    { ...commandUsage, used: [{ name: 'help', uses: 1, user: 'x' }] },
    { ...commandUsage, unused: ['@everyone'] },
    { ...commandUsage, since: 'June' },
    { ...commandUsage, total: -1 },
    { ...commandUsage, guildId: '1' },
    { ...commandUsage, unused: Array.from({ length: 301 }, (_, index) => `command ${index}`) },
  ];
  for (const section of bad) expect((await call(auth, { ...stats, commandUsage: section })).res.statusCode).toBe(400);
});

it('labels the 14 days up to when the bot collected them and marks a stale feed', () => {
  const receivedAt = Date.parse(stats.collectedAt);
  const feed = botFeed({ ...stats, receivedAt }, receivedAt + 60_000);
  expect(feed?.fresh).toBe(true);
  expect(feed?.dayLabels).toHaveLength(14);
  expect(feed?.dayLabels.at(-1)).toBe('12-08');
  expect(feed?.dayLabels[0]).toBe('11-25');
  expect(botFeed({ ...stats, receivedAt }, receivedAt + 3_600_000)?.fresh).toBe(false);
  expect(botFeed(null, receivedAt)).toBeNull();
});
