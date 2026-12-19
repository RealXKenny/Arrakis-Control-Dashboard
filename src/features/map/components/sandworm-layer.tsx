'use client';
import { useMemo, type RefObject } from 'react';
import { usePhrase } from '../../../lib/i18n/context';
import MapMarker from './map-marker';
import useGlidingWorms from '../hooks/use-gliding-worms';
import { worldToMapPoint } from '../utils/coordinates';
import { markerKey } from '../utils/markers';
import {
  TRAIL_WINDOW_MS,
  formatDistance,
  formatSpan,
  wormTrackStats,
  type WormReading,
  type WormTracks,
} from '../utils/worm-tracks';

type MapConfig = { width: number; height: number; minX: number; maxX: number; minY: number; maxY: number };
type Marker = WormReading & { name?: string; realtime?: boolean };
const NO_YIELDS = [] as const;

function sameMarker(a, b) {
  if (!a || !b) return false;
  return a === b || (a.type === b.type && a.id != null && String(a.id) === String(b.id));
}

/**
 * Sandworms on the live map: each worm glides between realtime readings (useGlidingWorms) and trails the path it has
 * taken over the last few minutes, fading with age. A worm that dives leaves its trail until the trail ages out. The
 * popup adds the worm's recent speed and how much of its path is tracked. Trails sit under every marker (z-index 3).
 */
export default function SandwormLayer({
  worms,
  tracks,
  partition,
  config,
  zoom,
  showTrails,
  selected,
  hovered,
  mapLabel,
  frameRef,
  onSelect,
  onHover,
}: {
  worms: readonly Marker[];
  tracks: WormTracks;
  partition: string;
  config: MapConfig;
  zoom: number;
  showTrails: boolean;
  selected: unknown;
  hovered: unknown;
  mapLabel: string;
  frameRef?: RefObject<HTMLElement | null>;
  onSelect: (next) => void;
  onHover: (next) => void;
}) {
  const tr = usePhrase();
  const shown = useGlidingWorms(worms);
  const visibleIds = useMemo(() => new Set(worms.map((worm) => worm.id)), [worms]);
  const w = Number(config.width);
  const h = Number(config.height);

  const trails = !showTrails
    ? []
    : [...tracks.values()]
        .filter((track) => String(track.partition) === partition && (!track.present || visibleIds.has(track.id)))
        .flatMap((track) => {
          const head = track.present ? shown.get(track.id) : undefined;
          // The newest reading is where the worm is gliding to: the trail runs up to the worm as drawn.
          const world = head ? [...track.points.slice(0, -1), { ...head, t: track.lastSeen }] : track.points;
          const points = world.flatMap((point) => {
            const at = worldToMapPoint(point, config);
            return at ? [{ px: at.px, py: at.py, t: point.t }] : [];
          });
          return points.length > 1 ? [{ id: track.id, points, present: track.present }] : [];
        });
  // Trails fade by age against the latest reading, so they stay put between readings.
  const now = Math.max(0, ...[...tracks.values()].map((track) => track.lastSeen));

  return (
    <>
      {trails.length > 0 && (
        <svg
          className="live-map-worm-trails"
          data-map-layer="worm-trails"
          aria-hidden="true"
          viewBox={`0 0 ${w} ${h}`}
          width={w * zoom}
          height={h * zoom}
        >
          {trails.map((trail) => (
            <g key={trail.id} data-worm-trail={trail.id} data-present={trail.present ? 'true' : 'false'}>
              <polyline className="halo" points={trail.points.map((point) => `${point.px},${point.py}`).join(' ')} />
              {trail.points.slice(1).map((point, index) => {
                const from = trail.points[index];
                const age = Math.max(0, Math.min(1, (now - point.t) / TRAIL_WINDOW_MS));
                return (
                  <line
                    key={index}
                    x1={from.px}
                    y1={from.py}
                    x2={point.px}
                    y2={point.py}
                    strokeOpacity={(1 - age) * 0.7 + 0.3}
                  />
                );
              })}
            </g>
          ))}
        </svg>
      )}
      {worms.map((worm, index) => {
        const position = shown.get(worm.id) ?? worm;
        const point = worldToMapPoint(position, config);
        if (!point?.inBounds) return null;
        const stats = wormTrackStats(tracks.get(worm.id));
        const facts: [string, string][] = [];
        if (stats?.speedKmh != null) facts.push([tr('Speed'), `${Math.round(stats.speedKmh)} km/h`]);
        if (stats && stats.spanMs > 0)
          facts.push([tr('Tracked path'), `${formatDistance(stats.pathMetres)} · ${formatSpan(stats.spanMs)}`]);
        const pinned = sameMarker(selected, worm);
        return (
          <MapMarker
            key={markerKey(worm, index)}
            marker={worm}
            point={point}
            zoom={zoom}
            pinned={pinned}
            hovered={!selected && sameMarker(hovered, worm)}
            mapLabel={mapLabel}
            yields={NO_YIELDS}
            frameRef={frameRef}
            extraFacts={facts}
            onSelect={(next) => onSelect(pinned ? null : next)}
            onHover={onHover}
            onClose={() => onSelect(null)}
            tabbable={false}
          />
        );
      })}
    </>
  );
}
