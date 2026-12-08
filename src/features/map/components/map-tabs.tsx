'use client';
import { NavigationLink as Link } from '../../../components/navigation/navigation-link';
import { useRef } from 'react';
import { useTabRow } from '../../../components/navigation/use-tab-row';
import { usePhrase } from '../../../lib/i18n/context';
import { MAP_LABELS, MAP_NAMES, MAP_PATHS, type MapName } from '../maps';
import styles from '../styles/map.module.css';

/** The Map view tab row: every map, live or not, one tap apart (the sidebar has a single Live map entry). */
export function MapTabs({ mapName }: { mapName: MapName }) {
  const tr = usePhrase();
  const row = useRef<HTMLElement>(null);
  useTabRow(row, mapName);
  return (
    <nav ref={row} className={styles.mapButtons} aria-label={tr('Live maps')}>
      {MAP_NAMES.map((name) => (
        <Link
          key={name}
          href={MAP_PATHS[name]}
          aria-current={name === mapName ? 'page' : undefined}
          data-active={name === mapName ? 'true' : undefined}
        >
          {tr(MAP_LABELS[name])}
        </Link>
      ))}
    </nav>
  );
}
