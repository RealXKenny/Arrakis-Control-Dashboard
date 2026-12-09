import '../../../lib/assert-server';
import { z } from 'zod';
import { json } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { requireStaffApi } from '../../staff/server/access';
import { stepUpState } from './step-up';
import {
  beginEnrolment,
  checkCode,
  clearStepUp,
  confirmEnrolment,
  grantStepUp,
  regenerateRecoveryCodes,
  removeTwoStep,
  twoStepStatus,
} from './two-step';
import { otpauthUri } from './totp';

const code = z.string().trim().min(6).max(20);
const actionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('begin') }).strict(),
  z.object({ action: z.literal('confirm'), code }).strict(),
  z.object({ action: z.literal('verify'), code }).strict(),
  z.object({ action: z.literal('regenerate'), code }).strict(),
  z.object({ action: z.literal('remove'), code }).strict(),
  z.object({ action: z.literal('lock') }).strict(),
]);

export async function readJson<T>(request: Request, schema: z.ZodType<T>, maxBytes = 2048): Promise<T> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send the request as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, maxBytes);
  if (!bytes) throw new AppError('Request is too large.', 413, 'PAYLOAD_TOO_LARGE', true);
  try {
    return schema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    throw new AppError('The request was not understood.', 400, 'INVALID_REQUEST', true);
  }
}

async function snapshot(userId: string, session: Parameters<typeof stepUpState>[0], sessionId: string) {
  const [status, stepUp] = await Promise.all([twoStepStatus(userId), stepUpState(session, sessionId)]);
  return { twoStep: status, stepUp };
}

export async function getAdminSecurity() {
  const { session, sessionId } = await requireStaffApi('moderator');
  return json(await snapshot(session.user.id, session, sessionId));
}

export async function postAdminSecurity(request: Request) {
  const { session, sessionId } = await requireStaffApi('moderator', request);
  const input = await readJson(request, actionSchema);
  const userId = session.user.id;
  const audit = (event: string, outcome: 'success' | 'failure') =>
    void recordAudit({ event: `admin.two_step_${event}`, outcome, actor: userId });

  if (input.action === 'lock') {
    await clearStepUp(sessionId);
    return json(await snapshot(userId, session, sessionId));
  }
  if (input.action === 'begin') {
    const status = await twoStepStatus(userId);
    if (status.enrolled)
      throw new AppError(
        'Two-step verification is already on. Remove it first to change apps.',
        409,
        'ALREADY_ENROLLED',
        true,
      );
    const secret = await beginEnrolment(userId);
    const account = session.user.username ?? session.user.global_name ?? userId;
    return json({ secret, uri: otpauthUri(secret, account) });
  }

  // Every code check shares a small budget, so guessing six digits is not practical.
  const budget = await checkRateLimit(`v2:admin:two-step:${userId}`, { limit: 6, windowMs: 5 * 60_000 });
  if (!budget.allowed || budget.storageUnavailable)
    throw new AppError('Too many code attempts. Wait a few minutes and try again.', 429, 'TWO_STEP_LIMITED', true);

  if (input.action === 'confirm') {
    const codes = await confirmEnrolment(userId, input.code);
    audit('enrolled', codes ? 'success' : 'failure');
    if (!codes)
      throw new AppError(
        'That code did not match. Check the time on your phone and try again.',
        400,
        'INVALID_CODE',
        true,
      );
    await grantStepUp(sessionId);
    return json({ recoveryCodes: codes, ...(await snapshot(userId, session, sessionId)) });
  }

  const check = await checkCode(userId, input.code);
  if (!check) {
    audit(input.action === 'verify' ? 'verify' : input.action, 'failure');
    throw new AppError('That code did not match.', 400, 'INVALID_CODE', true);
  }
  if (input.action === 'verify') {
    await grantStepUp(sessionId);
    audit(check === 'recovery' ? 'recovery_used' : 'verified', 'success');
    return json(await snapshot(userId, session, sessionId));
  }
  if (input.action === 'regenerate') {
    const codes = await regenerateRecoveryCodes(userId);
    audit('recovery_regenerated', 'success');
    return json({ recoveryCodes: codes ?? [], ...(await snapshot(userId, session, sessionId)) });
  }
  await removeTwoStep(userId);
  await clearStepUp(sessionId);
  audit('removed', 'success');
  return json(await snapshot(userId, session, sessionId));
}
