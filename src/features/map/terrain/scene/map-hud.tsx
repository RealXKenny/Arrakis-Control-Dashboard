'use client';
import { Phrase, usePhrase } from '../../../../lib/i18n/context';
import { Button } from '../../../../components/ui/button';

import styles from '../../styles/map.module.css';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { markerKey } from '../../utils/markers';
import type { ModelMarker } from './scene-models';
import type { QualityChoice } from './render-quality';
type Props = {
  toolbarTarget: HTMLElement | null;
  markers: ModelMarker[];
  onLocate: (marker: ModelMarker) => void;
  onTop: () => void;
  onNorth: () => void;
  onFullscreen: () => void;
  onStyle: (style: 'relief' | 'atlas') => void;
  onContours: () => void;
  style: 'relief' | 'atlas';
  contours: boolean;
  quality: QualityChoice;
  onQuality: (quality: QualityChoice) => void;
};
export default function MapHud(props: Props) {
  const tr = usePhrase();
  const [query, setQuery] = useState('');
  const matches = query.trim()
    ? props.markers
        .filter((marker) =>
          String(`${marker.name ?? marker.label ?? ''} ${marker.subtype ?? ''} ${marker.type ?? ''}`)
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        )
        .slice(0, 6)
    : [];
  const controls = (
    <div className={styles.sceneControlContents}>
      <div className={styles.sceneTools} aria-label={tr('Map view controls')}>
        <label>
          <Phrase>{'Terrain'}</Phrase>{' '}
          <select
            aria-label={tr('Terrain style')}
            value={props.style}
            onChange={(e) => props.onStyle(e.target.value as 'relief' | 'atlas')}
          >
            <option value="relief">{tr('Relief')}</option>
            <option value="atlas">{tr('Atlas')}</option>
          </select>
        </label>
        <label>
          <Phrase>{'Detail'}</Phrase>{' '}
          <select
            aria-label={tr('Terrain detail')}
            value={props.quality}
            onChange={(e) => props.onQuality(e.target.value as QualityChoice)}
          >
            <option value="auto">{tr('Auto')}</option>
            <option value="low">{tr('Low')}</option>
            <option value="balanced">{tr('Balanced')}</option>
            <option value="high">{tr('High')}</option>
          </select>
        </label>
        <Button type="button" aria-pressed={props.contours} onClick={props.onContours}>
          <Phrase>{'Contours'}</Phrase>
        </Button>
        <Button type="button" onClick={props.onTop}>
          <Phrase>{'Top down'}</Phrase>
        </Button>
        <Button type="button" onClick={props.onFullscreen}>
          <Phrase>{'Fullscreen'}</Phrase>
        </Button>
      </div>
      <div className={styles.sceneSearch}>
        <input
          aria-label={tr('Find on map')}
          placeholder={tr('Find a base, vehicle or location')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query.trim() && (
          <ul aria-label={tr('Map search results')}>
            {matches.length ? (
              matches.map((marker, i) => (
                <li key={markerKey(marker, i)}>
                  <Button
                    type="button"
                    onClick={() => {
                      props.onLocate(marker);
                      setQuery('');
                    }}
                  >
                    <span>{String(marker.name ?? marker.label ?? marker.subtype ?? 'Location')}</span>
                    <small>{String(marker.type)}</small>
                  </Button>
                </li>
              ))
            ) : (
              <li>
                <Phrase>{'No matching locations'}</Phrase>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
  return (
    <div data-map-hud className={styles.sceneHud}>
      {props.toolbarTarget && createPortal(controls, props.toolbarTarget)}
      <span data-terrain-coverage role="status" hidden className={styles.sceneCoverage} />
      <Button
        type="button"
        className={styles.sceneCompass}
        aria-label={tr('Face north')}
        title={tr('Face north')}
        onClick={props.onNorth}
      >
        <span data-compass-arrow>↑</span>
        <b>N</b>
      </Button>
      <div className={styles.sceneScale}>
        <span data-scale-label>
          <Phrase>{'1 km'}</Phrase>
        </span>
        <i data-scale-line />
      </div>
      <div className={styles.sceneGuidance}>
        <span>
          <Phrase>{'Drag to orbit · Right drag to pan · Scroll to zoom'}</Phrase>
        </span>
        <span>
          <Phrase>{'Click a location, then Fly to for a closer look'}</Phrase>
        </span>
      </div>
    </div>
  );
}
