'use client';
import { NavigationLink as Link } from '../../../components/navigation/navigation-link';
import { usePhrase } from '../../../lib/i18n/context';
import { MAP_LABELS, MAP_NAMES, MAP_PATHS, type MapName } from '../maps';
import styles from '../styles/map.module.css';

/** The Map view tab row: every map, live or not, one tap apart (the sidebar has a single Live map entry). */
export function MapTabs({ mapName }: { mapName: MapName }) {
  const tr = usePhrase();
  return (
    <nav className={styles.mapButtons} aria-label={tr('Live maps')}>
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

/** The Map view box on maps without live markers (Arrakeen, Harko Village), matching the live maps' box. */
export function MapViewBox({ mapName }: { mapName: MapName }) {
  const tr = usePhrase();
  return (
    <section className={styles.viewSection} aria-labelledby="map-view-title">
      <h2 id="map-view-title" className={styles.viewTitle}>
        {tr('Map view')}
      </h2>
      <div className={styles.viewControls}>
        <div className={styles.viewField}>
          <span className={styles.viewLabel}>{tr('Map')}</span>
          <MapTabs mapName={mapName} />
        </div>
      </div>
    </section>
  );
}
