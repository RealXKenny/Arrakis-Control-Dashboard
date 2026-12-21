'use client';
import StormOverlay from './storm-overlay';
import { Phrase } from '../../../lib/i18n/context';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';

import MapMarker, { type PoiYield } from './map-marker';
import SectorGridOverlay from './sector-grid-overlay';
import PvpZonesLayer from './pvp-zones-layer';
import TiledMapImage from './tiled-map-image';
import { revisionedMapAsset } from '../asset-url';

import { worldToMapPoint } from '../utils/coordinates';

import { markerKey } from '../utils/markers';
import { POLAR_SINK_CONFIG, POLAR_SINK_REGIONS, type MapRegion } from '../polar-sink';
import { HAGGA_BASIN_REGIONS } from '../hagga-regions';
import { hasHazardAreas, type HazardKind } from '../hazard-areas';
import HazardAreasLayer from './hazard-areas-layer';
import TerritoryLayer from './territory-layer';
import HeatmapLayer from './heatmap-layer';
import SandwormLayer from './sandworm-layer';
import { RouteLayer } from './route-layer';
import type { WormTracks } from '../utils/worm-tracks';

/** Named regions drawn by the Regions overlay, by map. */
const MAP_REGIONS: Record<string, readonly MapRegion[]> = {
  HaggaBasin: HAGGA_BASIN_REGIONS,
  PolarSink: POLAR_SINK_REGIONS,
};
const NO_HAZARDS: ReadonlySet<HazardKind> = new Set();
// The Console's region label size on screen, in pixels.
const REGION_LABEL_PX = 15;
const NO_YIELDS: readonly PoiYield[] = [];
const NO_TRACKS: WormTracks = new Map();
const isRealtimeWorm = (marker) => Boolean(marker?.realtime) && String(marker?.type || '').toLowerCase() === 'worm';

function sameMarker(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  return a.type === b.type && a.id != null && String(a.id) === String(b.id);
}

const NO_ROUTE = [];
/** Resource heatmap types switched on (#122); one shared empty list keeps the layer memo stable. */
const NO_HEATMAP_TYPES = [];

const DeepDesertTerrain = dynamic(() => import('../terrain/scene/deep-desert-terrain'), { ssr: false });

export default function MapCanvas({
  mapName = 'HaggaBasin',
  mapConfig,
  markers,
  zoom,
  canvasRef,
  frameRef,
  coriolisLayout,
  gridOverlay,
  showSectorGrid = true,
  showPvpZones = true,
  showElevationLines = false,
  showRegions = true,
  showIceShelf = true,
  territory = null,
  heatmap = null,
  heatmapTypes = NO_HEATMAP_TYPES,
  hazardKinds = NO_HAZARDS,
  target,
  selected = null,
  poiYields = null,
  wormTracks = NO_TRACKS,
  realtimePartition = '',
  showWormTrails = true,
  onSelectMarker,
  route = NO_ROUTE,
  coriolisCycleAt = null as string | null,
}) {
  const [hovered, setHovered] = useState(null);
  const [terrainReady, setTerrainReady] = useState(false);
  const [terrainError, setTerrainError] = useState('');
  const [terrainSnapshot, setTerrainSnapshot] = useState(false);
  const isDeepDesert = mapName === 'DeepDesert';
  const isPolarSink = mapName === 'PolarSink';
  const hazardAreas = hasHazardAreas(mapName);
  const terrainEnabled =
    isDeepDesert && Number.isInteger(coriolisLayout) && coriolisLayout >= 0 && coriolisLayout <= 11;
  const terrainMessage = terrainError || (!terrainEnabled && isDeepDesert ? 'current layout was not reported' : '');

  useEffect(() => {
    setTerrainReady(false);
    setTerrainError('');
    setTerrainSnapshot(false);
  }, [mapName, coriolisLayout]);

  const plottedMarkers = useMemo(() => {
    if (!mapConfig) {
      return [];
    }

    return (
      markers
        .map((marker, index) => ({
          marker,
          index,
          point: worldToMapPoint(marker, mapConfig),
        }))
        .filter(({ point }) => point && point.inBounds)
        // Where the game's hazard areas are drawn, they stand in for the hazard markers, as on the Console.
        .filter(({ marker }) => !(hazardAreas && String(marker?.type || '').toLowerCase() === 'hazard'))
        // Sandworms glide and trail their path in their own layer.
        .filter(({ marker }) => !isRealtimeWorm(marker))
    );
  }, [markers, mapConfig, hazardAreas]);
  const worms = useMemo(() => markers.filter(isRealtimeWorm), [markers]);

  // Region outlines in map pixels, drawn as one SVG over the image.
  const regionShapes = useMemo(() => {
    const regions = MAP_REGIONS[mapName];
    if (!regions || !mapConfig) return [];
    return regions.flatMap((region) => {
      const label = worldToMapPoint({ x: region.label[0], y: region.label[1] }, mapConfig);
      const points = region.points.map(([x, y]) => worldToMapPoint({ x, y }, mapConfig));
      if (!label || points.some((point) => !point)) return [];
      return [
        {
          name: region.name,
          points: points.map((point) => `${Math.round(point!.px)},${Math.round(point!.py)}`).join(' '),
          px: Math.round(label.px),
          py: Math.round(label.py),
        },
      ];
    });
  }, [mapName, mapConfig]);

  const targetPoint = useMemo(() => {
    if (!target || !mapConfig) {
      return null;
    }

    return worldToMapPoint(target, mapConfig);
  }, [target, mapConfig]);

  if (!mapConfig) {
    return null;
  }

  const width = Number(mapConfig.width) * zoom;
  const mapLabelText = mapConfig.label || (isDeepDesert ? 'Deep Desert' : isPolarSink ? 'Polar Sink' : 'Hagga Basin');

  const height = Number(mapConfig.height) * zoom;

  return (
    <div
      ref={canvasRef}
      data-terrain-state={
        !isDeepDesert ? 'disabled' : terrainReady ? 'ready' : terrainMessage ? 'unavailable' : 'loading'
      }
      data-terrain-error={terrainMessage || undefined}
      data-map-resolution={`${mapConfig.width}x${mapConfig.height}`}
      style={{
        position: 'relative',
        width,
        height,
        flexShrink: 0,
        margin: '0 auto',
      }}
    >
      {isPolarSink ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- one fixed 4096 px map image, served by the asset route */}
          <img
            src={revisionedMapAsset(POLAR_SINK_CONFIG.image)}
            alt={mapConfig.label || 'Polar Sink'}
            draggable={false}
            data-map-image="polar-sink"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 0, userSelect: 'none' }}
          />
          {showIceShelf && (
            // eslint-disable-next-line @next/next/no-img-element -- transparent layer of the same extent
            <img
              src={revisionedMapAsset(POLAR_SINK_CONFIG.iceShelfImage)}
              alt=""
              aria-hidden="true"
              draggable={false}
              data-map-layer="ice-shelf"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 1,
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            />
          )}
        </>
      ) : (
        <TiledMapImage
          mapName={mapName}
          label={mapConfig.label || (mapName === 'DeepDesert' ? 'Deep Desert' : 'Hagga Basin')}
          hidden={terrainReady || (terrainSnapshot && !terrainError)}
          displayWidth={width}
        />
      )}

      {showRegions && regionShapes.length > 0 && (
        <svg
          className="live-map-regions"
          data-map-layer="regions"
          aria-hidden="true"
          viewBox={`0 0 ${Number(mapConfig.width)} ${Number(mapConfig.height)}`}
          width={width}
          height={height}
          style={{ zIndex: 3 }}
        >
          {regionShapes.map((region) => (
            <g key={region.name}>
              <polygon className="halo" points={region.points} />
              <polygon points={region.points} />
            </g>
          ))}
          {regionShapes.map((region) => (
            <text key={region.name} x={region.px} y={region.py} fontSize={REGION_LABEL_PX / Math.max(zoom, 0.01)}>
              {region.name}
            </text>
          ))}
        </svg>
      )}

      <HeatmapLayer heatmap={heatmap} types={heatmapTypes} mapConfig={mapConfig} zoom={zoom} />

      <TerritoryLayer territory={territory} mapConfig={mapConfig} zoom={zoom} />

      {hazardAreas && <HazardAreasLayer mapName={mapName} config={mapConfig} zoom={zoom} kinds={hazardKinds} />}

      {terrainEnabled && (
        <DeepDesertTerrain
          config={mapConfig}
          layout={coriolisLayout}
          zoom={zoom}
          frameRef={frameRef}
          elevationLines={showElevationLines}
          onSnapshot={() => setTerrainSnapshot(true)}
          onReady={() => {
            setTerrainError('');
            setTerrainReady(true);
          }}
          onUnavailable={(reason) => {
            setTerrainReady(false);
            setTerrainError(reason);
          }}
        />
      )}

      {isDeepDesert && !terrainReady && !(terrainSnapshot && !terrainError) && (
        // The flat preview under the terrain is nearly featureless sand, so say plainly what is happening.
        <span role="status" className="live-map-terrain-status" data-state={terrainMessage ? 'unavailable' : 'loading'}>
          {terrainMessage ? (
            <>
              <Phrase>{'Showing the flat map: terrain unavailable'}</Phrase> ({terrainMessage})
            </>
          ) : (
            <Phrase>{'Loading Deep Desert terrain…'}</Phrase>
          )}
        </span>
      )}

      {isDeepDesert && showPvpZones && (
        <PvpZonesLayer
          zones={gridOverlay?.zones}
          width={Number(mapConfig.width)}
          height={Number(mapConfig.height)}
          zoom={zoom}
        />
      )}

      {isDeepDesert && (
        <StormOverlay
          cycleAt={coriolisCycleAt}
          width={Number(mapConfig.width) * zoom}
          height={Number(mapConfig.height) * zoom}
        />
      )}

      {isDeepDesert && showSectorGrid && (
        <SectorGridOverlay
          overlay={gridOverlay}
          width={Number(mapConfig.width)}
          height={Number(mapConfig.height)}
          zoom={zoom}
        />
      )}

      {targetPoint && (
        <span
          style={{
            position: 'absolute',
            left: targetPoint.px * zoom,
            top: targetPoint.py * zoom,
            width: 22,
            height: 22,
            transform: 'translate(-50%, -50%)',
            border: '1px solid var(--theme-muted)',
            borderRadius: '50%',
            boxShadow: '0 0 0 3px color-mix(in srgb, var(--theme-accent) 18%, transparent)',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: '50%',
              top: -8,
              width: 1,
              height: 38,
              background: 'color-mix(in srgb, var(--theme-accent) 70%, transparent)',
              transform: 'translateX(-50%)',
            }}
          />

          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: -8,
              width: 38,
              height: 1,
              background: 'color-mix(in srgb, var(--theme-accent) 70%, transparent)',
              transform: 'translateY(-50%)',
            }}
          />
        </span>
      )}

      <RouteLayer points={route} mapConfig={mapConfig} zoom={zoom} />

      <SandwormLayer
        worms={worms}
        tracks={wormTracks}
        partition={String(realtimePartition)}
        config={mapConfig}
        zoom={zoom}
        showTrails={showWormTrails}
        selected={selected}
        hovered={hovered}
        mapLabel={mapLabelText}
        frameRef={frameRef}
        onSelect={(next) => onSelectMarker?.(next)}
        onHover={setHovered}
      />

      {plottedMarkers.map(({ marker, index, point }) => {
        const pinned = sameMarker(selected, marker);
        return (
          <MapMarker
            key={markerKey(marker, index)}
            marker={marker}
            point={point}
            zoom={zoom}
            pinned={pinned}
            // As on the Console, hovering previews a popup only while none is pinned.
            hovered={!selected && sameMarker(hovered, marker)}
            mapLabel={mapLabelText}
            yields={(marker?.yieldGroup && poiYields?.[marker.yieldGroup]) || NO_YIELDS}
            frameRef={frameRef}
            onSelect={(next) => onSelectMarker?.(pinned ? null : next)}
            onHover={setHovered}
            onClose={() => onSelectMarker?.(null)}
            tabbable={false}
          />
        );
      })}
    </div>
  );
}
