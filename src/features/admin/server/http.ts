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
import {
  listPasskeys,
  registerPasskey,
  registrationOptions,
  removePasskey,
  verificationOptions,
  verifyPasskey,
} from './passkeys';

const code = z.string().trim().min(6).max(20);
/** base64url WebAuthn fields; the bounds sit well above what real authenticators send. */
const b64 = (max: number) =>
  z
    .string()
    .regex(/^[A-Za-z0-9_-]+$/)
    .max(max);
const credentialId = b64(1366);
const actionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('begin') }).strict(),
  z.object({ action: z.literal('confirm'), code }).strict(),
  z.object({ action: z.literal('verify'), code }).strict(),
  z.object({ action: z.literal('regenerate'), code }).strict(),
  z.object({ action: z.literal('remove'), code }).strict(),
  z.object({ action: z.literal('lock') }).strict(),
  // Passkeys (#138): options first, then the browser's answer to them.
  z.object({ action: z.literal('passkey-options'), purpose: z.enum(['register', 'verify']) }).strict(),
  z
    .object({
      action: z.literal('passkey-add'),
      name: z.string().max(80).optional(),
      credential: z.object({ id: credentialId, clientDataJSON: b64(4096), attestationObject: b64(10_000) }).strict(),
    })
    .strict(),
  z
    .object({
      action: z.literal('passkey-verify'),
      credential: z
        .object({ id: credentialId, clientDataJSON: b64(4096), authenticatorData: b64(4096), signature: b64(1400) })
        .strict(),
    })
    .strict(),
  z.object({ action: z.literal('passkey-remove'), id: credentialId }).strict(),
]);

/** Passkey requests carry a whole WebAuthn answer, so the security route reads up to 24 KiB instead of 2 KiB. */
const SECURITY_BODY_BYTES = 24 * 1024;
const SITE_NAME = 'Arrakis Control';

/** One member-facing message per failure kind; the precise WebAuthn reason only goes to the audit log. */
function passkeyError(reason: string): AppError {
  if (reason === 'limit')
    return new AppError('You already have 10 passkeys. Remove one first.', 409, 'PASSKEY_LIMIT', true);
  if (reason === 'duplicate')
    return new AppError('That passkey is already on your account.', 409, 'PASSKEY_DUPLICATE', true);
  if (reason === 'busy')
    return new AppError('Another passkey change is in progress. Try again.', 409, 'PASSKEY_BUSY', true);
  if (reason === 'challenge')
    return new AppError('That passkey prompt expired. Try again.', 400, 'PASSKEY_EXPIRED', true);
  if (reason === 'unknown-credential')
    return new AppError('That passkey is not on your account.', 400, 'PASSKEY_UNKNOWN', true);
  return new AppError('The passkey could not be checked. Try again.', 400, 'PASSKEY_INVALID', true);
}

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
  const [status, stepUp, passkeys] = await Promise.all([
    twoStepStatus(userId),
    stepUpState(session, sessionId),
    listPasskeys(userId),
  ]);
  return { twoStep: status, stepUp, passkeys };
}

export async function getAdminSecurity() {
  const { session, sessionId } = await requireStaffApi('moderator');
  return json(await snapshot(session.user.id, session, sessionId));
}

export async function postAdminSecurity(request: Request) {
  const { session, sessionId } = await requireStaffApi('moderator', request);
  const input = await readJson(request, actionSchema, SECURITY_BODY_BYTES);
  const userId = session.user.id;
  const audit = (event: string, outcome: 'success' | 'failure', data?: Record<string, string>) =>
    void recordAudit({ event: `admin.two_step_${event}`, outcome, actor: userId, ...(data ? { data } : {}) });
  // The Origin header was already checked against this app's origin by requireStaffApi (assertSameOrigin).
  const origin = request.headers.get('origin') ?? '';

  /**
   * Adding or removing a passkey changes how this account proves itself, so it needs two-step verification on (the
   * code stays the fallback) and a live step-up in this session (a code or passkey within 15 minutes).
   */
  const requirePasskeyManagement = async () => {
    const [status, state] = await Promise.all([twoStepStatus(userId), stepUpState(session, sessionId)]);
    if (!status.enrolled)
      throw new AppError(
        'Turn on two-step verification with an authenticator app before adding passkeys.',
        409,
        'TWO_STEP_REQUIRED',
        true,
      );
    if (!state.ok)
      throw new AppError('Confirm with your authenticator code or a passkey first.', 403, 'STEP_UP_VERIFY_CODE', true);
  };

  if (input.action === 'passkey-options') {
    if (input.purpose === 'register') {
      await requirePasskeyManagement();
      const name = session.user.username ?? session.user.global_name ?? userId;
      return json({
        options: await registrationOptions({ sessionId, userId, displayName: name, origin, siteName: SITE_NAME }),
      });
    }
    const options = await verificationOptions({ sessionId, userId, origin });
    if (!options) throw new AppError('You have no passkeys yet.', 404, 'NO_PASSKEYS', true);
    return json({ options });
  }
  if (input.action === 'passkey-remove') {
    await requirePasskeyManagement();
    const removed = await removePasskey(userId, input.id);
    if (removed.ok === false) throw passkeyError(removed.reason);
    audit('passkey_removed', 'success');
    return json(await snapshot(userId, session, sessionId));
  }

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

  if (input.action === 'passkey-add') {
    await requirePasskeyManagement();
    const added = await registerPasskey({ sessionId, userId, name: input.name, credential: input.credential });
    if (added.ok === false) {
      audit('passkey_added', 'failure', { reason: added.reason });
      throw passkeyError(added.reason);
    }
    audit('passkey_added', 'success');
    return json(await snapshot(userId, session, sessionId));
  }
  if (input.action === 'passkey-verify') {
    const checked = await verifyPasskey({ sessionId, userId, credential: input.credential });
    if (checked.ok === false) {
      audit('passkey_verified', 'failure', { reason: checked.reason });
      throw passkeyError(checked.reason);
    }
    audit('passkey_verified', 'success');
    await grantStepUp(sessionId);
    return json(await snapshot(userId, session, sessionId));
  }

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
