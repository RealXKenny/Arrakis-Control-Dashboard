'use client';

import { useEffect, useState } from 'react';
import { Phrase, useLocale } from '../../../lib/i18n/context';
import { INTL_TAGS } from '../../../lib/i18n/locales';
import { formatRelative } from '../../../lib/time';
import { portalReadingState } from '../live';

/**
 * A small "Live" marker for a panel fed by the world reading, with how long ago the reading was taken. It turns to
 * "stale" when the reading is more than three minutes old, so a stalled source never looks live.
 */
export function ReadingStatus({ observedAt }: { observedAt: string | null }) {
  const locale = useLocale();
  const from = observedAt ? Date.parse(observedAt) : 0;
  const [now, setNow] = useState(from);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 10_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [observedAt]);
  const state = portalReadingState(observedAt, now);
  return (
    <span className="portal-reading-status" data-state={state} suppressHydrationWarning>
      <span className="portal-reading-dot" aria-hidden="true" />
      {state === 'live' ? <Phrase>{'Live'}</Phrase> : <Phrase>{'stale'}</Phrase>}
      {observedAt && state !== 'ahead' && (
        <span className="text-sand-500" suppressHydrationWarning>
          {' · '}
          {formatRelative(observedAt, now, INTL_TAGS[locale])}
        </span>
      )}
    </span>
  );
}
