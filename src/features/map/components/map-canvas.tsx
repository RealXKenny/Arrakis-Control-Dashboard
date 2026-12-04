'use client';
import { Phrase } from '../../../lib/i18n/context';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';

import MapMarker from './map-marker';
import SectorGridOverlay from './sector-grid-overlay';
import TiledMapImage from './tiled-map-image';

import { worldToMapPoint } from '../utils/coordinates';

import { markerKey } from '../utils/markers';
import { POLAR_SINK_CONFIG, POLAR_SINK_REGIONS } from '../polar-sink';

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
  showElevationLines = false,
  showRegions = true,
  showIceShelf = true,
  target,
  onSelectMarker,
}) {
  const [terrainReady, setTerrainReady] = useState(false);
  const [terrainError, setTerrainError] = useState('');
  const [terrainSnapshot, setTerrainSnapshot] = useState(false);
  const isDeepDesert = mapName === 'DeepDesert';
  const isPolarSink = mapName === 'PolarSink';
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

    return markers
      .map((marker, index) => ({
        marker,
        index,
        point: worldToMapPoint(marker, mapConfig),
      }))
      .filter(({ point }) => point && point.inBounds);
  }, [markers, mapConfig]);

  // Region outlines in map pixels, drawn as one SVG over the image.
  const regionShapes = useMemo(() => {
    if (!isPolarSink || !mapConfig) return [];
    return POLAR_SINK_REGIONS.flatMap((region) => {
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
  }, [isPolarSink, mapConfig]);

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

  const height = Number(mapConfig.height) * zoom;

  const gridSize = Math.max(25, 100 * zoom);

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
            src={POLAR_SINK_CONFIG.image}
            alt={mapConfig.label || 'Polar Sink'}
            draggable={false}
            data-map-image="polar-sink"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 0, userSelect: 'none' }}
          />
          {showIceShelf && (
            // eslint-disable-next-line @next/next/no-img-element -- transparent layer of the same extent
            <img
              src={POLAR_SINK_CONFIG.iceShelfImage}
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
          {showRegions && regionShapes.length > 0 && (
            <svg
              data-map-layer="regions"
              aria-hidden="true"
              viewBox={`0 0 ${Number(mapConfig.width)} ${Number(mapConfig.height)}`}
              width={width}
              height={height}
              style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none', overflow: 'visible' }}
            >
              {regionShapes.map((region) => (
                <g key={region.name}>
                  <polygon
                    points={region.points}
                    fill="none"
                    stroke="rgba(214, 236, 255, 0.75)"
                    strokeWidth={2 / zoom}
                    strokeDasharray={`${10 / zoom} ${6 / zoom}`}
                    strokeLinejoin="round"
                  />
                  <text
                    x={region.px}
                    y={region.py}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={14 / zoom}
                    fill="rgba(240, 248, 255, 0.92)"
                    stroke="rgba(10, 20, 30, 0.75)"
                    strokeWidth={3 / zoom}
                    paintOrder="stroke"
                    style={{ letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}
                  >
                    {region.name}
                  </text>
                </g>
              ))}
            </svg>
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

      {isDeepDesert && !terrainReady && (
        <span
          role="status"
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 20,
            padding: '5px 8px',
            color: terrainMessage ? 'var(--theme-soft)' : 'var(--theme-muted)',
            background: 'var(--theme-masthead)',
            border: '1px solid color-mix(in srgb, var(--theme-accent) 35%, transparent)',
            borderRadius: 4,
            fontSize: 10,
            pointerEvents: 'none',
          }}
        >
          {terrainMessage ? `3D terrain unavailable: ${terrainMessage}` : <Phrase>{'Loading 3D terrain…'}</Phrase>}
        </span>
      )}

      {!isDeepDesert && !isPolarSink && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            backgroundImage: `
              linear-gradient(
                color-mix(in srgb, var(--theme-accent) 5%, transparent) 1px,
                transparent 1px
              ),
              linear-gradient(
                90deg,
                color-mix(in srgb, var(--theme-accent) 5%, transparent) 1px,
                transparent 1px
              )
            `,
            backgroundSize: `${gridSize}px ${gridSize}px`,
            zIndex: 2,
          }}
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

      {plottedMarkers.map(({ marker, index, point }) => (
        <MapMarker
          key={markerKey(marker, index)}
          marker={marker}
          index={index}
          point={point}
          zoom={zoom}
          onSelect={onSelectMarker}
        />
      ))}
    </div>
  );
}
