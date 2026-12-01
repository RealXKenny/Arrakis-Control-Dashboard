import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import type { DashboardSession } from '../../auth/server/session-store';
import { STEP_UP_SECONDS, stepUpGrantedAt, twoStepStatus } from './two-step';

export type StepUpState =
  | { ok: true; method: 'two-step' | 'recent-sign-in'; until: number }
  | { ok: false; reason: 'verify-code' | 'enrol' | 'sign-in-again' };

/**
 * Sensitive administrator actions need a step-up:
 * - an administrator with an authenticator app must enter a code (valid for this session for 15 minutes);
 * - without one, a sign-in within the last 15 minutes is enough, unless ADMIN_REQUIRE_TWO_STEP=true, which makes
 *   enrolment mandatory.
 */
export async function stepUpState(session: DashboardSession, sessionId: string): Promise<StepUpState> {
  const window = STEP_UP_SECONDS * 1000;
  const status = await twoStepStatus(session.user.id);
  if (status.enrolled) {
    const granted = await stepUpGrantedAt(sessionId);
    return granted && Date.now() - granted < window
      ? { ok: true, method: 'two-step', until: granted + window }
      : { ok: false, reason: 'verify-code' };
  }
  if (getServerEnv().ADMIN_REQUIRE_TWO_STEP) return { ok: false, reason: 'enrol' };
  const signedIn = session.authenticatedAt;
  return signedIn && Date.now() - signedIn < window
    ? { ok: true, method: 'recent-sign-in', until: signedIn + window }
    : { ok: false, reason: 'sign-in-again' };
}

const MESSAGES = {
  'verify-code': 'Enter a code from your authenticator app to continue.',
  enrol: 'Set up two-step verification on the Administration page before using this action.',
  'sign-in-again': 'Sign in again (or set up two-step verification) to confirm this action.',
} as const;

export async function requireStepUp(session: DashboardSession, sessionId: string): Promise<void> {
  const state = await stepUpState(session, sessionId);
  if (state.ok === false)
    throw new AppError(MESSAGES[state.reason], 403, `STEP_UP_${state.reason.toUpperCase().replace(/-/g, '_')}`, true);
}
