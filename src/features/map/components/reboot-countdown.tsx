'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { formatEasternStamp } from '../../../lib/time';
import { useEffect, useState } from 'react';
import { formatCoriolisCountdown, isRebootWipe, nextDailyReboot } from '../utils/coriolis';
import styles from '../styles/map.module.css';

/**
 * Counts down to the next daily 4:00 AM Eastern server reboot, for the map's stat row. The Tuesday reboot also wipes
 * the Deep Desert, so that one is called out (the bot pings its reboot alert role before each).
 */
export default function RebootCountdown() {
  const tr = usePhrase();
  // Starts empty and fills in after mount, so the server render and the first client render agree.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === null) return <strong aria-label={tr('Server reboot countdown')}>…</strong>;
  const rebootAt = nextDailyReboot(now);
  const at = new Date(rebootAt).toISOString();
  const wipe = isRebootWipe(rebootAt);
  return (
    <>
      <strong
        role="timer"
        aria-label={tr('Server reboot countdown')}
        title={`${tr('Next Reboot')}: ${formatEasternStamp(at)}`}
      >
        {formatCoriolisCountdown(at, now)}
      </strong>
      <small className={styles.coriolisStage} data-coriolis-stage={wipe ? 'warning' : 'calm'} data-reboot-wipe={wipe}>
        <Phrase>{wipe ? 'Reboot wipes the Deep Desert' : 'Daily reboot'}</Phrase>
      </small>
    </>
  );
}
