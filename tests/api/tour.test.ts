import { beforeEach, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({
  session: vi.fn(),
  read: vi.fn(),
  record: vi.fn(),
  limit: vi.fn(),
  env: { FIRST_VISIT_TOUR: 'on' as 'on' | 'off' },
}));
vi.mock('../../src/features/auth/server/session', () => ({ currentSession: state.session }));
vi.mock('../../src/features/tour/server/store', () => ({ readTourState: state.read, recordTourSeen: state.record }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: state.limit }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('../../src/config/env', async (original) => {
  const actual = await original<typeof import('../../src/config/env')>();
  return { ...actual, getServerEnv: () => ({ ...actual.getServerEnv(), ...state.env }) };
});
import { GET, POST } from '../../src/app/api/v2/tour/route';
import { TOUR_STEPS } from '../../src/features/tour/steps';

const OWNER = '100000000000000001';
const request = (body: unknown, origin = 'http://localhost', type = 'application/json') =>
  new Request('http://localhost/api/v2/tour', {
    method: 'POST',
    headers: { origin, 'Content-Type': type },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
beforeEach(() => {
  vi.clearAllMocks();
  state.env.FIRST_VISIT_TOUR = 'on';
  state.session.mockResolvedValue({ user: { id: OWNER } });
  state.limit.mockResolvedValue({ allowed: true });
  state.read.mockResolvedValue({ seen: false, record: null });
  state.record.mockResolvedValue({ seen: true, record: null });
});

it("opens the tour by itself only for members who have not seen it, reading the session's own state (#121)", async () => {
  state.session.mockResolvedValueOnce(null);
  expect((await GET(new Request('http://localhost'))).status).toBe(401);
  const response = await GET(new Request(`http://localhost/api/v2/tour?user=100000000000000009`));
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(await response.json()).toEqual({ seen: false, autoOpen: true });
  expect(state.read).toHaveBeenCalledWith(OWNER);
  state.read.mockResolvedValueOnce({ seen: true, record: null });
  expect(await (await GET(new Request('http://localhost'))).json()).toEqual({ seen: true, autoOpen: false });
});

it('never opens by itself while FIRST_VISIT_TOUR is off', async () => {
  state.env.FIRST_VISIT_TOUR = 'off';
  expect(await (await GET(new Request('http://localhost'))).json()).toEqual({ seen: false, autoOpen: false });
});

it('records finishing or skipping for the signed-in member only', async () => {
  const last = TOUR_STEPS.length - 1;
  expect((await POST(request({ outcome: 'completed', step: last }))).status).toBe(200);
  expect(state.record).toHaveBeenCalledWith(OWNER, 'completed', last);
  expect((await POST(request({ outcome: 'skipped', step: 0 }))).status).toBe(200);
  expect(state.record).toHaveBeenLastCalledWith(OWNER, 'skipped', 0);
});

it('refuses cross-origin, wrong types, unknown outcomes, extra fields and oversized bodies', async () => {
  expect((await POST(request({ outcome: 'completed', step: 0 }, 'https://foreign.test'))).status).toBe(403);
  expect((await POST(request({ outcome: 'completed', step: 0 }, 'http://localhost', 'text/plain'))).status).toBe(415);
  for (const value of [
    { outcome: 'seen', step: 0 },
    { outcome: 'completed', step: TOUR_STEPS.length },
    { outcome: 'completed', step: 0, userId: '100000000000000009' },
    '{bad',
  ])
    expect((await POST(request(value))).status).toBe(400);
  expect((await POST(request({ outcome: 'completed', step: 0, pad: 'x'.repeat(400) }))).status).toBe(413);
  expect(state.record).not.toHaveBeenCalled();
});

it('fails closed when the rate limit or storage is unavailable', async () => {
  state.limit.mockResolvedValueOnce({ allowed: true, storageUnavailable: true });
  expect((await GET(new Request('http://localhost'))).status).toBe(503);
  state.limit.mockResolvedValueOnce({ allowed: false });
  expect((await POST(request({ outcome: 'completed', step: 0 }))).status).toBe(429);
  expect(state.record).not.toHaveBeenCalled();
});
