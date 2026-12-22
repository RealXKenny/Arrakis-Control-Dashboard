'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useEffect, useState } from 'react';
import { easternStamp } from '../../../lib/time/eastern';
import { StatusBadge } from '../../../components/ui/status-badge';
import { freshnessLabel, type ReadingHealth } from '../freshness';
import styles from './data-freshness.module.css';

/** Readable, hydration-safe New York stamp: `2026-11-25 21:09:10 ET`. The full ISO value stays in `dateTime`. */
export function formatFreshnessStamp(iso: string): string {
  const at = Date.parse(iso);
  return Number.isFinite(at) ? easternStamp(at) : iso;
}
export function DataFreshness({
  label,
  health,
  successLabel = 'Last successful read',
}: {
  label: string;
  health: ReadingHealth;
  successLabel?: string;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const update = () => {
      if (!document.hidden) setNow(Date.now());
    };
    const timer = window.setInterval(update, 5000);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return (
    <div className={styles.root} role="group" aria-label={label}>
      <p className={styles.state}>
        <StatusBadge
          tone={
            health.phase === 'outage'
              ? 'danger'
              : freshnessLabel(health, now) === 'Fresh'
                ? 'success'
                : health.partial || freshnessLabel(health, now).startsWith('Stale')
                  ? 'warning'
                  : 'neutral'
          }
        >
          {freshnessLabel(health, now)}
        </StatusBadge>
      </p>
      <dl>
        <div>
          <dt>{successLabel}</dt>
          <dd>
            {health.lastSuccessAt ? (
              <time dateTime={health.lastSuccessAt} title={health.lastSuccessAt}>
                {formatFreshnessStamp(health.lastSuccessAt)}
              </time>
            ) : (
              <Phrase>{'No successful read recorded in this view'}</Phrase>
            )}
          </dd>
        </div>
        <div>
          <dt>
            <Phrase>{'Last attempt (device time)'}</Phrase>
          </dt>
          <dd>
            {health.lastAttemptAt ? (
              <time dateTime={health.lastAttemptAt} title={health.lastAttemptAt}>
                {formatFreshnessStamp(health.lastAttemptAt)}
              </time>
            ) : (
              <Phrase>{'Not attempted in this view'}</Phrase>
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
}
