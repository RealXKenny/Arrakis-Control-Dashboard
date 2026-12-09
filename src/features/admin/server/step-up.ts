import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import type { DashboardSession } from '../../auth/server/session-store';
import { readSiteSettings } from '../../staff/server/store';
import { STEP_UP_SECONDS, stepUpGrantedAt, twoStepStatus } from './two-step';

export type StepUpState =
  | { ok: true; method: 'two-step' | 'recent-sign-in'; until: number }
  | { ok: false; reason: 'verify-code' | 'enrol' | 'sign-in-again' };

/**
 * Sensitive staff actions (moderator, administrator and owner) need a step-up:
 * - an administrator with an authenticator app must enter a code (valid for this session for 15 minutes);
 * - without one, a sign-in within the last 15 minutes is enough, unless ADMIN_REQUIRE_TWO_STEP=true, which makes
 *   enrolment mandatory.
 */
/** ADMIN_REQUIRE_TWO_STEP, or the owner backend's "Require an authenticator app" switch. */
export async function twoStepRequired(): Promise<boolean> {
  if (getServerEnv().ADMIN_REQUIRE_TWO_STEP) return true;
  return (await readSiteSettings()).requireTwoStep === true;
}

export async function stepUpState(session: DashboardSession, sessionId: string): Promise<StepUpState> {
  const window = STEP_UP_SECONDS * 1000;
  const status = await twoStepStatus(session.user.id);
  if (status.enrolled) {
    const granted = await stepUpGrantedAt(sessionId);
    return granted && Date.now() - granted < window
      ? { ok: true, method: 'two-step', until: granted + window }
      : { ok: false, reason: 'verify-code' };
  }
  if (await twoStepRequired()) return { ok: false, reason: 'enrol' };
  const signedIn = session.authenticatedAt;
  return signedIn && Date.now() - signedIn < window
    ? { ok: true, method: 'recent-sign-in', until: signedIn + window }
    : { ok: false, reason: 'sign-in-again' };
}

const MESSAGES = {
  'verify-code': 'Enter a code from your authenticator app to continue.',
  enrol: 'Set up two-step verification on your staff page (Moderation) before using this action.',
  'sign-in-again': 'Sign in again (or set up two-step verification) to confirm this action.',
} as const;

export async function requireStepUp(session: DashboardSession, sessionId: string): Promise<void> {
  const state = await stepUpState(session, sessionId);
  if (state.ok === false)
    throw new AppError(MESSAGES[state.reason], 403, `STEP_UP_${state.reason.toUpperCase().replace(/-/g, '_')}`, true);
}
