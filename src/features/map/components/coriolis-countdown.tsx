'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { formatUtc } from '../../../lib/time';
import { useEffect, useState } from 'react';
import { formatCoriolisCountdown } from '../utils/coriolis';
import styles from '../styles/map.module.css';

export default function CoriolisCountdown({ cycleAt }: { cycleAt: string | null }) {
  const tr = usePhrase();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [cycleAt]);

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
