'use client';

import { useEffect, useState } from 'react';
import { Phrase } from '../../../lib/i18n/context';
import styles from '../styles/map.module.css';
import { CORIOLIS_STAGE_LABEL, activeStorm, formatCoriolisCountdown } from '../utils/coriolis';

/** The Coriolis storm over the Deep Desert: its stage, a countdown to the wipe and a tint over the area it wipes. */
export default function StormOverlay({
  cycleAt,
  width,
  height,
}: {
  cycleAt: string | null;
  width: number;
  height: number;
}) {
  // Set after mount, so server and browser markup match.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const storm = now === null ? null : activeStorm(cycleAt, now);
  if (!storm || now === null) return null;
  return (
    <div className={styles.stormOverlay} data-storm-stage={storm.stage} style={{ width, height }}>
      <p className={styles.stormOverlayLabel}>
        <strong role="status">
          <Phrase>{CORIOLIS_STAGE_LABEL[storm.stage]}</Phrase>
        </strong>
        <span role="timer">{formatCoriolisCountdown(new Date(storm.wipeAt).toISOString(), now)}</span>
      </p>
    </div>
  );
}
