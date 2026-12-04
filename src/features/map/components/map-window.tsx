'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';

import React from 'react';
import { uniqueMapMarkers } from '../utils/markers';
import dynamic from 'next/dynamic';
import type { MapCamera } from '../terrain/scene/map-scene-3d';

const MapScene3D = dynamic(() => import('../terrain/scene/map-scene-3d'), { ssr: false });

import MapToolbar from './map-toolbar';
import MapCanvas from './map-canvas';
import MarkerDetails from './marker-details';
import MapStatusBar from './map-status-bar';

import useMapData from '../hooks/use-map-data';
import useRealtimeData from '../hooks/use-realtime-data';
import useLivePlayer from '../hooks/use-live-player';
import useSmoothedPosition from '../hooks/use-smoothed-position';
import useMapZoom from '../hooks/use-map-zoom';
import useMapDrag from '../hooks/use-map-drag';

import styles from '../styles/map.module.css';
import type { MapPin } from '../utils/pin';

const LEGEND_STORAGE_KEY_PREFIX = 'map-legend';
const DEFAULT_DISABLED_MARKERS = {
  realtime_npc: true,
  civilian: true,
  storage: true,
  ore: true,
  scrap: true,
  flora: true,
  fortress: true,
  hazard: true,
  enemy: true,
  // A shader effect on the rendered 2D terrain: off until asked for.
  'elevation-lines': true,
};
const DEFAULT_EXPANDED_MARKERS = {
  vehicle: false,
  poi: false,
  house_representative: false,
  trainer: false,
};

const LEGEND_CATEGORIES = [
  { type: 'worm', label: 'Sandworms (realtime)' },
  { type: 'realtime_npc', label: 'NPCs (realtime)' },
  { type: 'civilian', label: 'Civilians (realtime)' },
  { type: 'storm', label: 'Sandstorms (realtime)' },
  { type: 'coriolis', label: 'Coriolis (realtime)' },
  {
    type: 'sector-grid',
    label: 'Sector Grid',
    map: 'DeepDesert',
  },
  {
    type: 'elevation-lines',
    label: 'Elevation Lines (2D terrain)',
    map: 'DeepDesert',
  },
  {
    type: 'regions',
    label: 'Regions',
    map: 'PolarSink',
  },
  {
    type: 'ice-shelf',
    label: 'Ice Shelf',
    map: 'PolarSink',
  },
  {
    type: 'player',
    label: 'Player',
  },
  {
    type: 'vehicle',
    label: 'Vehicle',
    subtypes: [
      ['sandbike', 'Sandbike'],
      ['buggy', 'Buggy'],
      ['sandcrawler', 'Sandcrawler'],
      ['treadwheel', 'Treadwheel'],
      ['assaultornithopter', 'Assault Ornithopter'],
      ['ornithopter', 'Ornithopter'],
      ['lightornithopter', 'Light Ornithopter'],
      ['mediumornithopter', 'Medium Ornithopter'],
      ['transportornithopter', 'Transport Ornithopter'],
      ['containervehicle', 'Container Vehicle'],
      ['tank', 'Tank'],
    ],
  },
  {
    type: 'base',
    label: 'Base',
  },
  {
    type: 'storage',
    label: 'Storage',
  },
  {
    type: 'spice',
    label: 'Possible Spice Locations',
  },
  {
    type: 'spice_active',
    label: 'Active Spice Fields',
  },
  {
    type: 'flour_sand',
    label: 'Flour Sand',
  },
  {
    type: 'ore',
    label: 'Ore & Pickups',
    subtypes: [
      ['glacialice', 'Glacial Ice'],
      ['salvagedplastic', 'Salvaged Plastic'],
      ['irradiatedparts', 'Irradiated Parts'],
    ],
  },
  {
    type: 'scrap',
    label: 'Wreckage & Scrap',
    subtypes: [],
  },
  {
    type: 'flora',
    label: 'Flora',
    subtypes: [],
  },
  {
    type: 'poi',
    label: "POI's",
    subtypes: [
      ['cave', 'Cave'],
      ['polarcave', 'Polar Cave'],
      ['dungeon', 'Dungeon'],
      ['heatsource', 'Heat Source'],
      ['ecolab', 'Ecolab'],
      ['shipwreck', 'Shipwreck'],
      ['sietch', 'Sietch'],
      ['tradingpost', 'Trading Post'],
      ['taxiservice', 'Taxi Service'],
    ],
  },
  {
    type: 'house_representative',
    label: 'House Representative',
    subtypes: [
      ['houserepresentativeargosaz', 'Argosaz'],
      ['houserepresentativedyvetz', 'Dyvetz'],
      ['houserepresentativeecaz', 'Ecaz'],
      ['houserepresentativehagal', 'Hagal'],
      ['houserepresentativehurata', 'Hurata'],
      ['houserepresentativeimota', 'Imota'],
      ['houserepresentativekenola', 'Kenola'],
      ['houserepresentativelindaren', 'Lindaren'],
      ['houserepresentativemaros', 'Maros'],
      ['houserepresentativemikarrol', 'Mikarrol'],
      ['houserepresentativemoritani', 'Moritani'],
      ['houserepresentativenovebruns', 'Novebruns'],
      ['houserepresentativerichese', 'Richese'],
      ['houserepresentativesor', 'Sor'],
      ['houserepresentativetaligari', 'Taligari'],
      ['houserepresentativethorvald', 'Thorvald'],
      ['houserepresentativevernius', 'Vernius'],
    ],
  },
  {
    type: 'trainer',
    label: 'Trainer',
    subtypes: [
      ['trainerbenegesserit', 'Bene Gesserit'],
      ['trainermentat', 'Mentat'],
      ['trainerplanetologist', 'Planetologist'],
      ['trainerswordmaster', 'Swordmaster'],
      ['trainertrooper', 'Trooper'],
    ],
  },
  {
    type: 'fortress',
    label: 'Fortresses',
    subtypes: [],
  },
  {
    type: 'hazard',
    label: 'Hazards',
    subtypes: [],
  },
  {
    type: 'enemy',
    label: 'Enemies',
    subtypes: [],
  },
];

/** Overlay rows that switch a drawn layer rather than a marker type. */
const OVERLAY_TYPES = new Set(['sector-grid', 'elevation-lines', 'regions', 'ice-shelf']);

/** "GlacialIce" / "glacial_ice" -> "Glacial Ice", for sub-types the curated lists do not name yet. */
function subtypeLabel(raw: unknown) {
  const text = String(raw || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim();
  return text ? text.replace(/\b[a-z]/g, (letter) => letter.toUpperCase()) : '';
}

/**
 * The sub-types a category shows: every sub-type present in the reading, never only a curated list, so a type the game
 * adds (as 1.6.0 did on Polar Sink) gets its own row with no code change. Curated names and order come first.
 */
function observedSubtypes(category, markers) {
  if (!Array.isArray(category.subtypes)) return [];
  const raw = new Map<string, unknown>();
  for (const marker of markers) {
    if (
      String(marker?.type || '')
        .trim()
        .toLowerCase() !== category.type
    )
      continue;
    const key = normalizeSubtype(marker?.subtype);
    if (key && !raw.has(key)) raw.set(key, marker?.subtype);
  }
  const listed = category.subtypes
    .filter(([subtype]) => raw.has(normalizeSubtype(subtype)))
    .map(([subtype, label]) => [normalizeSubtype(subtype), label]);
  const named = new Set(listed.map(([subtype]) => subtype));
  const extra = [...raw.entries()]
    .filter(([subtype]) => !named.has(subtype))
    .map(([subtype, value]) => [subtype, subtypeLabel(value) || subtype])
    .sort((a, b) => a[1].localeCompare(b[1]));
  return [...listed, ...extra];
}

function normalizeSubtype(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
}

function getLegendIconClass(category, subtype) {
  if (subtype) {
    return ['live-map-marker', `marker-${category.type}`, `subtype-${subtype}`].join(' ');
  }

  if (category.subtypes?.length) {
    return ['live-map-marker', `marker-${category.type}`, `subtype-${category.subtypes[0][0]}`].join(' ');
  }

  return ['live-map-marker', `marker-${category.type}`].join(' ');
}

function isLinkedPlayerMarker(item, pawnId: string) {
  return (
    String(item?.type || '').toLowerCase() === 'player' &&
    String(item?.id ?? item?.player_id ?? item?.playerId ?? item?.pawn_id ?? item?.pawnId ?? '').trim() === pawnId
  );
}

export default function MapWindow({ mapName = 'HaggaBasin', pin = null }: { mapName?: string; pin?: MapPin | null }) {
  const tr = usePhrase();
  const {
    mapConfig,
    markers: staticMarkers,
    coriolisLayout,
    coriolisNextCycleAt,
    gridOverlay,
    error,
    loading,
    loadMap,
  } = useMapData(mapName);
  // Polar Sink has no realtime agent source or rendered terrain yet: it is the 2D map with Console markers.
  const isPolarSink = mapName === 'PolarSink';
  const realtime = useRealtimeData(mapName, Boolean(mapConfig) && !isPolarSink);
  const livePlayer = useSmoothedPosition(
    useLivePlayer(mapName, Boolean(mapConfig) && realtime.enabled && !isPolarSink),
  );
  const liveApplied = Boolean(
    livePlayer && staticMarkers.some((item) => isLinkedPlayerMarker(item, livePlayer.pawnId)),
  );
  const markers = React.useMemo(
    () =>
      uniqueMapMarkers([
        ...staticMarkers.map((item) =>
          livePlayer && isLinkedPlayerMarker(item, livePlayer.pawnId)
            ? { ...item, x: livePlayer.x, y: livePlayer.y, z: livePlayer.z }
            : item,
        ),
        ...realtime.markers,
      ]),
    [staticMarkers, realtime.markers, livePlayer],
  );
  const availableCategories = React.useMemo(() => {
    const present = new Set(
      markers.map((marker) =>
        String(marker?.type || '')
          .trim()
          .toLowerCase(),
      ),
    );
    return LEGEND_CATEGORIES.filter((category) =>
      category.type === 'sector-grid'
        ? category.map === mapName && Boolean(gridOverlay)
        : OVERLAY_TYPES.has(category.type)
          ? category.map === mapName
          : present.has(category.type),
    );
  }, [markers, mapName, gridOverlay]);

  const legendStorageKey = `${LEGEND_STORAGE_KEY_PREFIX}-${mapName}-v2`;

  const [selected, setSelected] = React.useState(null);
  // A planning pin opens the 2D view, where its target ring is drawn. The Deep Desert also opens in 2D: its rendered
  // 2D terrain is cached per layout and comes up far sooner than the 3D scene.
  const can3D = mapName !== 'PolarSink';
  const [view3D, setView3D] = React.useState(!pin && can3D && mapName !== 'DeepDesert');
  const [sceneStatus, setSceneStatus] = React.useState('Loading 3D terrain…');
  const cameraRef = React.useRef<MapCamera | null>(null);
  const [hudTarget, setHudTarget] = React.useState<HTMLDivElement | null>(null);

  const target = pin;

  const [legendDisabled, setLegendDisabled] = React.useState<Record<string, boolean>>(() => ({
    ...DEFAULT_DISABLED_MARKERS,
  }));

  const [legendExpanded, setLegendExpanded] = React.useState({ ...DEFAULT_EXPANDED_MARKERS });

  const [legendOpen, setLegendOpen] = React.useState(true);

  const frameRef = React.useRef(null);

  const canvasRef = React.useRef(null);

  const { zoom, setZoomAround, fitMap, zoomPercent } = useMapZoom({
    mapConfig,
    frameRef,
    canvasRef,
  });

  const { drag, handleMouseDown, handleMouseMove, stopDragging } = useMapDrag({
    frameRef,
  });

  React.useEffect(() => {
    let disabled = { ...DEFAULT_DISABLED_MARKERS };
    let expanded = { ...DEFAULT_EXPANDED_MARKERS };
    let open = true;
    try {
      const saved = window.localStorage.getItem(legendStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          if (parsed.disabled && typeof parsed.disabled === 'object') disabled = { ...disabled, ...parsed.disabled };
          if (parsed.expanded && typeof parsed.expanded === 'object') expanded = { ...expanded, ...parsed.expanded };
          if (typeof parsed.open === 'boolean') open = parsed.open;
        }
      }
    } catch {
      // Dev note: stale legend settings are returned to the sands.
    }
    setLegendDisabled(disabled);
    setLegendExpanded(expanded);
    setLegendOpen(open);
  }, [legendStorageKey]);

  const saveLegendState = React.useCallback(
    (disabled, expanded, open) => {
      try {
        window.localStorage.setItem(
          legendStorageKey,
          JSON.stringify({
            disabled,
            expanded,
            open,
          }),
        );
      } catch {
        // Dev note: the map works even when localStorage takes a personal day.
      }
    },
    [legendStorageKey],
  );

  const toggleLegendItem = React.useCallback(
    (key) => {
      setLegendDisabled((current) => {
        const next = {
          ...current,
          [key]: !current[key],
        };

        saveLegendState(next, legendExpanded, legendOpen);

        return next;
      });
    },
    [legendExpanded, legendOpen, saveLegendState],
  );

  const toggleLegendCategory = React.useCallback(
    (type) => {
      toggleLegendItem(type);
    },
    [toggleLegendItem],
  );

  const toggleLegendExpanded = React.useCallback(
    (type) => {
      setLegendExpanded((current) => {
        const next = {
          ...current,
          [type]: !current[type],
        };

        saveLegendState(legendDisabled, next, legendOpen);

        return next;
      });
    },
    [legendDisabled, legendOpen, saveLegendState],
  );

  const toggleLegendOpen = React.useCallback(() => {
    setLegendOpen((current) => {
      const next = !current;

      saveLegendState(legendDisabled, legendExpanded, next);

      return next;
    });
  }, [legendDisabled, legendExpanded, saveLegendState]);

  const visibleMarkers = React.useMemo(() => {
    return markers.filter((marker) => {
      const type = String(marker?.type || '')
        .trim()
        .toLowerCase();

      const subtype = normalizeSubtype(marker?.subtype);

      if (legendDisabled[type]) {
        return false;
      }

      if (subtype && legendDisabled[`${type}:${subtype}`]) {
        return false;
      }

      return true;
    });
  }, [markers, legendDisabled]);

  const refreshMap = React.useCallback(() => {
    void loadMap(true);
  }, [loadMap]);

  const handleKeyDown = React.useCallback(
    (event) => {
      if (event.target instanceof HTMLElement && event.target.closest('input, select, textarea, button, a')) return;
      if (event.key === 'Escape') {
        setSelected(null);
        return;
      }

      if (event.key === '+' || event.key === '=') {
        event.preventDefault();

        if (view3D) cameraRef.current?.zoom(1.18);
        else setZoomAround(zoom * 1.18);

        return;
      }

      if (event.key === '-') {
        event.preventDefault();

        if (view3D) cameraRef.current?.zoom(0.84);
        else setZoomAround(zoom * 0.84);

        return;
      }

      if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        if (view3D) cameraRef.current?.fit();
        else fitMap();
        return;
      }

      if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        refreshMap();
      }
    },
    [zoom, setZoomAround, fitMap, refreshMap, view3D],
  );

  React.useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <div className={styles.workspace} data-map-workspace data-map-mode={view3D ? '3d' : '2d'}>
      <section className={styles.mapPanel} data-map-panel>
        <MapToolbar
          view3D={view3D}
          can3D={can3D}
          onToggleView={() => {
            setView3D(!view3D);
            setSceneStatus('Loading 3D terrain…');
          }}
          zoomPercent={zoomPercent}
          coriolisNextCycleAt={coriolisNextCycleAt}
          onZoomOut={() => (view3D ? cameraRef.current?.zoom(0.84) : setZoomAround(zoom * 0.84))}
          onZoomIn={() => (view3D ? cameraRef.current?.zoom(1.18) : setZoomAround(zoom * 1.18))}
          onFit={() => (view3D ? cameraRef.current?.fit() : fitMap())}
          onRefresh={refreshMap}
        />

        {view3D && <div ref={setHudTarget} className={styles.sceneControlBar} data-map-controls />}

        <div
          ref={frameRef}
          className={`${styles.mapViewport} hag-map-frame`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          style={{
            position: 'relative',
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            overflow: view3D ? 'hidden' : 'auto',
            cursor: drag ? 'grabbing' : 'grab',
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--theme-border) var(--theme-surface)',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {mapConfig && view3D ? (
            <MapScene3D
              key={`${mapName}:${coriolisLayout}`}
              mapName={mapName}
              mapConfig={mapConfig}
              layout={coriolisLayout}
              markers={visibleMarkers}
              gridOverlay={gridOverlay}
              showSectorGrid={!legendDisabled['sector-grid']}
              cameraRef={cameraRef}
              hudTarget={hudTarget}
              onSelectMarker={setSelected}
              onReady={() => setSceneStatus('')}
              onUnavailable={(reason) => {
                setSceneStatus(`3D unavailable: ${reason}. Showing 2D map.`);
                setView3D(false);
              }}
            />
          ) : mapConfig ? (
            <MapCanvas
              mapName={mapName}
              mapConfig={mapConfig}
              markers={visibleMarkers}
              zoom={zoom}
              canvasRef={canvasRef}
              frameRef={frameRef}
              coriolisLayout={coriolisLayout}
              gridOverlay={gridOverlay}
              showSectorGrid={!legendDisabled['sector-grid']}
              showElevationLines={!legendDisabled['elevation-lines']}
              showRegions={!legendDisabled.regions}
              showIceShelf={!legendDisabled['ice-shelf']}
              target={target}
              onSelectMarker={setSelected}
            />
          ) : (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                color: 'var(--theme-muted)',
                fontSize: 12,
              }}
            >
              <div
                style={{
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    color: 'var(--theme-text)',
                    marginBottom: 8,
                  }}
                >
                  {mapName === 'DeepDesert' ? (
                    <Phrase>{'Deep Desert'}</Phrase>
                  ) : mapName === 'PolarSink' ? (
                    <Phrase>{'Polar Sink'}</Phrase>
                  ) : (
                    <Phrase>{'Hagga Basin'}</Phrase>
                  )}
                </div>

                {loading ? <Phrase>{'Loading map...'}</Phrase> : <Phrase>{'Map unavailable'}</Phrase>}
              </div>
            </div>
          )}

          <MarkerDetails
            marker={selected?.realtime ? realtime.markers.find((marker) => marker.id === selected.id) : selected}
            onClose={() => setSelected(null)}
            onFlyTo={view3D ? () => cameraRef.current?.focus(selected) : undefined}
          />
          {sceneStatus && (view3D || sceneStatus.startsWith('3D unavailable')) && (
            <span
              role="status"
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                zIndex: 30,
                color: 'var(--theme-soft)',
                background: 'var(--theme-masthead)',
                border: '1px solid var(--theme-border)',
                borderRadius: 999,
                backdropFilter: 'blur(8px)',
                padding: '6px 10px',
                fontSize: 11,
              }}
            >
              {sceneStatus}
            </span>
          )}
        </div>

        {error && (
          <div
            style={{
              padding: '8px 12px',
              color: 'var(--theme-danger)',
              background: 'var(--theme-surface)',
              borderTop: '1px solid var(--theme-border)',
              fontSize: 11,
            }}
          >
            <Phrase>{'MAP ERROR:'}</Phrase> {error}
          </div>
        )}

        <MapStatusBar
          view3D={view3D}
          loading={loading}
          error={error}
          markerCount={visibleMarkers.length}
          zoomPercent={zoomPercent}
          target={target}
        />
      </section>

      <aside className={`${styles.mapLegend} ${legendOpen ? '' : styles.mapLegendCollapsed}`}>
        <Button
          type="button"
          className={styles.mapLegendHeader}
          onClick={toggleLegendOpen}
          aria-expanded={legendOpen}
          title={legendOpen ? tr('Collapse map legend') : tr('Expand map legend')}
        >
          <span>
            <Phrase>{'Map layers'}</Phrase>
          </span>

          <span>{legendOpen ? '−' : '+'}</span>
        </Button>

        {legendOpen && (
          <div className={styles.realtimeControls}>
            <Button
              type="button"
              className={styles.mapButton}
              aria-pressed={realtime.enabled}
              onClick={realtime.toggle}
            >
              <Phrase>{'Realtime'}</Phrase> {realtime.enabled ? <Phrase>{'on'}</Phrase> : <Phrase>{'off'}</Phrase>}
            </Button>
            {realtime.enabled && realtime.sources.length > 0 && (
              <select
                aria-label={tr('Realtime instance')}
                value={realtime.partition}
                onChange={(event) => realtime.setPartition(event.target.value)}
              >
                {realtime.sources.map((source) => (
                  <option key={source.partition} value={source.partition}>
                    Instance {source.partition}
                    {source.ready ? '' : ' (not ready)'}
                  </option>
                ))}
              </select>
            )}
            <span role="status">{realtime.status}</span>
            {liveApplied && (
              <span>
                <Phrase>{'Character position: inferred live match'}</Phrase>
              </span>
            )}
          </div>
        )}

        {legendOpen && (
          <div className={styles.mapLegendBody}>
            {availableCategories.length === 0 && (
              <p className={styles.legendEmpty}>
                <Phrase>{'No layers are available in this reading.'}</Phrase>
              </p>
            )}
            {availableCategories.map((category) => {
              const categoryDisabled = !!legendDisabled[category.type];

              const subtypes = observedSubtypes(category, markers);
              const hasSubtypes = subtypes.length > 0;
              const count = markers.filter(
                (marker) =>
                  String(marker?.type || '')
                    .trim()
                    .toLowerCase() === category.type,
              ).length;

              const expanded = !!legendExpanded[category.type];

              return (
                <div key={category.type} className={styles.mapLegendCategory}>
                  <div className={styles.mapLegendCategoryRow}>
                    <label
                      className={styles.mapLegendCategoryButton}
                      title={categoryDisabled ? `Show ${category.label}` : `Hide ${category.label}`}
                    >
                      <input
                        type="checkbox"
                        aria-label={category.label}
                        className={styles.legendCheckbox}
                        checked={!categoryDisabled}
                        onChange={() => toggleLegendCategory(category.type)}
                      />
                      <span className={styles.mapLegendCategoryName}>
                        {category.label}
                        {!OVERLAY_TYPES.has(category.type) ? ` (${count})` : ''}
                      </span>
                    </label>

                    {hasSubtypes && (
                      <Button
                        type="button"
                        className={styles.mapLegendExpandButton}
                        onClick={() => toggleLegendExpanded(category.type)}
                        aria-expanded={expanded}
                        title={expanded ? `Collapse ${category.label}` : `Expand ${category.label}`}
                      >
                        {expanded ? '⌄' : '›'}
                      </Button>
                    )}
                  </div>

                  {hasSubtypes && expanded && (
                    <div className={styles.mapLegendSubtypes}>
                      {subtypes.map(([subtype, label]) => {
                        const normalized = normalizeSubtype(subtype);

                        const key = `${category.type}:${normalized}`;

                        const disabled = !!legendDisabled[key];

                        return (
                          <label
                            key={key}
                            className={styles.mapLegendSubtype}
                            title={disabled ? `Show ${label}` : `Hide ${label}`}
                          >
                            <input
                              type="checkbox"
                              className={styles.legendCheckbox}
                              checked={!categoryDisabled && !disabled}
                              disabled={categoryDisabled}
                              onChange={() => toggleLegendItem(key)}
                            />
                            <span className={styles.mapLegendIconSmall}>
                              <span className={getLegendIconClass(category, normalized)} />
                            </span>

                            <span className={styles.mapLegendSubtypeName}>{label}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </aside>
    </div>
  );
}
