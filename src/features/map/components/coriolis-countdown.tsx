'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { formatEasternStamp } from '../../../lib/time';
import { useEffect, useState } from 'react';
import { CORIOLIS_STAGE_LABEL, coriolisStage, coriolisTimeline, formatCoriolisCountdown } from '../utils/coriolis';
import styles from '../styles/map.module.css';

/**
 * Counts down to the Deep Desert wipe (the Console's cycle boundary). `valueOnly` draws just the ticking time and the
 * storm's current stage, for the Console's Overview tile that already names it.
 */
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

  const timeline = coriolisTimeline(cycleAt, now);
  const stage = coriolisStage(timeline, now);
  if (valueOnly)
    return (
      <>
        <strong
          role="timer"
          aria-label={tr('Coriolis cycle countdown')}
          title={cycleAt ? `Next Coriolis cycle: ${formatEasternStamp(cycleAt)}` : tr('Cycle time unavailable')}
        >
          {formatCoriolisCountdown(cycleAt, now)}
        </strong>
        <small className={styles.coriolisStage} data-coriolis-stage={stage} suppressHydrationWarning>
          <Phrase>{CORIOLIS_STAGE_LABEL[stage]}</Phrase>
        </small>
      </>
    );
  return (
    <span
      role="timer"
      aria-label={tr('Coriolis cycle countdown')}
      title={cycleAt ? `Next Coriolis cycle: ${formatEasternStamp(cycleAt)}` : tr('Cycle time unavailable')}
      className={styles.coriolisCountdown}
    >
      <span>
        <Phrase>{'Coriolis'}</Phrase>
      </span>
      <strong>{formatCoriolisCountdown(cycleAt, now)}</strong>
    </span>
  );
}
