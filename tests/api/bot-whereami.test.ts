import { beforeEach, describe, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/whereami';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { getLinkedPlayer } from '../../src/features/player/server/linked-player';
import { consoleReplay } from '../helpers/console-replies';
import {
  RECENT_LOGOUT_MS,
  directoryState,
  parseConsoleTime,
  recentEnough,
  storedPosition,
} from '../../src/features/bot/server/whereami';

/** The bot's `/whereami` (#113): own character only, online or just logged out, over an encrypted Console. */
const config = vi.hoisted(() => ({
  BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined,
  DUNE_API_URL: 'https://console.example' as string | undefined,
  DISCORD_GUILD_ID: '223456789012345678',
}));
vi.mock('../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dash.example', ...config }),
}));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: vi.fn() }));
const request = vi.hoisted(() => vi.fn());
vi.mock('../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request }) }));

const USER = '123456789012345678';
const GUILD = '223456789012345678';
const NOW = Date.parse('2026-12-08T20:00:00.000Z');
async function call(query = `?userId=${USER}&guildId=${GUILD}`, authorization = `Bearer ${config.BOT_API_TOKEN}`) {
  const res = responseMock();
  await route({ method: 'GET', url: `/api/v1/bot/whereami${query}`, headers: { authorization } }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  config.DUNE_API_URL = 'https://console.example';
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 3, retryAfter: 60 });
  // The shared example world: "Arrakis Demo" is actor 101, online, standing in Hagga Basin.
  vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: true, pawnId: 101, controllerId: 201 } as never);
  const replay = consoleReplay();
  request.mockImplementation((method: string, path: string, options?: unknown) =>
    replay.request(method, path, options),
  );
});

describe('GET /api/v1/bot/whereami', () => {
  it('needs the bot token and Discord ids', async () => {
    expect((await call(undefined, 'Bearer wrong')).res.statusCode).toBe(401);
    expect((await call(`?userId=abc&guildId=${GUILD}`)).res.statusCode).toBe(400);
    expect((await call(`?userId=${USER}&guildId=${GUILD}&pawn=102`)).res.statusCode).toBe(400);
  });

  it("reads the Console example world for the member's own character", async () => {
    const { res, body } = await call();
    expect(res.statusCode).toBe(200);
    expect(body).toMatchObject({
      status: 'ok',
      online: true,
      lastSeenAt: '2026-12-08T19:59:30.250Z',
      map: 'HaggaBasin',
      place: { kind: 'region', name: 'Western Vermillius Gap' },
      position: { x: -120000, y: 60000, z: 2141 },
      url: 'https://dash.example/map/hagga-basin',
    });
    expect(request).toHaveBeenCalledWith('GET', '/api/players/101/position', expect.anything());
  });

  it('never reads positions for another server or over a plain remote Console connection', async () => {
    expect((await call(`?userId=${USER}&guildId=323456789012345678`)).body.status).toBe('disabled');
    config.DUNE_API_URL = 'http://console.example';
    expect((await call()).body.status).toBe('disabled');
    expect(request).not.toHaveBeenCalled();
    expect(getLinkedPlayer).not.toHaveBeenCalled();
  });

  it('answers unavailable when the member relinked to another character during the reads', async () => {
    vi.mocked(getLinkedPlayer)
      .mockResolvedValueOnce({ linked: true, pawnId: 101, controllerId: 201 } as never)
      .mockResolvedValueOnce({ linked: true, pawnId: 102, controllerId: 202 } as never);
    expect((await call()).body).toEqual({ ok: true, apiVersion: '1', status: 'unavailable' });
  });

  it('answers unavailable when the Console or the link check fails, and unlinked without a usable character', async () => {
    request.mockRejectedValueOnce(new Error('down'));
    expect((await call()).body.status).toBe('unavailable');
    vi.mocked(getLinkedPlayer).mockRejectedValueOnce(new Error('adapter down'));
    expect((await call()).body.status).toBe('unavailable');
    vi.mocked(getLinkedPlayer).mockResolvedValueOnce({ linked: true, pawnId: '../7' } as never);
    expect((await call()).body.status).toBe('unlinked');
  });

  it('keeps a member to four lookups a minute', async () => {
    vi.mocked(checkRateLimit).mockImplementation(async (key) =>
      key.startsWith('bot:v1:whereami:')
        ? { allowed: false, remaining: 0, retryAfter: 30 }
        : { allowed: true, remaining: 29, retryAfter: 60 },
    );
    const { res, body } = await call();
    expect(res.statusCode).toBe(429);
    expect(body).toMatchObject({ status: 'limited', retryAfter: 30 });
    expect(request).not.toHaveBeenCalled();
  });
});

describe('parseConsoleTime', () => {
  it('reads PostgreSQL text timestamps as UTC unless they carry a zone', () => {
    expect(parseConsoleTime('2026-12-08 19:58:00')).toBe(Date.parse('2026-12-08T19:58:00Z'));
    expect(parseConsoleTime('2026-12-08 19:58:00.123456')).toBe(Date.parse('2026-12-08T19:58:00.123Z'));
    expect(parseConsoleTime('2026-12-08 21:58:00+02')).toBe(Date.parse('2026-12-08T19:58:00Z'));
    expect(parseConsoleTime('2026-12-08 14:58:00-0500')).toBe(Date.parse('2026-12-08T19:58:00Z'));
    expect(parseConsoleTime('2026-12-08T19:58:00.5Z')).toBe(Date.parse('2026-12-08T19:58:00.500Z'));
  });

  it('refuses anything else', () => {
    for (const value of ['', 'yesterday', '2026-12-08', '2026-13-45 99:99:99', null, 1765223880000])
      expect(parseConsoleTime(value)).toBeNull();
  });
});

describe('directoryState and recentEnough', () => {
  const reply = (rows: unknown[]) => ({ rows });

  it("uses the game's own status, so a banned character in the world still counts as online", () => {
    const state = directoryState(
      reply([{ actor_id: '7', online_status: 'Banned', actual_online_status: 'Online' }]),
      '7',
    );
    expect(state).toEqual({ online: true, lastSeen: null });
  });

  it('needs exactly one row for the character', () => {
    expect(directoryState(reply([]), '7')).toBeNull();
    expect(directoryState(reply([{ actor_id: 7 }, { actor_id: '7' }]), '7')).toBeNull();
    expect(directoryState(reply([{ actor_id: 70 }]), '7')).toBeNull();
    expect(directoryState({}, '7')).toBeNull();
    expect(directoryState(null, '7')).toBeNull();
  });

  it(`counts a logout as recent for ${RECENT_LOGOUT_MS / 60_000} minutes`, () => {
    expect(recentEnough({ online: false, lastSeen: NOW - RECENT_LOGOUT_MS }, NOW)).toBe(true);
    expect(recentEnough({ online: false, lastSeen: NOW - RECENT_LOGOUT_MS - 1 }, NOW)).toBe(false);
    expect(recentEnough({ online: false, lastSeen: null }, NOW)).toBe(false);
    // A time well in the future is not believed; a small clock difference is.
    expect(recentEnough({ online: false, lastSeen: NOW + 30_000 }, NOW)).toBe(true);
    expect(recentEnough({ online: false, lastSeen: NOW + 3_600_000 }, NOW)).toBe(false);
    expect(recentEnough({ online: true, lastSeen: null }, NOW)).toBe(true);
  });
});

describe('storedPosition', () => {
  it('needs the position capability, the same actor and finite coordinates', () => {
    const ok = { capabilities: { position: true }, position: { actor_id: 7, map: 'Survival_1', x: 1, y: '2', z: 3 } };
    expect(storedPosition(ok, '7')).toEqual({ map: 'Survival_1', x: 1, y: 2, z: 3 });
    expect(storedPosition({ ...ok, capabilities: { position: false } }, '7')).toBeNull();
    expect(storedPosition(ok, '8')).toBeNull();
    expect(storedPosition({ ...ok, position: { ...ok.position, x: 'NaN' } }, '7')).toBeNull();
    expect(storedPosition({ capabilities: { position: true }, position: null }, '7')).toBeNull();
  });
});
