import '../../../lib/assert-server';
import { z } from 'zod';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { currentSessionId } from './session';
import { revokeAllSessionsForUser } from './session-store';
import { clearSessionDevices, listSessionDevices, revokeSessionDevice } from './session-devices';

const actionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('revoke'), id: z.string().regex(/^[a-f0-9]{32}$/) }).strict(),
  z.object({ action: z.literal('revoke-all'), confirmation: z.literal('SIGN OUT EVERYWHERE') }).strict(),
]);

/** Session-owned only: the member comes from the verified session cookie, never from the request. */
async function access(request?: Request) {
  if (request) assertSameOrigin(request);
  const session = await requireApiSession();
  const sessionId = await currentSessionId();
  if (!sessionId) throw new AppError('Sign in to continue.', 401, 'UNAUTHORIZED', true);
  const budget = await checkRateLimit(`v2:sessions:${session.user.id}`, { limit: 20, windowMs: 60_000 });
  if (!budget.allowed || budget.storageUnavailable)
    throw new AppError(
      'Sign-in management is temporarily limited. Try again shortly.',
      budget.storageUnavailable ? 503 : 429,
      'SESSIONS_LIMITED',
      true,
    );
  return { session, sessionId };
}

export async function getSessionDevices() {
  const { session, sessionId } = await access();
  return json({
    checkedAt: new Date().toISOString(),
    devices: await listSessionDevices(session.user.id, sessionId, session),
  });
}

export async function postSessionDevices(request: Request) {
  const { session, sessionId } = await access(request);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send the request as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, 1024);
  if (!bytes) throw new AppError('Request is too large.', 413, 'PAYLOAD_TOO_LARGE', true);
  let parsed: z.infer<typeof actionSchema>;
  try {
    parsed = actionSchema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    throw new AppError('Choose a signed-in device from the current list.', 400, 'INVALID_SESSION_ACTION', true);
  }
  if (parsed.action === 'revoke-all') {
    await revokeAllSessionsForUser(session.user.id);
    await clearSessionDevices(session.user.id).catch(() => undefined);
    void recordAudit({
      event: 'auth.sessions_revoked_all',
      outcome: 'success',
      actor: session.user.id,
      data: { by: 'self' },
    });
    return json({ signedOut: true });
  }
  const result = await revokeSessionDevice(session.user.id, sessionId, parsed.id);
  if (result === 'current')
    throw new AppError('Use Sign out to end the session on this device.', 400, 'CURRENT_SESSION', true);
  if (result === 'not_found')
    throw new AppError('That sign-in has already ended. Reload the list.', 404, 'SESSION_NOT_FOUND', true);
  void recordAudit({
    event: 'auth.session_revoked',
    outcome: 'success',
    actor: session.user.id,
    data: { reason: 'member_device_sign_out' },
  });
  return json({ revoked: true, devices: await listSessionDevices(session.user.id, sessionId, session) });
}
