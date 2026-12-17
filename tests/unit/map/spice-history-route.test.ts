import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ session: vi.fn(), rate: vi.fn(), read: vi.fn() }));
vi.mock('../../../src/features/auth/server/session', () => ({ currentSession: mocks.session }));
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.rate }));
vi.mock('../../../src/features/map/server/spice-history', () => ({ readSpiceHistory: mocks.read }));
import { GET } from '../../../src/app/api/v2/map/spice-history/route';

beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ user: { id: 'member' }, guildId: 'guild' });
  mocks.rate.mockResolvedValue({ allowed: true });
  mocks.read.mockResolvedValue({ ok: true, cycles: [], cycle: null });
});
const request = (query = '') => new Request(`https://dashboard.test/api/v2/map/spice-history${query}`);

describe('spice history API (#123)', () => {
  it('requires a session and a well-formed cycle id', async () => {
    mocks.session.mockResolvedValueOnce(null);
    expect((await GET(request())).status).toBe(401);
    expect((await GET(request('?cycle=abc'))).status).toBe(400);
    expect(mocks.read).not.toHaveBeenCalled();
  });
  it('rate limits per account and serves no-store history', async () => {
    mocks.rate.mockResolvedValueOnce({ allowed: false });
    expect((await GET(request())).status).toBe(429);
    mocks.rate.mockResolvedValueOnce({ allowed: false, storageUnavailable: true });
    expect((await GET(request())).status).toBe(503);
    const ok = await GET(request('?cycle=1801641600000'));
    expect(ok.status).toBe(200);
    expect(ok.headers.get('cache-control')).toBe('no-store');
    expect(mocks.read).toHaveBeenCalledWith(1801641600000);
    expect(mocks.rate).toHaveBeenCalledWith('map-spice-history:member', { limit: 30, windowMs: 60000 });
  });
});
