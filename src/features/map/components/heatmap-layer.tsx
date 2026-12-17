'use client';
import { useMemo } from 'react';
import { usePhrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import { HEATMAP_LAYERS, type HeatmapType, type HeatmapView } from '../heatmap';
import { worldToMapPoint } from '../utils/coordinates';

type Tile = { key: string; x: number; y: number; width: number; height: number; opacity: number };

/**
 * Resource heatmap (#122): each switched-on resource type shades the 500 m cells where it was seen, darker where it
 * was seen in more of the recorded readings. Opacity is relative to the type's busiest cell so a rare resource still
 * shows; the busiest cell's share of readings is in the screen-reader summary. Drawn under the markers and never clickable.
 */
export default function HeatmapLayer({
  heatmap,
  types,
  mapConfig,
  zoom,
}: {
  heatmap: HeatmapView | null;
  types: readonly HeatmapType[];
  mapConfig: Record<string, unknown> | null;
  zoom: number;
}) {
  const tr = usePhrase();
  const fmt = useFormat();
  const layers = useMemo(() => {
    if (!heatmap || !mapConfig || heatmap.samples <= 0) return [];
    const size = heatmap.cellSize;
    return HEATMAP_LAYERS.filter((layer) => types.includes(layer.type)).map((layer) => {
      const cells = heatmap.types[layer.type] ?? [];
      const busiest = cells.reduce((max, cell) => Math.max(max, cell[2]), 0);
      const tiles: Tile[] = [];
      for (const [cx, cy, seen] of cells) {
        const a = worldToMapPoint({ x: cx * size, y: cy * size }, mapConfig);
        const b = worldToMapPoint({ x: (cx + 1) * size, y: (cy + 1) * size }, mapConfig);
        if (!a || !b) continue;
        tiles.push({
          key: `${cx},${cy}`,
          x: Math.min(a.px, b.px),
          y: Math.min(a.py, b.py),
          width: Math.abs(b.px - a.px),
          height: Math.abs(b.py - a.py),
          opacity: 0.12 + 0.5 * (busiest > 0 ? seen / busiest : 0),
        });
      }
      return { ...layer, tiles, cells };
    });
  }, [heatmap, types, mapConfig]);

  if (!mapConfig || !heatmap || layers.every((layer) => layer.tiles.length === 0)) return null;
  const width = Number(mapConfig.width);
  const height = Number(mapConfig.height);
  return (
    <>
      <svg
        data-map-layer="heatmap"
        viewBox={`0 0 ${width} ${height}`}
        width={width * zoom}
        height={height * zoom}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none', overflow: 'visible' }}
      >
        {layers.map((layer) => (
          <g key={layer.type} data-heatmap-type={layer.type} fill={`hsl(${layer.hue})`}>
            {layer.tiles.map((tile) => (
              <rect
                key={tile.key}
                data-heatmap-cell={tile.key}
                x={tile.x}
                y={tile.y}
                width={tile.width}
                height={tile.height}
                fillOpacity={Number(tile.opacity.toFixed(3))}
              />
            ))}
          </g>
        ))}
      </svg>
      <ul className="sr-only" aria-label={tr('Resource heatmap')}>
        {layers.map((layer) => (
          <li key={layer.type}>
            {tr(layer.label)}: {tr('Areas')} {fmt.integer(layer.cells.length)}
            {layer.cells.length > 0 && (
              <>
                {' · '}
                {tr('Busiest area')} {fmt.percent(layer.cells[0][2] / heatmap.samples, 0)}
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
