'use client';
import { usePhrase } from '../../../lib/i18n/context';

type Zone = { pvp: boolean; rows: string; x: number; y: number; width: number; height: number };

/**
 * The Deep Desert's PvP rows (red) and PvE rows (green) as a light wash under the markers, with a thin border and a
 * small label per band, so the map underneath stays readable.
 */
export default function PvpZonesLayer({
  zones,
  width,
  height,
  zoom,
}: {
  zones: Zone[] | undefined;
  width: number;
  height: number;
  zoom: number;
}) {
  const tr = usePhrase();
  if (!Array.isArray(zones) || zones.length === 0) return null;
  const size = 13 / Math.max(zoom, 0.01);
  return (
    <svg
      data-map-layer="pvp-zones"
      viewBox={`0 0 ${width} ${height}`}
      width={width * zoom}
      height={height * zoom}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none', overflow: 'visible' }}
    >
      {zones.map((zone) => {
        const color = zone.pvp ? '220, 60, 50' : '70, 190, 110';
        return (
          <g key={zone.rows} data-zone={zone.pvp ? 'pvp' : 'pve'}>
            <rect
              x={zone.x}
              y={zone.y}
              width={zone.width}
              height={zone.height}
              fill={`rgba(${color}, 0.14)`}
              stroke={`rgba(${color}, 0.75)`}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={zone.x + 8 / Math.max(zoom, 0.01)}
              y={zone.y + 8 / Math.max(zoom, 0.01)}
              fontSize={size}
              dominantBaseline="hanging"
              fill={`rgb(${zone.pvp ? '255, 190, 180' : '190, 255, 205'})`}
              stroke="rgba(16, 11, 4, .85)"
              strokeWidth={3}
              paintOrder="stroke"
              vectorEffect="non-scaling-stroke"
              style={{ fontWeight: 700, letterSpacing: '0.06em' }}
            >
              {`${zone.pvp ? tr('PvP') : tr('PvE')} · ${tr('Rows')} ${zone.rows}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
