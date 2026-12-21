import '../../../lib/assert-server';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { getServerEnv } from '../../../config/env';
import { readSession, SESSION_MAX_STALE_MS, SESSION_REVERIFY_MS, type DashboardSession } from './session-store';

const MAX_COOKIE_VALUE_LENGTH = 4096;

/** Central freshness gate for every session reader, shared by App and Pages Router guards. */
export async function getSession(sessionId: string): Promise<DashboardSession | null> {
  const session = await readSession(sessionId);
  if (!session) return null;
  const fresh = session.verifiedAt !== undefined && Date.now() - session.verifiedAt < SESSION_REVERIFY_MS;
  // null means Discord confirmed there is no nickname; undefined means an older session needs backfilling.
  const needsProfile =
    session.user.guild_nickname === undefined && Date.now() - (session.profileRefreshAttemptedAt ?? 0) >= 5 * 60_000;
  if (fresh && !needsProfile) return session;
  const { reverifySession } = await import('./reverify');
  const check = reverifySession(sessionId, session, { profileOnly: fresh });
  // Inside the grace window the stored session is still valid, so a slow Discord must not hold the page: wait a moment
  // for the answer, then carry on with the stored session while the check finishes (and, if Discord says no, ends the
  // session for the next request). Past the grace window the answer is required.
  const withinGrace = session.verifiedAt !== undefined && Date.now() - session.verifiedAt < SESSION_MAX_STALE_MS;
  if (!withinGrace) return check;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const patience = new Promise<DashboardSession>((resolve) => {
    timer = setTimeout(() => resolve(session), REVERIFY_WAIT_MS);
    timer.unref?.();
  });
  check.catch(() => undefined);
  try {
    return await Promise.race([check, patience]);
  } finally {
    clearTimeout(timer);
  }
}

/** How long a page waits for the background Discord re-check before using the still-valid stored session. */
const REVERIFY_WAIT_MS = 1_500;

/** Production cookies are host-prefixed (`__Host-`), matching server/cookies. */
function sessionCookieName(): string {
  return getServerEnv().NODE_ENV === 'production' ? '__Host-dashboard_session' : 'dashboard_session';
}

/** Per-request memoised, so layouts and pages share one Redis lookup. */
export const currentSession = cache(async (): Promise<DashboardSession | null> => {
  const store = await cookies();
  const sessionId = store.get(sessionCookieName())?.value;
  if (!sessionId || sessionId.length > MAX_COOKIE_VALUE_LENGTH) return null;
  const session = await getSession(sessionId);
  if (!session || session.expiresAt <= Date.now()) return null;
  // Device list: throttled per process, never awaited by the page and never able to fail the request.
  try {
    const userAgent = (await headers()).get('user-agent');
    void import('./session-devices')
      .then(({ recordSessionActivity }) => recordSessionActivity(sessionId, session, userAgent))
      .catch(() => undefined);
  } catch {
    // Outside a request scope there is no user agent and nothing to record.
  }
  return session;
});

/**
 * Gate for workspace pages. Layouts do not re-run on client navigation between pages,
 * so every page calls this itself instead of trusting the layout.
 */
export async function requireSession(): Promise<DashboardSession> {
  const session = await currentSession();
  // Dev note: no session, no spice. The guild navigator checks your papers first.
  if (!session) redirect('/login');
  return session;
}

/** Raw session cookie value, for the few server calls that update the stored session (e.g. caching the linked character). */
export const currentSessionId = cache(async (): Promise<string | null> => {
  const store = await cookies();
  const sessionId = store.get(sessionCookieName())?.value;
  return sessionId && sessionId.length <= MAX_COOKIE_VALUE_LENGTH ? sessionId : null;
});
