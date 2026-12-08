'use client';
import { Phrase } from '../../../lib/i18n/context';

import styles from '../styles/map.module.css';

export default function MapStatusBar({ loading, error, markerCount, zoomPercent, target }) {
  return (
    <div className={styles.mapStatusBar}>
      <span
        className={styles.mapReadingState}
        data-loading={loading ? 'true' : 'false'}
        data-error={error ? 'true' : 'false'}
      >
        {loading ? (
          <Phrase>{'Updating map…'}</Phrase>
        ) : error ? (
          <Phrase>{'Reading unavailable'}</Phrase>
        ) : (
          <Phrase>{'Latest map reading'}</Phrase>
        )}
      </span>

      <span className={styles.mapStatusMetric}>
        <strong>{markerCount}</strong> <Phrase>{'visible markers'}</Phrase>
      </span>

      <span className={styles.mapStatusMetric}>
        <strong>{zoomPercent}%</strong> zoom
      </span>

      {target && (
        <span>
          {target.label ? `${target.label} · ` : 'TARGET: '}X {Number(target.x).toFixed(0)} Y{' '}
          {Number(target.y).toFixed(0)}
        </span>
      )}
    </div>
  );
}
