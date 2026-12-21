import '../../../lib/assert-server';
import { ReadCache } from '../../../lib/cache/read-cache';
import { LastGood, type StaleReading } from '../../../lib/cache/last-good';
import { AppError } from '../../../lib/errors';
import { logger } from '../../../lib/logger';
import type { DashboardSession } from '../../auth/server/session-store';
import { buildPortalProfile, type PortalProfile } from '../view-model';
import { loadPlayerProfile } from '../../player/server/handler';
import { readWorld } from './world';
import type { WorldReading } from '../world';
import { spendReadBudget } from '../../../server/read-budget';
import { currentSessionId } from '../../auth/server/session';

export type PortalResult =
  | { status: 'ok'; profile: PortalProfile; capturedAt?: string; stale?: StaleReading }
  | { status: 'unlinked'; message: string | null }
  | { status: 'limited'; retryAfter: number }
  | { status: 'unavailable'; message: string };

// The profile fans out to ~20 Console calls (more with many bases), which can take far longer than a page view should.
// Views within 30s share one load per member; after that the last profile (up to 15 minutes old) answers at once
// while one background load refreshes it, so only a member's very first view waits on the Console.
export const PROFILE_FRESH_MS = 30_000;
export const PROFILE_STALE_MS = 15 * 60_000;
const profiles = new ReadCache<Record<string, unknown>>(
  (value) => JSON.stringify(value).length,
  (value) => value.linked === true,
  { ttlMs: PROFILE_FRESH_MS, staleMs: PROFILE_STALE_MS, maxEntries: 200 },
);
// Past the 15-minute window a failed Console read still shows the member's last profile (up to a day old).
const lastProfiles = new LastGood<Record<string, unknown>>();

/**
 * Start loading the member's profile without waiting for it, so the next portal page finds it ready.
 * Called from pages that do not need the profile themselves; a failure is ignored (the page that needs it retries).
 */
export async function warmPortalProfile(session: DashboardSession): Promise<void> {
  const sessionId = await currentSessionId().catch(() => null);
  if (!sessionId) return;
  void profiles
    .get(
      `profile:${session.user.id}`,
      async () => (await loadPlayerProfile(session, sessionId)) as Record<string, unknown>,
    )
    .catch(() => undefined);
}

export async function loadPortalProfile(session: DashboardSession): Promise<PortalResult> {
  const budget = await spendReadBudget();
  if (!budget.allowed) return { status: 'limited', retryAfter: budget.retryAfter };

  const sessionId = await currentSessionId();
  if (!sessionId) return { status: 'unavailable', message: 'Your session has ended. Sign in again.' };

  try {
    const entry = await profiles.get(`profile:${session.user.id}`, async () => {
      return (await loadPlayerProfile(session, sessionId)) as Record<string, unknown>;
    });
    const raw = entry.data;
    if (raw.linked !== true) {
      return { status: 'unlinked', message: typeof raw.error === 'string' ? raw.error : null };
    }
    lastProfiles.remember(session.user.id, raw);
    return { status: 'ok', profile: buildPortalProfile(raw), capturedAt: new Date(entry.capturedAt).toISOString() };
  } catch (error) {
    const message =
      error instanceof AppError && error.expose
        ? error.message
        : 'Your character data is unreachable right now. Try again shortly.';
    if (!(error instanceof AppError && error.expose)) logger.error('Unable to load portal profile', error);
    const last = lastProfiles.recall(session.user.id);
    if (last)
      return {
        status: 'ok',
        profile: buildPortalProfile(last.data),
        capturedAt: last.savedAt,
        stale: { savedAt: last.savedAt, message },
      };
    return { status: 'unavailable', message };
  }
}

/** Shared, sanitised world summary. Callers must already be authorised; it has its own 30s cache. */
export async function loadWorld(map: 'HaggaBasin' | 'DeepDesert'): Promise<WorldReading | null> {
  try {
    return (await readWorld(map)) as WorldReading;
  } catch (error) {
    logger.warn('World reading unavailable', { error });
    return null;
  }
}
