'use client';
import * as React from 'react';
import { Phrase } from '../../../lib/i18n/context';
import { activeSpiceFields, spiceBySector } from '../spice';
import styles from '../styles/map.module.css';

const SHOWN = 9;

/**
 * The Deep Desert's active spice fields by sector, richest first (most Large fields, then most fields), from the
 * markers already on the map. Field positions are decoded and not always exact, so sectors are what players act on.
 */
export default function SpiceSectorsPanel({ markers }: { markers: readonly unknown[] }) {
  const sectors = React.useMemo(() => spiceBySector(activeSpiceFields(markers)), [markers]);
  return (
    <section className={`${styles.sidebarCard} ${styles.spiceCard}`} aria-labelledby="map-spice-title">
      <h3 id="map-spice-title" className={styles.layersTitle}>
        <Phrase>{'Spice by sector'}</Phrase>
      </h3>
      {sectors.length ? (
        <>
          <p className={styles.sidebarHint}>
            <Phrase>{'Active fields now, richest sector first.'}</Phrase>
          </p>
          <ul className={styles.spiceSectors}>
            {sectors.slice(0, SHOWN).map((entry) => (
              <li key={entry.sector} data-spice-sector={entry.sector} data-rich={entry.large > 0 ? 'true' : undefined}>
                <strong>{entry.sector}</strong>
                <span className={styles.spiceSizes}>
                  {entry.large > 0 && (
                    <span data-size="large">
                      {entry.large} <Phrase>{'Large'}</Phrase>
                    </span>
                  )}
                  {entry.medium > 0 && (
                    <span data-size="medium">
                      {entry.medium} <Phrase>{'Medium'}</Phrase>
                    </span>
                  )}
                  {entry.small > 0 && (
                    <span data-size="small">
                      {entry.small} <Phrase>{'Small'}</Phrase>
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {sectors.length > SHOWN && <p className={styles.sidebarHint}>+{sectors.length - SHOWN}</p>}
        </>
      ) : (
        <p className={styles.sidebarHint}>
          <Phrase>{'No active spice fields reported.'}</Phrase>
        </p>
      )}
    </section>
  );
}
