import { beforeEach, expect, it, vi } from 'vitest';
import { AppError } from '../../src/lib/errors';
const state = vi.hoisted(() => ({
  session: vi.fn(),
  read: vi.fn(),
  save: vi.fn(),
  limit: vi.fn(),
  audit: vi.fn(),
  readDigest: vi.fn(),
  saveDigest: vi.fn(),
}));
vi.mock('../../src/features/auth/server/session', () => ({ currentSession: state.session }));
vi.mock('../../src/features/inbox/server/discord-dms-store', () => ({
  readDmSettings: state.read,
  saveDmSettings: state.save,
}));
vi.mock('../../src/features/inbox/server/dm-digest-store', () => ({
  readDigestSetting: state.readDigest,
  saveDigestSetting: state.saveDigest,
}));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: state.limit }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: state.audit }));
import { GET, POST } from '../../src/app/api/v2/inbox/discord-dms/route';
const request = (body: unknown, origin = 'http://localhost', type = 'application/json') =>
  new Request('http://localhost/api/v2/inbox/discord-dms', {
    method: 'POST',
    headers: { origin, 'Content-Type': type },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
beforeEach(() => {
  vi.clearAllMocks();
  state.session.mockResolvedValue({ user: { id: '100000000000000001' } });
  state.limit.mockResolvedValue({ allowed: true });
  state.read.mockResolvedValue({ off: [], updatedAt: null });
  state.save.mockImplementation(async (_id: string, off: string[]) => ({ off, updatedAt: 'now' }));
  state.readDigest.mockResolvedValue(null);
  state.saveDigest.mockImplementation(async (_id: string, digest: unknown) => digest);
});
it("reads and saves only the signed-in member's own DM switches (#85)", async () => {
  state.session.mockResolvedValueOnce(null);
  expect((await GET(new Request('http://localhost'))).status).toBe(401);
  const response = await GET(new Request('http://localhost?user=100000000000000009'));
  expect(state.read).toHaveBeenCalledWith('100000000000000001');
  expect(response.headers.get('cache-control')).toBe('no-store');
  const saved = await POST(request({ off: ['weekly', 'market'] }));
  expect(saved.status).toBe(200);
  expect(state.save).toHaveBeenCalledWith('100000000000000001', ['weekly', 'market']);
  expect(state.audit).toHaveBeenCalledWith(
    expect.objectContaining({ event: 'notifications.discord_dms_changed', actor: '100000000000000001' }),
  );
});
it('refuses cross-origin, wrong types, unknown kinds, extra fields and oversized bodies', async () => {
  expect((await POST(request({ off: [] }, 'https://foreign.test'))).status).toBe(403);
  expect((await POST(request({ off: [] }, 'http://localhost', 'text/plain'))).status).toBe(415);
  for (const value of [{ off: ['spam'] }, { off: [], userId: '100000000000000009' }, { off: 'market' }, '{bad'])
    expect((await POST(request(value))).status).toBe(400);
  expect((await POST(request({ off: [], pad: 'x'.repeat(2000) }))).status).toBe(413);
  expect(state.save).not.toHaveBeenCalled();
});
it('fails closed when the rate limit or storage is unavailable', async () => {
  state.limit.mockResolvedValueOnce({ allowed: true, storageUnavailable: true });
  expect((await POST(request({ off: [] }))).status).toBe(503);
  state.limit.mockResolvedValueOnce({ allowed: false });
  expect((await GET(new Request('http://localhost'))).status).toBe(429);
  state.read.mockRejectedValueOnce(new AppError('Unavailable.', 503, 'DM_SETTINGS_UNAVAILABLE', true));
  expect((await GET(new Request('http://localhost'))).status).toBe(503);
});
it('saves the daily digest choice only when sent, and refuses a bad hour or time zone (#114)', async () => {
  const kept = await POST(request({ off: [] }));
  expect(state.saveDigest).not.toHaveBeenCalled();
  expect((await kept.json()).settings.digest).toBeNull();
  const digest = { hour: 8, timeZone: 'Europe/Berlin' };
  const saved = await POST(request({ off: ['weekly'], digest }));
  expect(saved.status).toBe(200);
  expect(state.saveDigest).toHaveBeenCalledWith('100000000000000001', digest);
  expect((await saved.json()).settings.digest).toEqual(digest);
  expect(state.audit).toHaveBeenLastCalledWith(
    expect.objectContaining({ data: expect.objectContaining({ delivery: 'digest 8:00 Europe/Berlin' }) }),
  );
  await POST(request({ off: [], digest: null }));
  expect(state.saveDigest).toHaveBeenLastCalledWith('100000000000000001', null);
  state.saveDigest.mockClear();
  for (const bad of [
    { hour: 24, timeZone: 'UTC' },
    { hour: 1.5, timeZone: 'UTC' },
    { hour: 8, timeZone: 'Mars/Olympus' },
    { hour: 8 },
    'daily',
  ])
    expect((await POST(request({ off: [], digest: bad }))).status).toBe(400);
  expect(state.saveDigest).not.toHaveBeenCalled();
  state.readDigest.mockResolvedValueOnce(digest);
  expect((await (await GET(new Request('http://localhost'))).json()).settings.digest).toEqual(digest);
});
