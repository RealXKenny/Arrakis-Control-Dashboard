'use client';
import { useMemo } from 'react';
import { usePhrase } from '../../../lib/i18n/context';
import { HAGGA_BASIN_REGIONS } from '../hagga-regions';
import { territoryHues, type TerritoryView } from '../territory';
import { deepDesertSectorBounds } from '../utils/sector-grid';
import { worldToMapPoint } from '../utils/coordinates';

type Shape = {
  area: string;
  /** SVG polygon points in map pixels. */
  points: string;
  labelX: number;
  labelY: number;
  /** Where the area is, for the screen-reader list: the region name or the sector. */
  place: string;
  holder: { id: string; name: string } | null;
};

/**
 * Guild territory (#164): each area a guild holds is washed in that guild's colour with the guild's name on it;
 * contested areas (a tie) are grey and say so. Deep Desert areas are whole sectors, Hagga Basin areas are the game's
 * named regions. Drawn under the markers and never clickable; a visually hidden list gives the same facts to screen
 * readers.
 */
export default function TerritoryLayer({
  territory,
  mapConfig,
  zoom,
}: {
  territory: TerritoryView | null;
  mapConfig: Record<string, unknown> | null;
  zoom: number;
}) {
  const tr = usePhrase();
  const shapes = useMemo<Shape[]>(() => {
    if (!territory || !mapConfig) return [];
    const at = (x: number, y: number) => worldToMapPoint({ x, y }, mapConfig);
    return territory.areas.flatMap((entry): Shape[] => {
      if (territory.map === 'DeepDesert') {
        const bounds = deepDesertSectorBounds(entry.area);
        if (!bounds) return [];
        const corners = [
          at(bounds.minX, bounds.minY),
          at(bounds.maxX, bounds.minY),
          at(bounds.maxX, bounds.maxY),
          at(bounds.minX, bounds.maxY),
        ];
        const centre = at((bounds.minX + bounds.maxX) / 2, (bounds.minY + bounds.maxY) / 2);
        if (corners.some((point) => !point) || !centre) return [];
        return [
          {
            area: entry.area,
            points: corners.map((point) => `${Math.round(point!.px)},${Math.round(point!.py)}`).join(' '),
            labelX: centre.px,
            labelY: centre.py,
            place: entry.area,
            holder: entry.holder,
          },
        ];
      }
      const areaId = Number(entry.area.replace(/^region:/, ''));
      const region = HAGGA_BASIN_REGIONS.find((candidate) => candidate.areaId === areaId);
      if (!region) return [];
      const points = region.points.map(([x, y]) => at(x, y));
      const label = at(region.label[0], region.label[1]);
      if (points.some((point) => !point) || !label) return [];
      return [
        {
          area: entry.area,
          points: points.map((point) => `${Math.round(point!.px)},${Math.round(point!.py)}`).join(' '),
          labelX: label.px,
          labelY: label.py,
          place: region.name,
          holder: entry.holder,
        },
      ];
    });
  }, [territory, mapConfig]);
  const hues = useMemo(() => territoryHues(territory?.areas ?? []), [territory]);

  if (!mapConfig || shapes.length === 0) return null;
  const width = Number(mapConfig.width);
  const height = Number(mapConfig.height);
  const size = 14 / Math.max(zoom, 0.01);
  return (
    <>
      <svg
        data-map-layer="territory"
        viewBox={`0 0 ${width} ${height}`}
        width={width * zoom}
        height={height * zoom}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none', overflow: 'visible' }}
      >
        {shapes.map((shape) => {
          const hue = shape.holder ? hues.get(shape.holder.id) : undefined;
          const fill = hue === undefined ? 'hsla(0, 0%, 60%, 0.22)' : `hsla(${hue}, 75%, 50%, 0.26)`;
          const stroke = hue === undefined ? 'hsla(0, 0%, 75%, 0.85)' : `hsla(${hue}, 80%, 62%, 0.9)`;
          return (
            <g key={shape.area} data-territory-area={shape.area} data-territory-guild={shape.holder?.name ?? ''}>
              <polygon
                points={shape.points}
                fill={fill}
                stroke={stroke}
                strokeWidth={2}
                strokeDasharray={shape.holder ? undefined : '6 4'}
                vectorEffect="non-scaling-stroke"
              />
              <text
                x={shape.labelX}
                y={shape.labelY}
                fontSize={size}
                textAnchor="middle"
                dominantBaseline="central"
                fill="rgb(255, 246, 230)"
                stroke="rgba(16, 11, 4, .88)"
                strokeWidth={3}
                paintOrder="stroke"
                vectorEffect="non-scaling-stroke"
                style={{ fontWeight: 700 }}
              >
                {shape.holder ? shape.holder.name : tr('Contested')}
              </text>
            </g>
          );
        })}
      </svg>
      <ul className="sr-only" aria-label={tr('Guild territory')}>
        {shapes.map((shape) => (
          <li key={shape.area}>
            {shape.place}: {shape.holder ? shape.holder.name : tr('Contested')}
          </li>
        ))}
      </ul>
    </>
  );
}
