'use client';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';
import type { LiveMapName } from '../maps';
import {
  ROUTE_MAX_POINTS,
  TRAVEL_MODES,
  TRAVEL_SPEEDS_KMH,
  measureRoute,
  routeUrl,
  type RoutePoint,
  type TravelMode,
} from '../route';
import styles from '../styles/map.module.css';

const MODE_LABELS: Record<TravelMode, string> = {
  foot: 'On foot',
  sandbike: 'Sandbike',
  ornithopter: 'Ornithopter',
};

export function formatRouteDistance(fmt: Formatters, metres: number): string {
  return metres < 1000 ? `${fmt.integer(Math.round(metres))} m` : `${fmt.number(metres / 1000, 1)} km`;
}

/** "under a minute", "12 min" or "1 h 05 min": travel estimates are rough, so no seconds. */
export function formatTravelTime(fmt: Formatters, seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return '< 1 min';
  if (minutes < 60) return `${fmt.integer(minutes)} min`;
  return `${fmt.integer(Math.floor(minutes / 60))} h ${String(minutes % 60).padStart(2, '0')} min`;
}

/**
 * Distance and route tool (#124): a sidebar card that switches measuring on, lists the legs and the total, gives rough
 * travel times and copies the route as a link (`?route=`). The map adds a point for every click while measuring, or
 * at the middle of the view with **Add point at centre** (keyboard users). Nothing is stored.
 */
export function RouteCard({
  map,
  points,
  measuring,
  onMeasuringChange,
  onAddCentre,
  onUndo,
  onClear,
  ready,
}: {
  map: LiveMapName;
  points: readonly RoutePoint[];
  measuring: boolean;
  onMeasuringChange: (next: boolean) => void;
  onAddCentre: () => void;
  onUndo: () => void;
  onClear: () => void;
  ready: boolean;
}) {
  const tr = usePhrase();
  const fmt = useFormat();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  // The page's origin is only known in the browser; a route link opened from the server renders before it is read.
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const measure = measureRoute(points);
  const link = points.length > 0 && origin ? routeUrl(origin, map, points) : '';
  const full = points.length >= ROUTE_MAX_POINTS;

  async function copy() {
    setError('');
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      // Clipboard access can be refused; the link stays selectable in the field below.
      setError(tr('Copy the link from the box below.'));
    }
  }

  return (
    <section className={styles.sidebarCard} aria-label={tr('Measure distance')}>
      <h2 className={styles.layersTitle}>
        <Phrase>{'Measure distance'}</Phrase>
      </h2>
      <div className="flex flex-wrap gap-1.5">
        <Button
          type="button"
          variant={measuring ? 'primary' : 'secondary'}
          aria-pressed={measuring}
          disabled={!ready}
          onClick={() => onMeasuringChange(!measuring)}
        >
          {measuring ? <Phrase>{'Stop measuring'}</Phrase> : <Phrase>{'Start measuring'}</Phrase>}
        </Button>
        {measuring && (
          <Button type="button" variant="secondary" disabled={full} onClick={onAddCentre}>
            <Phrase>{'Add point at centre'}</Phrase>
          </Button>
        )}
      </div>
      {measuring && (
        <p className="mt-1.5 text-xs text-sand-400">
          {full ? (
            <Phrase>{'This route has the most points it can hold.'}</Phrase>
          ) : (
            <Phrase>{'Click the map to add points along your route.'}</Phrase>
          )}
        </p>
      )}
      {points.length > 0 && (
        <div className="mt-2 grid gap-1.5 text-xs text-sand-300">
          <p role="status" className="text-sm text-sand-50">
            <Phrase>{'Total'}</Phrase>: <strong>{formatRouteDistance(fmt, measure.total)}</strong> · {points.length}{' '}
            <Phrase>{'points'}</Phrase>
          </p>
          {measure.legs.length > 1 && (
            <ol className="grid gap-0.5" aria-label={tr('Route legs')}>
              {measure.legs.map((leg, index) => (
                <li key={index}>
                  {index + 1} → {index + 2}: {formatRouteDistance(fmt, leg)}
                </li>
              ))}
            </ol>
          )}
          {measure.total > 0 && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
              {TRAVEL_MODES.map((mode) => (
                <div key={mode} className="contents">
                  <dt>
                    <Phrase>{MODE_LABELS[mode]}</Phrase>
                  </dt>
                  <dd className="text-sand-100">
                    {formatTravelTime(fmt, measure.times[mode])}{' '}
                    <span className="text-sand-400">({fmt.integer(TRAVEL_SPEEDS_KMH[mode])} km/h)</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <p className="text-sand-400">
            <Phrase>{'Straight-line distance. Travel times are rough guesses at a steady speed.'}</Phrase>
          </p>
          <label className="grid gap-1">
            <span>
              <Phrase>{'Link to this route'}</Phrase>
            </span>
            <input
              readOnly
              value={link}
              onFocus={(event) => event.currentTarget.select()}
              className="min-h-11 rounded-lg border border-sand-200/15 bg-obsidian-950/60 px-2 text-sm text-sand-100"
            />
          </label>
          {error && (
            <p role="alert" className="text-status-danger">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-1.5">
            <Button type="button" variant="secondary" disabled={!link} onClick={() => void copy()}>
              {copied ? <Phrase>{'Link copied'}</Phrase> : <Phrase>{'Copy link'}</Phrase>}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setCopied(false);
                onUndo();
              }}
            >
              <Phrase>{'Remove last point'}</Phrase>
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setCopied(false);
                onClear();
              }}
            >
              <Phrase>{'Clear route'}</Phrase>
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
