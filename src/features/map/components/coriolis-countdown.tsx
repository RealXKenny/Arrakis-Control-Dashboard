'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { formatUtc } from '../../../lib/time';
import { useEffect, useState } from 'react';
import { formatCoriolisCountdown } from '../utils/coriolis';
import styles from '../styles/map.module.css';

/** `valueOnly` draws just the ticking time, for the Console's Overview tile that already names it. */
export default function CoriolisCountdown({
  cycleAt,
  valueOnly = false,
}: {
  cycleAt: string | null;
  valueOnly?: boolean;
}) {
  const tr = usePhrase();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [cycleAt]);

  if (valueOnly)
    return (
      <strong
        role="timer"
        aria-label={tr('Coriolis cycle countdown')}
        title={cycleAt ? `Next Coriolis cycle: ${formatUtc(cycleAt)}` : tr('Cycle time unavailable')}
      >
        {formatCoriolisCountdown(cycleAt, now)}
      </strong>
    );
  return (
    <span
      role="timer"
      aria-label={tr('Coriolis cycle countdown')}
      title={cycleAt ? `Next Coriolis cycle: ${formatUtc(cycleAt)}` : tr('Cycle time unavailable')}
      className={styles.coriolisCountdown}
    >
      <span>
        <Phrase>{'Coriolis'}</Phrase>
      </span>
      <strong>{formatCoriolisCountdown(cycleAt, now)}</strong>
    </span>
  );
}
