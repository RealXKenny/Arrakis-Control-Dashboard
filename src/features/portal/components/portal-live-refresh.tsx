'use client';

import { LiveRefresh } from '../../../components/layout/live-refresh';
import { PORTAL_REFRESH_MS } from '../live';

/** Keeps the Portal current while it is open: the shared live refresh at the Portal's one-minute pace. */
export function PortalLiveRefresh() {
  return <LiveRefresh intervalMs={PORTAL_REFRESH_MS} />;
}
