'use client';
import React from 'react';
import { z } from 'zod';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { PageHeader } from '../../../components/ui/page-header';
import { MAP_LABELS, type MapName } from '../maps';
import { projectLocation } from '../utils/location-projection';
import { arrakeenCategories, arrakeenMarkers, markerSprites, type ArrakeenCategory } from '../utils/arrakeen-markers';
import { hubPoiAtlasCategory, hubPoiCategory, hubPoiTitle } from '../utils/hub-poi';
import { hubConsoleSubtype } from '../utils/hub-icons';
import useLivePlayer from '../hooks/use-live-player';
import useMapDrag from '../hooks/use-map-drag';
import useMapZoom, { MAX_ZOOM } from '../hooks/use-map-zoom';
import MapToolbar from './map-toolbar';
import MapLayers, { MapSearch, type LayerSection } from './map-layers';
import MapMarker from './map-marker';
import MapStatusBar from './map-status-bar';
import { MapTabs } from './map-tabs';
import styles from '../styles/map.module.css';
import { mapAspectStyle } from '../utils/map-aspect';
import { revisionedMapAsset } from '../asset-url';

/*
 * The Social Hub maps (Arrakeen, Harko Village) in the same layout as the live maps: title row with Auto-refresh and
 * Refresh, the Map view box with the Overview tiles, Search + Layers on the left, the zoom toolbar, and Console-style
 * markers with the Console's popup. Hubs have no world markers on the Console, so the map is the hub image with its
 * points of interest and the member's own character.
 */

const AUTO_REFRESH_KEY = 'map-auto-refresh';
// Contracts crowd the hub, so they start hidden; a member can switch them on in Layers.
const DEFAULT_DISABLED: Record<string, boolean> = { 'hub-contracts': true };
const REFRESH_MS = 30000;

const readingSchema = z.object({
  ok: z.literal(true),
  location: z.enum(['Arrakeen', 'HarkoVillage']),
  position: z
    .object({
      x: z.number().finite(),
      y: z.number().finite(),
      z: z.number().finite(),
      partition: z.number().int().nonnegative(),
    })
    .nullable(),
  observedAt: z.string().datetime(),
});
type Reading = z.infer<typeof readingSchema>;
const hubPointsSchema = z.object({
  ok: z.literal(true),
  points: z
    .array(
      z.object({
        id: z.string().max(100),
        subtype: z.string().max(64),
        x: z.number().finite(),
        y: z.number().finite(),
      }),
    )
    .max(200),
});

type HubMarker = {
  id: number | string;
  title: string;
  category: ArrakeenCategory;
  left: number;
  top: number;
  sprite: [number, number] | undefined;
  /** The Console's marker icon for this kind of place, when it has one; else the hub atlas sprite is drawn. */
  subtype: string | null;
  world?: { x: number; y: number };
};

/**
 * Hub image and its pixel size: the hub "map config" the shared zoom hook fits to the frame. The URL carries the map
 * asset hash so the browser keeps the image between visits, and the asset route sends its AVIF or WebP copy (#136).
 */
const HUB_IMAGES: Partial<Record<MapName, { src: string; width: number; height: number }>> = {
  Arrakeen: { src: revisionedMapAsset('/maps/arrakeen.png'), width: 1200, height: 572 },
  HarkoVillage: { src: revisionedMapAsset('/maps/harko-village.png'), width: 1200, height: 622 },
};

const CATEGORY_KEYS: Record<ArrakeenCategory, string> = {
  Locations: 'hub-locations',
  'Services and trainers': 'hub-services',
  Contracts: 'hub-contracts',
};
const CATEGORY_ICONS: Record<ArrakeenCategory, string> = {
  Locations: 'live-map-legend-dot marker-poi subtype-imperialconsulate',
  'Services and trainers': 'live-map-legend-dot marker-poi subtype-vendor',
  Contracts: 'live-map-legend-dot hub-legend-contract',
};

// The hub marker atlas: 66 x 88 px cells in a 1074 x 1208 px sheet, drawn 28 px tall like the Console's POI icons.
const ATLAS_SCALE = 28 / 88;
function atlasStyle(sprite: [number, number] | undefined): React.CSSProperties | undefined {
  if (!sprite) return undefined;
  return {
    width: 66 * ATLAS_SCALE,
    backgroundImage: `url(${revisionedMapAsset('/maps/arrakeen-marker-atlas.webp')})`,
    backgroundSize: `${1074 * ATLAS_SCALE}px ${1208 * ATLAS_SCALE}px`,
    backgroundPosition: `${-sprite[0] * ATLAS_SCALE}px ${-sprite[1] * ATLAS_SCALE}px`,
    backgroundRepeat: 'no-repeat',
    backgroundColor: 'transparent',
  };
}

function useHubPoints(mapName: MapName) {
  const [points, setPoints] = React.useState<HubMarker[]>([]);
  React.useEffect(() => {
    setPoints([]);
    if (mapName !== 'HarkoVillage') return;
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch('/api/v2/map/poi?map=HarkoVillage', {
          cache: 'no-store',
          signal: controller.signal,
        });
        const parsed = hubPointsSchema.safeParse(await response.json());
        if (!response.ok || !parsed.success) return;
        setPoints(
          parsed.data.points.flatMap((point) => {
            const place = projectLocation('HarkoVillage', point);
            if (!place) return [];
            const title = hubPoiTitle(point.subtype);
            return [
              {
                id: point.id,
                title,
                category: hubPoiCategory(point.subtype),
                ...place,
                sprite: markerSprites[hubPoiAtlasCategory(point.subtype)],
                subtype: hubConsoleSubtype(point.subtype, title),
                world: { x: point.x, y: point.y },
              },
            ];
          }),
        );
      } catch {
        /* Points are optional; the map still works without them. */
      }
    })();
    return () => controller.abort();
  }, [mapName]);
  return points;
}

const ARRAKEEN: HubMarker[] = arrakeenMarkers.map((marker) => ({
  ...marker,
  subtype: hubConsoleSubtype(null, marker.title),
}));

export default function HubMapWindow({ mapName }: { mapName: MapName }) {
  const tr = usePhrase();
  const image = HUB_IMAGES[mapName]!;
  const label = MAP_LABELS[mapName];

  const [autoRefresh, setAutoRefresh] = React.useState(true);
  React.useEffect(() => {
    try {
      if (window.localStorage.getItem(AUTO_REFRESH_KEY) === 'off') setAutoRefresh(false);
    } catch {
      // Storage can be blocked; the switch then starts on.
    }
  }, []);
  const toggleAutoRefresh = React.useCallback(() => {
    setAutoRefresh((current) => {
      try {
        window.localStorage.setItem(AUTO_REFRESH_KEY, current ? 'off' : 'on');
      } catch {
        // The choice then lasts for this page only.
      }
      return !current;
    });
  }, []);

  // The linked character's own position, read every 30 seconds while the page is visible.
  const [reading, setReading] = React.useState<Reading | null>(null);
  const [status, setStatus] = React.useState('Loading location…');
  const [loading, setLoading] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const active = React.useRef<AbortController | null>(null);
  const refresh = React.useCallback(async () => {
    if (document.hidden || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const timer = setTimeout(() => controller.abort(), 15000);
    setLoading(true);
    setStatus('Checking location…');
    try {
      const response = await fetch(`/api/v2/map?map=${encodeURIComponent(mapName)}`, {
        cache: 'no-store',
        signal: controller.signal,
      });
      const parsed = readingSchema.safeParse(await response.json());
      if (!response.ok || !parsed.success || parsed.data.location !== mapName)
        throw new Error('Location reading is unavailable.');
      if (active.current !== controller) return;
      setReading(parsed.data);
      setFailed(false);
      setStatus(
        parsed.data.position
          ? 'Your linked character is in this location.'
          : 'Your linked character was not reported online in this location.',
      );
    } catch {
      if (active.current === controller) {
        setReading(null);
        setFailed(true);
        setStatus('Location reading is unavailable.');
      }
    } finally {
      clearTimeout(timer);
      if (active.current === controller) {
        active.current = null;
        setLoading(false);
      }
    }
  }, [mapName]);
  React.useEffect(() => {
    void refresh();
    const timer = autoRefresh ? setInterval(() => void refresh(), REFRESH_MS) : null;
    const visibility = () => {
      if (document.hidden) {
        active.current?.abort();
        active.current = null;
        setLoading(false);
        setReading(null);
        setStatus('Location reading paused while this page is hidden.');
      } else void refresh();
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener('visibilitychange', visibility);
      active.current?.abort();
      active.current = null;
    };
  }, [refresh, autoRefresh]);
  const livePlayer = useLivePlayer(mapName, Boolean(reading?.position));

  const harkoPoints = useHubPoints(mapName);
  const allMarkers = mapName === 'Arrakeen' ? ARRAKEEN : harkoPoints;

  // Layers: the member's character, then the hub's own marker kinds; switches remembered per map, as on live maps.
  const legendKey = `map-legend-${mapName}-v2`;
  const [disabled, setDisabled] = React.useState<Record<string, boolean>>(DEFAULT_DISABLED);
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
  React.useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(legendKey) || '{}');
      setDisabled({
        ...DEFAULT_DISABLED,
        ...(saved?.disabled && typeof saved.disabled === 'object' ? saved.disabled : {}),
      });
      setExpanded(saved?.expanded && typeof saved.expanded === 'object' ? saved.expanded : {});
    } catch {
      setDisabled(DEFAULT_DISABLED);
      setExpanded({});
    }
  }, [legendKey]);
  const save = React.useCallback(
    (nextDisabled: Record<string, boolean>, nextExpanded: Record<string, boolean>) => {
      try {
        window.localStorage.setItem(legendKey, JSON.stringify({ disabled: nextDisabled, expanded: nextExpanded }));
      } catch {
        // The layer choice then lasts for this page only.
      }
    },
    [legendKey],
  );
  const setMany = React.useCallback(
    (changes: Record<string, boolean>) =>
      setDisabled((current) => {
        const next = { ...current, ...changes };
        save(next, expanded);
        return next;
      }),
    [expanded, save],
  );
  const toggle = React.useCallback((key: string) => setMany({ [key]: !disabled[key] }), [disabled, setMany]);
  const toggleExpanded = React.useCallback(
    (key: string) =>
      setExpanded((current) => {
        const next = { ...current, [key]: !current[key] };
        save(disabled, next);
        return next;
      }),
    [disabled, save],
  );

  const [search, setSearch] = React.useState('');
  const query = search.trim().toLowerCase();
  const visibleMarkers = allMarkers.filter(
    (marker) =>
      !disabled[CATEGORY_KEYS[marker.category]] &&
      (!query || `${marker.title} ${marker.category}`.toLowerCase().includes(query)),
  );

  const position = reading?.position ? (livePlayer ?? reading.position) : null;
  const playerPlace = position ? projectLocation(mapName, position) : null;
  const showPlayer = Boolean(playerPlace) && !disabled.player && (!query || 'your character player'.includes(query));

  const sections: LayerSection[] = [
    {
      title: null,
      expanded: true,
      rows: [
        {
          type: 'player',
          label: tr('Your character'),
          count: playerPlace ? 1 : 0,
          disabled: Boolean(disabled.player),
          expanded: false,
          iconClass: 'live-map-legend-dot marker-player online',
          subtypes: [],
        },
      ],
    },
    {
      title: 'Social Hub',
      expanded: expanded['section:Social Hub'] !== false,
      rows: arrakeenCategories
        .filter((category) => category !== 'Contracts' || allMarkers.some((marker) => marker.category === category))
        .map((category) => ({
          type: CATEGORY_KEYS[category],
          label: tr(category),
          count: allMarkers.filter((marker) => marker.category === category).length,
          disabled: Boolean(disabled[CATEGORY_KEYS[category]]),
          expanded: false,
          iconClass: CATEGORY_ICONS[category],
          subtypes: [],
        })),
    },
  ];

  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLDivElement | null>(null);
  const mapConfig = React.useMemo(() => ({ width: image.width, height: image.height }), [image]);
  const { zoom, setZoomAround, fitMap, zoomPercent, getMinimumZoom } = useMapZoom({ mapConfig, frameRef, canvasRef });
  const { drag, handleMouseDown, handleMouseMove, stopDragging } = useMapDrag({ frameRef });
  const pressAt = React.useRef<{ x: number; y: number } | null>(null);
  const [selected, setSelected] = React.useState<number | string | null>(null);
  const [hovered, setHovered] = React.useState<number | string | null>(null);

  React.useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('input, select, textarea, button, a')) return;
      if (event.key === 'Escape') setSelected(null);
      else if (event.key === '+' || event.key === '=') setZoomAround(zoom * 1.18);
      else if (event.key === '-') setZoomAround(zoom * 0.84);
      else if (event.key.toLowerCase() === 'f') fitMap();
      else if (event.key.toLowerCase() === 'r') void refresh();
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [zoom, setZoomAround, fitMap, refresh]);

  const characterState = !reading ? (failed ? 'Unavailable' : '—') : reading.position ? 'In this hub' : 'Not here';

  return (
    <>
      <PageHeader
        eyebrow="Arrakis"
        title="Live map"
        description="Social hub points of interest, your character, search, layer filtering, zoom and pan."
      >
        <div className={styles.titleActions}>
          <Button
            type="button"
            className={styles.switchToggle}
            data-enabled={autoRefresh ? 'true' : 'false'}
            aria-pressed={autoRefresh}
            onClick={toggleAutoRefresh}
          >
            <span className={styles.switchLabel}>
              <Phrase>{'Auto-refresh'}</Phrase>
            </span>
            <strong className={styles.switchState}>{autoRefresh ? tr('On') : tr('Off')}</strong>
          </Button>
          <Button type="button" className={styles.mapButton} onClick={() => void refresh()}>
            <Phrase>{'Refresh'}</Phrase>
          </Button>
        </div>
      </PageHeader>

      <section className={styles.viewSection} aria-labelledby="map-view-title">
        <h2 id="map-view-title" className={styles.viewTitle}>
          <Phrase>{'Map view'}</Phrase>
        </h2>
        <div className={styles.viewControls}>
          <div className={styles.viewField}>
            <span className={styles.viewLabel}>
              <Phrase>{'Map'}</Phrase>
            </span>
            <MapTabs mapName={mapName} />
          </div>
        </div>
        <div className={styles.viewSummary}>
          <span className={styles.viewLabel}>
            <Phrase>{'Overview'}</Phrase>
          </span>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span>
                <Phrase>{'Visible'}</Phrase>
              </span>
              <strong>{visibleMarkers.length + (showPlayer ? 1 : 0)}</strong>
            </div>
            <div className={styles.stat}>
              <span>
                <Phrase>{'Points of interest'}</Phrase>
              </span>
              <strong>{allMarkers.length}</strong>
            </div>
            <div className={styles.stat}>
              <span>
                <Phrase>{'Zoom'}</Phrase>
              </span>
              <strong>{zoomPercent}%</strong>
            </div>
            <div className={styles.stat}>
              <span>
                <Phrase>{'Your character'}</Phrase>
              </span>
              <strong>{characterState === '—' ? characterState : tr(characterState)}</strong>
            </div>
          </div>
        </div>
      </section>

      <div
        className={styles.workspace}
        data-map-workspace
        data-map-mode="2d"
        // The map's own proportions, so the CSS can size the frame to hug the image.
        style={mapAspectStyle(mapConfig)}
      >
        <aside className={styles.mapSidebar} aria-label={tr('Map layers')}>
          <MapSearch
            value={search}
            onChange={setSearch}
            matches={query ? visibleMarkers.length : null}
            placeholder={tr('Vendor, trainer, contract…')}
            hint={tr('Searches the hub’s places, vendors, trainers and contracts.')}
          />
          <MapLayers
            overlays={[]}
            sections={sections}
            onToggle={toggle}
            onSetMany={setMany}
            onToggleExpanded={toggleExpanded}
          >
            <div className={styles.realtimeControls}>
              {/* Once the character is on the map, the marker says it; the sentence only explains its absence. */}
              {!reading?.position && <span role="status">{tr(status)}</span>}
              {livePlayer && (
                <span>
                  <Phrase>{'Live position · inferred match'}</Phrase>
                </span>
              )}
              {reading?.position && !playerPlace && (
                <span>
                  <Phrase>{'Your position is outside the map image.'}</Phrase>
                </span>
              )}
              <span>
                <Phrase>{'Your linked character’s position is private to you. Other players are not shown.'}</Phrase>
              </span>
              <span>
                {mapName === 'Arrakeen' ? (
                  <Phrase>{'Marker positions are approximate. Source: Map Genie.'}</Phrase>
                ) : (
                  <Phrase>{'Marker positions are approximate. Source: Dune Console points of interest.'}</Phrase>
                )}
              </span>
            </div>
          </MapLayers>
        </aside>

        <div className={styles.mapMain}>
          <MapToolbar
            zoom={zoom}
            minimumZoom={getMinimumZoom()}
            maximumZoom={MAX_ZOOM}
            onZoomOut={() => setZoomAround(zoom * 0.84)}
            onZoomIn={() => setZoomAround(zoom * 1.18)}
            onZoomTo={(next) => setZoomAround(next)}
            onFit={fitMap}
          />

          <section className={styles.mapPanel} data-map-panel aria-label={`${label} live map`}>
            <div
              ref={frameRef}
              className={`${styles.mapViewport} hag-map-frame`}
              tabIndex={0}
              role="region"
              aria-label={tr('Map')}
              onMouseDown={(event) => {
                pressAt.current = { x: event.clientX, y: event.clientY };
                handleMouseDown(event);
              }}
              onClick={(event) => {
                const press = pressAt.current;
                if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 5) setSelected(null);
              }}
              onMouseMove={handleMouseMove}
              onMouseUp={stopDragging}
              onMouseLeave={stopDragging}
              style={{
                position: 'relative',
                flex: 1,
                minHeight: 0,
                minWidth: 0,
                overflow: 'auto',
                cursor: drag ? 'grabbing' : 'grab',
                scrollbarWidth: 'thin',
                scrollbarColor: 'var(--theme-border) var(--theme-surface)',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              <div
                ref={canvasRef}
                data-map-resolution={`${image.width}x${image.height}`}
                style={{
                  position: 'relative',
                  width: image.width * zoom,
                  height: image.height * zoom,
                  flexShrink: 0,
                  margin: '0 auto',
                }}
              >
                {/* The hub maps are local game images served through the same-origin asset route. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.src}
                  alt={`${label} map`}
                  draggable={false}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', userSelect: 'none' }}
                />
                {visibleMarkers.map((marker) => {
                  const pinned = selected === marker.id;
                  return (
                    <MapMarker
                      key={marker.id}
                      marker={{
                        id: marker.id,
                        type: 'poi',
                        subtype: marker.subtype ?? 'hubatlas',
                        subtypeLabel: marker.title,
                        ...(marker.world ?? {}),
                      }}
                      typeLabel={tr(marker.category)}
                      iconStyle={marker.subtype ? undefined : atlasStyle(marker.sprite)}
                      point={{ px: (marker.left / 100) * image.width, py: (marker.top / 100) * image.height }}
                      zoom={zoom}
                      pinned={pinned}
                      hovered={selected === null && hovered === marker.id}
                      mapLabel={label}
                      yields={[]}
                      frameRef={frameRef}
                      onSelect={() => setSelected(pinned ? null : marker.id)}
                      onHover={(next) => setHovered(next ? marker.id : null)}
                      onClose={() => setSelected(null)}
                    />
                  );
                })}
                {showPlayer && playerPlace && (
                  <MapMarker
                    marker={{ id: 'you', type: 'player', name: tr('Your character'), online: true }}
                    ariaLabel={tr('Your approximate position')}
                    point={{ px: (playerPlace.left / 100) * image.width, py: (playerPlace.top / 100) * image.height }}
                    zoom={zoom}
                    pinned={selected === 'you'}
                    hovered={selected === null && hovered === 'you'}
                    mapLabel={label}
                    yields={[]}
                    frameRef={frameRef}
                    onSelect={() => setSelected(selected === 'you' ? null : 'you')}
                    onHover={(next) => setHovered(next ? 'you' : null)}
                    onClose={() => setSelected(null)}
                  />
                )}
              </div>
            </div>

            <MapStatusBar
              loading={loading}
              error={failed ? status : null}
              markerCount={visibleMarkers.length + (showPlayer ? 1 : 0)}
              zoomPercent={zoomPercent}
              target={null}
            />
          </section>
        </div>
      </div>
    </>
  );
}
