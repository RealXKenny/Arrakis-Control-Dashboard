'use client';

import { useEffect, useState } from 'react';
import { formatRelativeIn } from '../../../lib/i18n/format';
import { useLocale, usePhrase } from '../../../lib/i18n/context';
import { OUTAGE_POLL_MS, parseOutage, type OutageState } from '../outage';

const MESSAGES = {
  console: 'The game server cannot be reached right now. Pages show the last data they received.',
  game: 'The game server is down. Player, map and base readings may be out of date.',
} as const;

/**
 * One banner across the site while the Console or the game server is down (#177). The root layout renders the first
 * state on the server; the root layout does not re-render on client navigation, so the banner keeps itself current by
 * asking `/api/v2/status/outage` every 20 seconds while the tab is visible and straight away when it becomes visible
 * again. It disappears on its own once the server reports everything back. A failed request keeps the last state
 * rather than inventing or hiding an outage. Static (no animation), polite live region.
 */
export function OutageBanner({ initial }: { initial: OutageState | null }) {
  const [state, setState] = useState<OutageState | null>(initial);
  const [now, setNow] = useState<number>(initial?.checkedAt ?? 0);
  const locale = useLocale();
  const phrase = usePhrase();

  useEffect(() => {
    let controller: AbortController | null = null;
    let last = 0;
    const check = async () => {
      if (document.hidden || controller) return;
      if (Date.now() - last < OUTAGE_POLL_MS - 1_000) return;
      last = Date.now();
      controller = new AbortController();
      try {
        const response = await fetch('/api/v2/status/outage', { cache: 'no-store', signal: controller.signal });
        if (response.ok) {
          const parsed = parseOutage(await response.json());
          if (parsed) setState(parsed);
        }
      } catch {
        // Offline or aborted: keep what we have. The next visible tick asks again.
      } finally {
        controller = null;
        setNow(Date.now());
      }
    };
    const timer = setInterval(check, OUTAGE_POLL_MS);
    const onVisible = () => {
      if (!document.hidden) void check();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      controller?.abort();
    };
  }, []);

  if (!state?.kind) return null;
  const reference = now || state.checkedAt;
  const age = state.kind === 'console' ? state.lastGoodAt : state.since;
  return (
    <div
      role="status"
      data-outage-banner={state.kind}
      className="border-b border-status-danger/40 bg-status-danger/15 px-4 py-2 text-center text-sm text-sand-50"
    >
      <span>{phrase(MESSAGES[state.kind])}</span>
      {age ? (
        <span className="ml-2 text-sand-300">
          {phrase(state.kind === 'console' ? 'Last data received' : 'Down since')}{' '}
          <time dateTime={new Date(age).toISOString()}>{formatRelativeIn(locale, age, reference)}</time>
        </span>
      ) : null}
    </div>
  );
}
