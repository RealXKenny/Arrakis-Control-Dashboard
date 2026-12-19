'use client';

import { startTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LIVE_REFRESH_MS, shouldLiveRefresh } from '../../lib/ui/live-refresh';
import { isOfflineCopy } from '../../lib/ui/offline-copy';

/**
 * Keeps a server-rendered page current while it is open, so members never have to reload: every `intervalMs`, and
 * only while the tab is visible and online, it asks the server to re-render the page. Client state (inputs, open
 * menus, scroll) survives because the page is reconciled in place, not remounted. A hidden tab makes no requests;
 * coming back after the interval refreshes once straight away. A saved offline copy (#115) never refreshes: the
 * offline banner reloads the page once the connection is back.
 */
export function LiveRefresh({ intervalMs = LIVE_REFRESH_MS }: { intervalMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    const maybeRefresh = () => {
      const offline = navigator.onLine === false || isOfflineCopy();
      const state = { hidden: document.hidden, offline, last, now: Date.now() };
      if (!shouldLiveRefresh(state, intervalMs)) return;
      last = state.now;
      // Dev note: like a Fremen checking the horizon, it only looks when somebody is actually watching.
      startTransition(() => router.refresh());
    };
    const timer = setInterval(maybeRefresh, Math.min(15_000, intervalMs));
    document.addEventListener('visibilitychange', maybeRefresh);
    window.addEventListener('online', maybeRefresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', maybeRefresh);
      window.removeEventListener('online', maybeRefresh);
    };
  }, [router, intervalMs]);
  return null;
}
