import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/reminders';
import { responseMock } from '../helpers/response';
import { reminderFeed } from '../../src/features/guilds/server/discord-reminders';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { upkeepAlertFeed } from '../../src/features/upkeep/server/watch';
import { marketAlertFeed } from '../../src/features/market/server/alert-watch';
import { readAccountLocales } from '../../src/features/language/server/locale';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/features/guilds/server/discord-reminders', () => ({
  reminderFeed: vi.fn(),
  REMINDER_WINDOW_MS: 900_000,
  ANNOUNCE_WINDOW_MS: 7_200_000,
}));
vi.mock('../../src/features/upkeep/server/watch', () => ({ upkeepAlertFeed: vi.fn() }));
vi.mock('../../src/features/market/server/alert-watch', () => ({ marketAlertFeed: vi.fn() }));
vi.mock('../../src/features/language/server/locale', () => ({ readAccountLocales: vi.fn() }));
const dms = vi.hoisted(() => ({ apply: vi.fn(async (items: unknown[]) => ({ items, held: false })) }));
vi.mock('../../src/features/inbox/server/discord-dms-store', () => ({ applyDmSettings: dms.apply }));
vi.mock('../../src/features/inbox/server/dm-digest', () => ({
  routeDigests: vi.fn(async (items: unknown[]) => ({ items, held: false })),
}));
vi.mock('../../src/features/inbox/server/dm-quiet', () => ({
  routeQuietHours: vi.fn(async (items: unknown[]) => ({ items, held: false })),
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
  vi.mocked(upkeepAlertFeed).mockResolvedValue([]);
  vi.mocked(marketAlertFeed).mockResolvedValue([]);
  vi.mocked(readAccountLocales).mockResolvedValue({});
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

it('adds queued low-upkeep DMs after the guild reminders, and still answers when they are unavailable', async () => {
  const upkeep = { id: 'upkeep-low:a', kind: 'upkeep-low' } as never;
  vi.mocked(upkeepAlertFeed).mockResolvedValueOnce([upkeep]);
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`)).body.items).toEqual([upkeep]);
  vi.mocked(upkeepAlertFeed).mockRejectedValueOnce(new Error('redis down'));
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`)).body.items).toEqual([]);
});

it('adds queued market price DMs after the upkeep DMs, and still answers when they are unavailable', async () => {
  const upkeep = { id: 'upkeep-low:a', kind: 'upkeep-low' } as never;
  const market = { id: 'market-price:a', kind: 'market-price' } as never;
  vi.mocked(upkeepAlertFeed).mockResolvedValueOnce([upkeep]);
  vi.mocked(marketAlertFeed).mockResolvedValueOnce([market]);
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`)).body.items).toEqual([upkeep, market]);
  vi.mocked(marketAlertFeed).mockRejectedValueOnce(new Error('redis down'));
  expect((await call(`Bearer ${config.BOT_API_TOKEN}`)).body.items).toEqual([]);
});

it('tells the bot the dashboard language each DM recipient picked', async () => {
  const dm = {
    id: 'r1',
    kind: 'event-reminder',
    delivery: { mode: 'dm', channelId: null },
    recipients: ['345678901234567890', '345678901234567891'],
  };
  const channel = {
    id: 'r2',
    kind: 'poll-opened',
    delivery: { mode: 'channel', channelId: '1' },
    recipients: ['345678901234567890'],
  };
  vi.mocked(reminderFeed).mockResolvedValueOnce([dm, channel] as never);
  vi.mocked(readAccountLocales).mockResolvedValueOnce({ '345678901234567890': 'de' });
  const { body } = await call(`Bearer ${config.BOT_API_TOKEN}`);
  expect(body.items[0]).toMatchObject({ id: 'r1', locales: { '345678901234567890': 'de' } });
  expect(body.items[1].locales).toBeUndefined();
});

it('leaves out DM recipients who turned that kind of DM off (#85)', async () => {
  vi.mocked(reminderFeed).mockResolvedValue([]);
  vi.mocked(upkeepAlertFeed).mockResolvedValue([
    { id: 'u1', kind: 'upkeep-low', delivery: { mode: 'dm', channelId: null }, recipients: ['100000000000000001'] },
  ] as never);
  vi.mocked(marketAlertFeed).mockResolvedValue([]);
  vi.mocked(readAccountLocales).mockResolvedValue({});
  dms.apply.mockResolvedValueOnce({ items: [], held: false });
  const { body } = await call('Bearer independent-bot-credential-32-characters');
  expect(dms.apply).toHaveBeenCalledWith([expect.objectContaining({ id: 'u1' })], expect.any(Function));
  expect(body.items).toEqual([]);
});
