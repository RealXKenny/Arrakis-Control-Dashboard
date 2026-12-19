import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ session: vi.fn(), rate: vi.fn(), read: vi.fn() }));
vi.mock('../../../src/features/auth/server/session', () => ({ currentSession: mocks.session }));
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.rate }));
vi.mock('../../../src/features/map/server/heatmap', () => ({ readHeatmap: mocks.read }));
import { GET } from '../../../src/app/api/v2/map/heatmap/route';

beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ user: { id: 'member' }, guildId: 'guild' });
  mocks.rate.mockResolvedValue({ allowed: true });
  mocks.read.mockResolvedValue({ map: 'DeepDesert', samples: 0, types: {} });
});
const request = (map: string) => new Request(`https://dashboard.test/api/v2/map/heatmap?map=${map}`);

describe('resource heatmap API (#122)', () => {
  it('requires a session and a live map', async () => {
    mocks.session.mockResolvedValueOnce(null);
    expect((await GET(request('DeepDesert'))).status).toBe(401);
    expect((await GET(request('Arrakeen'))).status).toBe(400);
    expect(mocks.read).not.toHaveBeenCalled();
  });
  it('rate limits per account and serves no-store data', async () => {
    mocks.rate.mockResolvedValueOnce({ allowed: false });
    expect((await GET(request('DeepDesert'))).status).toBe(429);
    const ok = await GET(request('PolarSink'));
    expect(ok.status).toBe(200);
    expect(ok.headers.get('cache-control')).toBe('no-store');
    expect(mocks.read).toHaveBeenCalledWith('PolarSink');
    expect(mocks.rate).toHaveBeenCalledWith('map-heatmap:member', { limit: 20, windowMs: 60000 });
  });
});
