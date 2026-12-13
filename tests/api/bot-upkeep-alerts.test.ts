import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/upkeep-alerts';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { getLinkedPlayer } from '../../src/features/player/server/linked-player';
import { readUpkeepAlerts, setDiscordUpkeepAlerts } from '../../src/features/upkeep/server/watch';
import { recordAudit } from '../../src/lib/security/audit';

const config = vi.hoisted(() => ({ BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined }));
vi.mock('../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dash.example', ...config }),
}));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: vi.fn() }));
vi.mock('../../src/features/upkeep/server/watch', () => ({
  readUpkeepAlerts: vi.fn(),
  setDiscordUpkeepAlerts: vi.fn(),
}));

const USER = '123456789012345678';
const GUILD = '223456789012345678';
async function call(body: unknown, authorization = `Bearer ${config.BOT_API_TOKEN}`) {
  const res = responseMock();
  await route({ method: 'POST', url: '/api/v1/bot/upkeep-alerts', headers: { authorization }, body }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 5, retryAfter: 60 });
  vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: true, pawnId: 7, controllerId: 8 } as never);
  vi.mocked(setDiscordUpkeepAlerts).mockResolvedValue(true);
  vi.mocked(readUpkeepAlerts).mockResolvedValue(true);
});

it('needs the bot token and a well-formed member', async () => {
  expect((await call({ userId: USER, guildId: GUILD, action: 'on' }, 'Bearer wrong')).res.statusCode).toBe(401);
  expect((await call({ userId: 'abc', guildId: GUILD, action: 'on' })).res.statusCode).toBe(400);
  expect((await call({ userId: USER, guildId: GUILD, action: 'maybe' })).res.statusCode).toBe(400);
  expect((await call({ userId: USER, guildId: GUILD, action: 'on', extra: 1 })).res.statusCode).toBe(400);
  expect(setDiscordUpkeepAlerts).not.toHaveBeenCalled();
});

it('turns DMs on only after a fresh link check, and audits the change', async () => {
  const { body } = await call({ userId: USER, guildId: GUILD, username: 'muaddib', action: 'on' });
  expect(body).toEqual({ ok: true, apiVersion: '1', status: 'ok', enabled: true, url: 'https://dash.example/upkeep' });
  expect(getLinkedPlayer).toHaveBeenCalledWith(
    expect.objectContaining({ userId: USER, guildId: GUILD, roleIds: [] }),
    expect.anything(),
  );
  expect(setDiscordUpkeepAlerts).toHaveBeenCalledWith(
    { userId: USER, guildId: GUILD, username: 'muaddib', roleIds: [] },
    true,
  );
  expect(recordAudit).toHaveBeenCalledWith(
    expect.objectContaining({
      event: 'upkeep.alerts_changed',
      actor: USER,
      data: { enabled: true, source: 'discord' },
    }),
  );
});

it('refuses to enrol an unlinked member and says when the link check fails', async () => {
  vi.mocked(getLinkedPlayer).mockResolvedValueOnce({ linked: false } as never);
  expect((await call({ userId: USER, guildId: GUILD, action: 'on' })).body).toMatchObject({ status: 'unlinked' });
  vi.mocked(getLinkedPlayer).mockRejectedValueOnce(new Error('adapter down'));
  expect((await call({ userId: USER, guildId: GUILD, action: 'on' })).body).toMatchObject({ status: 'unavailable' });
  expect(setDiscordUpkeepAlerts).not.toHaveBeenCalled();
});

it('turns DMs off and answers status without a link check', async () => {
  expect((await call({ userId: USER, guildId: GUILD, action: 'off' })).body).toMatchObject({ enabled: false });
  expect(setDiscordUpkeepAlerts).toHaveBeenCalledWith(expect.objectContaining({ userId: USER }), false);
  expect((await call({ userId: USER, guildId: GUILD, action: 'status' })).body).toMatchObject({ enabled: true });
  expect(getLinkedPlayer).not.toHaveBeenCalled();
});

it('answers unavailable when Redis cannot store the choice, and limits each member', async () => {
  vi.mocked(setDiscordUpkeepAlerts).mockResolvedValueOnce(false);
  expect((await call({ userId: USER, guildId: GUILD, action: 'off' })).body).toMatchObject({ status: 'unavailable' });
  vi.mocked(checkRateLimit).mockResolvedValueOnce({ allowed: true, remaining: 1, retryAfter: 60 });
  vi.mocked(checkRateLimit).mockResolvedValueOnce({ allowed: false, remaining: 0, retryAfter: 30 });
  // The API wrapper rewrites refusals; the bot reads the 429 itself as "try again shortly".
  expect((await call({ userId: USER, guildId: GUILD, action: 'status' })).res.statusCode).toBe(429);
  expect(readUpkeepAlerts).not.toHaveBeenCalled();
});
