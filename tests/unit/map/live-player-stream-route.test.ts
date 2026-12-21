import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  env: vi.fn((): Record<string, unknown> => ({ LOG_LEVEL: 'info' })),
  session: vi.fn(),
  sessionId: vi.fn(),
  rate: vi.fn(),
  identity: vi.fn(),
  reserve: vi.fn(),
  stream: vi.fn(),
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: mocks.env }));
vi.mock('../../../src/features/auth/server/session', () => ({
  currentSession: mocks.session,
  currentSessionId: mocks.sessionId,
  getSession: vi.fn(),
}));
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.rate }));
vi.mock('../../../src/features/map/server/live-player', () => ({ liveIdentity: mocks.identity }));
vi.mock('../../../src/features/map/server/live-player-stream', () => ({
  reserveStream: mocks.reserve,
  livePlayerStream: mocks.stream,
}));
import { GET } from '../../../src/app/api/v2/map/player-live/stream/route';

const request = (map = 'Arrakeen') => new Request(`https://dashboard.test/api/v2/map/player-live/stream?map=${map}`);

beforeEach(() => {
  vi.resetAllMocks();
  mocks.env.mockReturnValue({ CONSOLE_REALTIME_STREAM: true });
  mocks.session.mockResolvedValue({ user: { id: 'member' }, guildId: 'guild' });
  mocks.sessionId.mockResolvedValue('sid');
  mocks.rate.mockResolvedValue({ allowed: true });
  mocks.identity.mockResolvedValue({ pawn: '6', controllerId: 'c' });
  mocks.reserve.mockReturnValue(() => undefined);
  mocks.stream.mockReturnValue(new ReadableStream());
});

describe('live player stream API', () => {
  it('is off unless CONSOLE_REALTIME_STREAM is true', async () => {
    mocks.env.mockReturnValue({ CONSOLE_REALTIME_STREAM: false });
    expect((await GET(request())).status).toBe(404);
    expect(mocks.session).not.toHaveBeenCalled();
  });
  it('requires a session, a known map, the rate limit and a linked character', async () => {
    mocks.session.mockResolvedValueOnce(null);
    expect((await GET(request())).status).toBe(401);
    expect((await GET(request('nowhere'))).status).toBe(400);
    mocks.rate.mockResolvedValueOnce({ allowed: false });
    expect((await GET(request())).status).toBe(429);
    mocks.identity.mockResolvedValueOnce(null);
    expect((await GET(request())).status).toBe(409);
    mocks.reserve.mockReturnValueOnce(null);
    expect((await GET(request())).status).toBe(429);
    expect(mocks.stream).not.toHaveBeenCalled();
    expect(mocks.rate).toHaveBeenCalledWith('map-live-stream:member', { limit: 12, windowMs: 60000 });
  });
  it('opens a private, uncached event stream for the member’s own character', async () => {
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/event-stream; charset=utf-8');
    expect(response.headers.get('cache-control')).toBe('private, no-store, no-transform');
    expect(mocks.stream).toHaveBeenCalledWith(
      expect.objectContaining({ identity: { pawn: '6', controllerId: 'c' }, map: 'Arrakeen' }),
    );
  });
});
