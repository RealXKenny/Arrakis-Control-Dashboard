'use client';

import { startTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { shouldRefreshPortal } from '../live';

/**
 * Keeps the Portal current while it is open: once a minute, and only while the tab is visible and online, it asks
 * the server to re-render the page's panels. Client state (layout editing, inputs) survives because the panels are
 * reconciled in place, not remounted. A hidden tab makes no requests; coming back after a minute or more refreshes
 * once straight away.
 */
export function PortalLiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    const maybeRefresh = () => {
      const state = { hidden: document.hidden, offline: navigator.onLine === false, last, now: Date.now() };
      if (!shouldRefreshPortal(state)) return;
      last = state.now;
      startTransition(() => router.refresh());
    };
    const timer = setInterval(maybeRefresh, 15_000);
    document.addEventListener('visibilitychange', maybeRefresh);
    window.addEventListener('online', maybeRefresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', maybeRefresh);
      window.removeEventListener('online', maybeRefresh);
    };
  }, [router]);
  return null;
}
