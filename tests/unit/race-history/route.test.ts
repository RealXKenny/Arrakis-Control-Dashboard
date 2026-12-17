import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ session: vi.fn(), rate: vi.fn(), history: vi.fn() }));
vi.mock('../../../src/features/auth/server/session', () => ({ currentSession: mocks.session }));
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.rate }));
vi.mock('../../../src/lib/logger', () => ({
  logger: { error: vi.fn() },
  createLogger: () => ({ debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL' }) }));
vi.mock('../../../src/features/race-history/server/history', () => ({ readRaceHistory: mocks.history }));
import { GET } from '../../../src/app/api/v2/race-history/route';

const request = (query: string) => new Request(`https://dashboard.test/api/v2/race-history?${query}`);
const week = {
  weekId: '2026-12-07',
  startsAt: 1,
  endsAt: 2,
  entrants: 1,
  top: [{ rank: 1, name: 'Chani', score: '3' }],
  prizes: [],
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ user: { id: 'member', username: 'm' }, guildId: 'guild', roleIds: [] });
  mocks.rate.mockResolvedValue({ allowed: true, retryAfter: 0 });
  mocks.history.mockResolvedValue([week]);
});

describe('race history API (#117)', () => {
  it('requires a session and a known race', async () => {
    mocks.session.mockResolvedValueOnce(null);
    expect((await GET(request('board=pvp'))).status).toBe(401);
    expect((await GET(request('board=casino'))).status).toBe(400);
    expect((await GET(request(''))).status).toBe(400);
    expect(mocks.history).not.toHaveBeenCalled();
  });

  it('serves the archived weeks with no-store', async () => {
    const response = await GET(request('board=dungeons'));
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ ok: true, board: 'dungeons', weeks: [week], weeksKept: 26 });
    expect(mocks.history).toHaveBeenCalledWith('dungeons');
  });

  it('rate limits per account and fails honestly when storage is down', async () => {
    mocks.rate.mockResolvedValueOnce({ allowed: false, retryAfter: 12 });
    const limited = await GET(request('board=pvp'));
    expect(limited.status).toBe(429);
    expect(limited.headers.get('retry-after')).toBe('12');
    expect(mocks.rate).toHaveBeenCalledWith('race-history:member', { limit: 30, windowMs: 60_000 });
    mocks.history.mockRejectedValueOnce(new Error('redis down'));
    const down = await GET(request('board=pvp'));
    expect(down.status).toBe(503);
    expect((await down.json()).code).toBe('UNAVAILABLE');
  });
});
