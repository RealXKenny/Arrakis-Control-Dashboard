'use client';
import { useMemo } from 'react';
import { worldToMapPoint } from '../utils/coordinates';
import type { RoutePoint } from '../route';

/**
 * The measured route (#124) drawn over the map: a line through the clicked points and a numbered dot on each. Drawn in
 * map pixels inside an SVG sized to the zoomed map, like the region outlines, so it pans and zooms with the map. It
 * never takes pointer events, so clicks still reach the map underneath to add the next point.
 */
export function RouteLayer({
  points,
  mapConfig,
  zoom,
}: {
  points: readonly RoutePoint[];
  mapConfig: { width: unknown; height: unknown };
  zoom: number;
}) {
  const width = Number(mapConfig.width);
  const height = Number(mapConfig.height);
  const plotted = useMemo(
    () =>
      points
        .map((point) => worldToMapPoint(point, mapConfig))
        .filter((point): point is NonNullable<typeof point> => Boolean(point)),
    [points, mapConfig],
  );
  if (plotted.length === 0 || !(width > 0) || !(height > 0)) return null;
  // Line and dots keep the same size on screen at every zoom.
  const scale = 1 / Math.max(zoom, 0.01);
  return (
    <svg
      data-map-layer="route"
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      width={width * zoom}
      height={height * zoom}
      style={{ position: 'absolute', inset: 0, zIndex: 11, pointerEvents: 'none', overflow: 'visible' }}
    >
      {plotted.length > 1 && (
        <>
          <polyline
            points={plotted.map((p) => `${p.px},${p.py}`).join(' ')}
            fill="none"
            stroke="rgb(0 0 0 / 0.6)"
            strokeWidth={5 * scale}
            strokeLinejoin="round"
          />
          <polyline
            points={plotted.map((p) => `${p.px},${p.py}`).join(' ')}
            fill="none"
            stroke="var(--theme-accent, #e8a33d)"
            strokeWidth={2.5 * scale}
            strokeDasharray={`${8 * scale} ${5 * scale}`}
            strokeLinejoin="round"
          />
        </>
      )}
      {plotted.map((p, index) => (
        <g key={index} transform={`translate(${p.px} ${p.py})`}>
          <circle
            r={9 * scale}
            fill="rgb(0 0 0 / 0.75)"
            stroke="var(--theme-accent, #e8a33d)"
            strokeWidth={2 * scale}
          />
          <text textAnchor="middle" dominantBaseline="central" fontSize={10 * scale} fontWeight={700} fill="#fff">
            {index + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
