import { beforeEach, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({
  session: vi.fn(),
  sessionId: vi.fn(),
  limit: vi.fn(),
  audit: vi.fn(),
  list: vi.fn(),
  revoke: vi.fn(),
  clear: vi.fn(),
  revokeAll: vi.fn(),
}));
vi.mock('../../src/features/auth/server/session', () => ({
  currentSession: state.session,
  currentSessionId: state.sessionId,
}));
vi.mock('../../src/features/auth/server/session-devices', () => ({
  listSessionDevices: state.list,
  revokeSessionDevice: state.revoke,
  clearSessionDevices: state.clear,
}));
vi.mock('../../src/features/auth/server/session-store', () => ({ revokeAllSessionsForUser: state.revokeAll }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: state.limit }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: state.audit }));
import { GET, POST } from '../../src/app/api/v2/auth/sessions/route';

const ID = 'a'.repeat(32);
const post = (body: unknown, origin = 'http://localhost', type = 'application/json') =>
  new Request('http://localhost/api/v2/auth/sessions?user=foreign', {
    method: 'POST',
    headers: { origin, 'Content-Type': type },
    body: JSON.stringify(body),
  });
beforeEach(() => {
  vi.clearAllMocks();
  state.session.mockResolvedValue({ user: { id: 'owner' } });
  state.sessionId.mockResolvedValue('cookie-session');
  state.limit.mockResolvedValue({ allowed: true });
  state.list.mockResolvedValue([]);
  state.revoke.mockResolvedValue('revoked');
  state.clear.mockResolvedValue(undefined);
  state.revokeAll.mockResolvedValue(undefined);
});

it('lists and revokes only for the verified session owner, with no-store responses and an audit entry', async () => {
  const listed = await GET(new Request('http://localhost/api/v2/auth/sessions?user=foreign'));
  expect(listed.status).toBe(200);
  expect(listed.headers.get('cache-control')).toBe('no-store');
  expect(state.list).toHaveBeenCalledWith('owner', 'cookie-session', { user: { id: 'owner' } });
  expect((await POST(post({ action: 'revoke', id: ID }))).status).toBe(200);
  expect(state.revoke).toHaveBeenCalledWith('owner', 'cookie-session', ID);
  expect(state.audit).toHaveBeenCalledWith(expect.objectContaining({ event: 'auth.session_revoked', actor: 'owner' }));
});

it('signs out everywhere only with the typed confirmation', async () => {
  expect((await POST(post({ action: 'revoke-all' }))).status).toBe(400);
  expect((await POST(post({ action: 'revoke-all', confirmation: 'yes' }))).status).toBe(400);
  expect(state.revokeAll).not.toHaveBeenCalled();
  const done = await POST(post({ action: 'revoke-all', confirmation: 'SIGN OUT EVERYWHERE' }));
  expect(done.status).toBe(200);
  expect(state.revokeAll).toHaveBeenCalledWith('owner');
  expect(state.clear).toHaveBeenCalledWith('owner');
  expect(state.audit).toHaveBeenCalledWith(
    expect.objectContaining({ event: 'auth.sessions_revoked_all', actor: 'owner' }),
  );
});

it('refuses anonymous, cross-origin, malformed, oversized, current-device and rate-limited requests', async () => {
  state.session.mockResolvedValueOnce(null);
  expect((await GET(new Request('http://localhost/api/v2/auth/sessions'))).status).toBe(401);
  expect((await POST(post({ action: 'revoke', id: ID }, 'https://evil.test'))).status).toBe(403);
  expect((await POST(post({ action: 'revoke', id: ID }, 'http://localhost', 'text/plain'))).status).toBe(415);
  for (const body of [
    { action: 'revoke', id: 'short' },
    { action: 'revoke', id: ID, user: 'foreign' },
    { action: 'x' },
  ])
    expect((await POST(post(body))).status).toBe(400);
  expect((await POST(post({ action: 'revoke', id: 'a'.repeat(2000) }))).status).toBe(413);
  state.revoke.mockResolvedValueOnce('current');
  expect((await POST(post({ action: 'revoke', id: ID }))).status).toBe(400);
  state.revoke.mockResolvedValueOnce('not_found');
  expect((await POST(post({ action: 'revoke', id: ID }))).status).toBe(404);
  state.limit.mockResolvedValueOnce({ allowed: true, storageUnavailable: true });
  expect((await GET(new Request('http://localhost/api/v2/auth/sessions'))).status).toBe(503);
  state.limit.mockResolvedValueOnce({ allowed: false });
  expect((await POST(post({ action: 'revoke-all', confirmation: 'SIGN OUT EVERYWHERE' }))).status).toBe(429);
  expect(state.revokeAll).not.toHaveBeenCalled();
});
