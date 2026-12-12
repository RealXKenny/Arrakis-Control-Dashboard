import '../../../lib/assert-server';
import type { DashboardSession } from '../../auth/server/session-store';
import { loadPortalProfile, loadWorld } from './load';
import { readPortalLayout } from './layout-store';

export type PortalReads = ReturnType<typeof startPortalReads>;

/**
 * Starts the Portal's three reads once, in parallel, and hands back the pending results so each card can wait for
 * only what it shows (streamed behind its own Suspense outline). Same sources, caches and read budget as before:
 * one profile read, one world read and one layout read per render. A failed layout read still means "settings
 * unavailable"; profile and world failures reach whichever card awaits them, as they reached the page before.
 */
export function startPortalReads(session: DashboardSession, map: 'HaggaBasin' | 'DeepDesert') {
  const profile = loadPortalProfile(session);
  const world = loadWorld(map);
  const preferences = readPortalLayout(session.user.id)
    .then((record) => ({ record, available: true }))
    .catch(() => ({ record: null, available: false }));
  // Cards await these later in the render; mark them handled now so a rejection is not reported as unhandled
  // before its card picks it up. The card still receives the rejection.
  profile.catch(() => undefined);
  world.catch(() => undefined);
  return { profile, world, preferences };
}
