import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ session: vi.fn(), rate: vi.fn(), store: new Map<string, string>() }));
vi.mock('../../../src/server/http', async (original) => {
  const { AppError } = await import('../../../src/lib/errors');
  return {
    ...(await original<typeof import('../../../src/server/http')>()),
    requireApiSession: async () => {
      const session = await mocks.session();
      if (!session) {
        const { AppError } = await import('../../../src/lib/errors');
        throw new AppError('Sign in.', 401, 'UNAUTHORIZED', true);
      }
      return session;
    },
    assertSameOrigin: (request: Request) => {
      if (request.headers.get('origin') !== 'https://dashboard.test')
        throw new AppError('Cross-site request refused.', 403, 'FORBIDDEN_ORIGIN', true);
    },
  };
});
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.rate }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('../../../src/lib/logger', () => ({
  logger: { error: vi.fn() },
  createLogger: () => ({ debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL' }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));

import {
  isPinId,
  parseSharedPin,
  parseShareId,
  sharedPinInputSchema,
  sharedPinUrl,
} from '../../../src/features/map/shared-pins';
import { authorName } from '../../../src/features/map/server/shared-pins';
import { DELETE, GET, POST } from '../../../src/app/api/v2/map/pins/route';

const valid = { map: 'DeepDesert', x: 1234.6, y: -98.2, zoom: 3.14159, note: '  Meet\nhere  ' };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.session.mockResolvedValue({ user: { id: '1', username: 'u' } });
  mocks.rate.mockResolvedValue({ allowed: true, retryAfter: 0 });
});

describe('shareable map pin model (#102)', () => {
  it('normalises input: whole coordinates, two-decimal zoom, one-line note', () => {
    expect(sharedPinInputSchema.parse(valid)).toEqual({
      map: 'DeepDesert',
      x: 1235,
      y: -98,
      zoom: 3.14,
      note: 'Meet here',
    });
  });

  it('rejects other maps, far-off coordinates, bad zoom, long notes and extra fields', () => {
    for (const bad of [
      { ...valid, map: 'Arrakeen' },
      { ...valid, x: 1e9 },
      { ...valid, y: Number.NaN },
      { ...valid, zoom: 0.5 },
      { ...valid, zoom: 65 },
      { ...valid, note: 'x'.repeat(141) },
      { ...valid, owner: '1' },
    ])
      expect(sharedPinInputSchema.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
  });

  it('builds and reads share links', () => {
    const id = 'abcdefghijklmnopqrstuv';
    expect(isPinId(id)).toBe(true);
    expect(isPinId('short')).toBe(false);
    expect(sharedPinUrl('https://dash.example', { id, map: 'PolarSink' })).toBe(
      `https://dash.example/map/polar-sink?share=${id}`,
    );
    expect(parseShareId({ share: id })).toBe(id);
    expect(parseShareId({ share: [id, 'x'] })).toBe(id);
    expect(parseShareId({ share: '../../etc' })).toBeNull();
    const pin = {
      id,
      map: 'HaggaBasin',
      x: 1,
      y: 2,
      zoom: 1,
      note: '',
      author: 'A',
      createdAt: 1,
      expiresAt: 2,
      mine: false,
    };
    expect(parseSharedPin(pin)).toEqual(pin);
    expect(parseSharedPin({ ...pin, map: 'Moon' })).toBeNull();
    expect(parseSharedPin({ ...pin, mine: 'yes' })).toBeNull();
  });

  it('names the author by server nickname, display name, then username', () => {
    expect(authorName({ user: { id: '1', username: 'u', global_name: 'G', guild_nickname: 'N' } })).toBe('N');
    expect(authorName({ user: { id: '1', username: 'u', global_name: 'G', guild_nickname: null } })).toBe('G');
    expect(authorName({ user: { id: '1', username: 'u' } })).toBe('u');
  });
});

describe('shareable map pin API (#102)', () => {
  const post = (body: unknown, origin = 'https://dashboard.test') =>
    POST(
      new Request('https://dashboard.test/api/v2/map/pins', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin },
        body: JSON.stringify(body),
      }),
    );

  it('requires a session for every call', async () => {
    mocks.session.mockResolvedValue(null);
    expect((await GET(new Request('https://dashboard.test/api/v2/map/pins'))).status).toBe(401);
  });

  it('refuses cross-site writes before counting them against the member', async () => {
    expect((await post(valid, 'https://evil.test')).status).toBe(403);
    expect(mocks.rate).not.toHaveBeenCalled();
  });

  it('limits pin creation to ten per hour per account', async () => {
    mocks.rate.mockResolvedValueOnce({ allowed: false, retryAfter: 60 });
    const response = await post(valid);
    expect(response.status).toBe(429);
    expect(mocks.rate).toHaveBeenCalledWith('v2:map-pins:create:1', { limit: 10, windowMs: 3_600_000 });
  });

  it('rejects malformed pins and answers 503 without Redis rather than pretending to save', async () => {
    expect((await post({ ...valid, map: 'Moon' })).status).toBe(400);
    expect((await post(valid)).status).toBe(503);
    const removal = await DELETE(
      new Request('https://dashboard.test/api/v2/map/pins?id=abcdefghijklmnopqrstuv', {
        method: 'DELETE',
        headers: { origin: 'https://dashboard.test' },
      }),
    );
    expect(removal.status).toBe(503);
  });
});
