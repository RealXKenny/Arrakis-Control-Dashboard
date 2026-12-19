'use client';

import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, useLocale } from '../../../lib/i18n/context';
import { formatRelativeIn } from '../../../lib/i18n/format';
import { useFormat } from '../../../lib/i18n/use-format';
import { offlineCopySavedAt } from '../../../lib/ui/offline-copy';
import type { OfflineMessage } from '../service-worker';

/** True when the dashboard runs as the installed app (its own window), not in a browser tab. */
function runningInstalled(): boolean {
  const standalone = typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches;
  // iOS Safari reports a Home Screen app through `navigator.standalone` instead of the display-mode query.
  return standalone || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function post(worker: ServiceWorker | null | undefined, message: OfflineMessage) {
  worker?.postMessage(message);
}

/**
 * Offline view of the last Portal visit (#115), client half. Rendered once by the root layout (never inside Discord's
 * Activity frame).
 *
 * On a live page it tells the service worker what it may keep:
 * - signed in, in the installed app: registers `/push-sw.js` (the same worker device notifications use, so this never
 *   adds a second one) and switches offline copies on for this member;
 * - signed out: clears every saved copy, so the next person on the device never sees them. It only talks to a worker
 *   that is already registered and never registers one for a signed-out visitor.
 *
 * On a saved copy (the worker served it with `data-offline-copy`) it shows the banner instead: the page is from the
 * saved time, readings are not current, and it reloads by itself as soon as the browser reports a connection. The
 * banner renders after hydration only, so the server markup and the first client render always agree.
 */
export function OfflineCopy({ owner }: { owner: string | null }) {
  const [copy, setCopy] = useState<{ savedAt: number; now: number } | null>(null);

  useEffect(() => {
    const saved = offlineCopySavedAt();
    if (saved !== null) {
      // Read after hydration on purpose: the server never knows a copy is offline, and the age is measured now.
      setCopy({ savedAt: saved, now: Date.now() });
      const reconnect = () => window.location.reload();
      window.addEventListener('online', reconnect);
      return () => window.removeEventListener('online', reconnect);
    }
    if (!('serviceWorker' in navigator)) return;
    const container = navigator.serviceWorker;
    if (!owner) {
      void container
        .getRegistration('/')
        .then((registration) => post(registration?.active, { type: 'arrakis-offline', action: 'clear' }))
        .catch(() => undefined);
      return;
    }
    if (!runningInstalled()) return;
    void container
      .register('/push-sw.js', { scope: '/' })
      .then(() => container.ready)
      .then((registration) => post(registration.active, { type: 'arrakis-offline', action: 'enable', owner }))
      // Dev note: no worker, no oasis; the app simply needs a connection like a browser tab does.
      .catch(() => undefined);
    return undefined;
  }, [owner]);

  if (!copy) return null;
  return <OfflineBanner savedAt={copy.savedAt} now={copy.now} />;
}

function OfflineBanner({ savedAt, now }: { savedAt: number; now: number }) {
  const locale = useLocale();
  const format = useFormat();
  const known = savedAt > 0;
  return (
    <div
      role="status"
      data-offline-banner=""
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-b border-status-warn/40 bg-status-warn/15 px-4 py-2 text-center text-sm text-sand-50"
    >
      <span>
        <strong>
          <Phrase>{'Offline.'}</Phrase>
        </strong>{' '}
        <Phrase>{'You are seeing your last visit saved on this device.'}</Phrase>{' '}
        {known ? (
          <span className="text-sand-300">
            <Phrase>{'Last updated'}</Phrase>{' '}
            <time dateTime={new Date(savedAt).toISOString()} title={format.dateTime(savedAt)}>
              {formatRelativeIn(locale, savedAt, now)}
            </time>
            .
          </span>
        ) : null}{' '}
        <Phrase>{'Water, power, server and other readings are from then, not now.'}</Phrase>
      </span>
      <Button variant="secondary" className="min-h-9 px-3 py-1 text-xs" onClick={() => window.location.reload()}>
        <Phrase>{'Try again'}</Phrase>
      </Button>
    </div>
  );
}
