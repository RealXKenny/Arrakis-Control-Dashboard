import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/heartbeat';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { saveBotHeartbeat } from '../../src/features/server-status/server/bot-heartbeat';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/features/server-status/server/bot-heartbeat', async (original) => ({
  ...(await original<typeof import('../../src/features/server-status/server/bot-heartbeat')>()),
  saveBotHeartbeat: vi.fn(),
}));

const heartbeat = {
  version: '2.0.23',
  intervalSeconds: 60,
  startedAt: '2026-12-08T01:00:00.000Z',
  gateway: { ready: true, pingMs: 42 },
  database: { configured: true, healthy: true },
  chatBridge: { configured: true, connected: false },
  music: { configured: false, connected: false },
  eventLoopP99Ms: 12,
  memoryMb: 300,
};

async function call(authorization: string | undefined, body: unknown) {
  const res = responseMock();
  await route({ method: 'POST', url: '/api/v1/bot/heartbeat', headers: { authorization }, body }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 29, retryAfter: 60 });
});

it('needs the bot token', async () => {
  expect((await call(undefined, heartbeat)).res.statusCode).toBe(401);
  expect(saveBotHeartbeat).not.toHaveBeenCalled();
});

it('stores a valid check-in and refuses anything extra', async () => {
  const ok = await call(`Bearer ${config.BOT_API_TOKEN}`, heartbeat);
  expect(ok.res.statusCode).toBe(200);
  expect(ok.body).toEqual({ ok: true, apiVersion: '1' });
  expect(saveBotHeartbeat).toHaveBeenCalledWith(heartbeat);
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, { ...heartbeat, guildName: 'x' })).res.statusCode).toBe(400);
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, { ...heartbeat, version: 'latest' })).res.statusCode).toBe(400);
});

it('takes command totals from bot 2.1.1 and still takes check-ins without them (#95)', async () => {
  const withCounts = { ...heartbeat, version: '2.1.1', commands: { total: 1284, errors: 3 } };
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, withCounts)).res.statusCode).toBe(200);
  expect(saveBotHeartbeat).toHaveBeenCalledWith(withCounts);
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, heartbeat)).res.statusCode).toBe(200);
  for (const commands of [
    { total: -1, errors: 0 },
    { total: 1.5, errors: 0 },
    { total: 1, errors: 0, user: 'x' },
  ])
    expect((await call(`Bearer ${config.BOT_API_TOKEN}`, { ...heartbeat, commands })).res.statusCode).toBe(400);
});

it('takes command reply times from bot 2.1.1 and refuses anything but names and numbers (#146)', async () => {
  const replies = {
    windowMinutes: 60,
    count: 3,
    p50Ms: 120,
    p95Ms: 1400,
    underOneSecond: 2,
    commands: [
      { name: 'bank balance', count: 2, p50Ms: 120, p95Ms: 300, underOneSecond: 2 },
      { name: 'Report message', count: 1, p50Ms: 1400, p95Ms: 1400, underOneSecond: 0 },
    ],
  };
  const withReplies = { ...heartbeat, version: '2.1.1', replies };
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, withReplies)).res.statusCode).toBe(200);
  expect(saveBotHeartbeat).toHaveBeenCalledWith(withReplies);
  const empty = { windowMinutes: 60, count: 0, p50Ms: null, p95Ms: null, underOneSecond: 0, commands: [] };
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`, { ...heartbeat, replies: empty })).res.statusCode).toBe(200);
  const command = replies.commands[0];
  for (const bad of [
    { ...replies, p95Ms: -1 },
    { ...replies, member: '123' },
    { ...replies, commands: [{ ...command, name: '<@123456789012345678>' }] },
    { ...replies, commands: [{ ...command, userId: '1' }] },
    { ...replies, commands: Array.from({ length: 26 }, (_, index) => ({ ...command, name: `c${index}` })) },
  ])
    expect((await call(`Bearer ${config.BOT_API_TOKEN}`, { ...heartbeat, replies: bad })).res.statusCode).toBe(400);
});
