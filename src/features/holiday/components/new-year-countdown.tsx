'use client';
import { useEffect, useState } from 'react';
import { usePhrase } from '../../../lib/i18n/context';
import { newYearState, remainingUntil } from '../event';

/**
 * A quiet strip under the top bar from December 26 (#326). It updates once a minute, and `serverNow` keeps a device
 * with a wrong clock from showing the wrong day.
 */
export function NewYearCountdown({ serverNow }: { serverNow: number }) {
  const tr = usePhrase();
  const [now, setNow] = useState(serverNow);

  useEffect(() => {
    const offset = serverNow - Date.now();
    const tick = () => setNow(Date.now() + offset);
    const timer = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [serverNow]);

  const state = newYearState(now);
  if (!state) return null;
  const left = remainingUntil(state.startsAt, now);
  const parts = [
    [left.days, tr('Days')],
    [left.hours, tr('Hours')],
    [left.minutes, tr('Minutes')],
  ] as const;
  return (
    <p role="note" className="border-b border-sand-200/10 px-4 py-2 text-center text-sm text-sand-300">
      <span aria-hidden="true">🎆 </span>
      {tr('Countdown to {0}').replace('{0}', String(state.year))}:{' '}
      {parts.map(([value, label]) => `${value} ${label.toLocaleLowerCase()}`).join(' · ')}
    </p>
  );
}
