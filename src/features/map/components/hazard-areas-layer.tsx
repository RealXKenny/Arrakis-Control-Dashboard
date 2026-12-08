'use client';
import { useId, useMemo } from 'react';
import { HAZARD_KINDS, hazardShapesFor, type HazardKind, type HazardShape } from '../hazard-areas';

function drawShapes(shapes: HazardShape[], kind: string) {
  return shapes.map((shape, index) =>
    shape.type === 'circle' ? (
      <ellipse key={`${kind}-${index}`} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} />
    ) : (
      <polygon key={`${kind}-${index}`} points={shape.points.map((point) => point.join(',')).join(' ')} />
    ),
  );
}

/**
 * Hazard areas in the style of the game's map legend, as the RedBlink Console draws them (MIT; see NOTICE.md):
 * quicksand striped, drumsand filled with a dotted edge, radiation tinted with a dashed edge. Each kind is the union of
 * its circles and boxes, so its fill sits in one group and its edge is masked to the outside of the union. Line widths
 * and stripe spacing are divided by zoom to stay constant on screen.
 */
export default function HazardAreasLayer({
  mapName,
  config,
  zoom,
  kinds,
}: {
  mapName: string;
  config: { width: number; height: number; minX: number; maxX: number; minY: number; maxY: number; flipY?: boolean };
  zoom: number;
  kinds: ReadonlySet<HazardKind>;
}) {
  const id = useId().replace(/:/g, '');
  const { width, height, minX, maxX, minY, maxY, flipY } = config;
  const shapes = useMemo(
    () => hazardShapesFor(mapName, { width, height, minX, maxX, minY, maxY, flipY }),
    [mapName, width, height, minX, maxX, minY, maxY, flipY],
  );
  const drawn = useMemo(
    () => Object.fromEntries(HAZARD_KINDS.map((kind) => [kind, drawShapes(shapes[kind], kind)])),
    [shapes],
  ) as Record<HazardKind, React.ReactNode[]>;
  const px = 1 / Math.max(zoom, 0.01);
  const shown = HAZARD_KINDS.filter((kind) => kinds.has(kind) && shapes[kind].length > 0);
  if (shown.length === 0) return null;
  const w = Number(width);
  const h = Number(height);
  return (
    <svg
      className="map-hazard-areas"
      data-map-layer="hazard-areas"
      viewBox={`0 0 ${w} ${h}`}
      width={w * zoom}
      height={h * zoom}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none', overflow: 'hidden' }}
    >
      <defs>
        <pattern
          id={`${id}-stripes`}
          patternUnits="userSpaceOnUse"
          width={8 * px}
          height={8 * px}
          patternTransform="rotate(45)"
        >
          <rect className="stripe" width={2 * px} height={8 * px} />
        </pattern>
        {shown.map((kind) => (
          <mask key={kind} id={`${id}-${kind}-outside`} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
            <rect width={w} height={h} fill="white" />
            <g fill="black">{drawn[kind]}</g>
          </mask>
        ))}
      </defs>
      {shown.map((kind) => (
        <g key={kind} className={`hazard-${kind}`} data-kind={kind}>
          <g className="fill">{drawn[kind]}</g>
          {kind === 'quicksand' && (
            <g className="stripes" fill={`url(#${id}-stripes)`}>
              {drawn[kind]}
            </g>
          )}
          {/* Twice the width, masked to the outside half, so only the union's edge shows. */}
          <g
            className="edge"
            mask={`url(#${id}-${kind}-outside)`}
            strokeWidth={(kind === 'drumsand' ? 6 : 3.2) * px}
            strokeDasharray={
              kind === 'drumsand' ? `0 ${9 * px}` : kind.startsWith('radiation') ? `${10 * px} ${6 * px}` : undefined
            }
          >
            {drawn[kind]}
          </g>
        </g>
      ))}
    </svg>
  );
}
