'use client';
import { Phrase, usePhrase, useLocale } from '../../../lib/i18n/context';
import { formatDateTimeIn } from '../../../lib/i18n/format';
import { Button } from '../../../components/ui/button';

import React from 'react';
import { uniqueMapMarkers } from '../utils/markers';

import MapToolbar from './map-toolbar';
import SpiceSectorsPanel from './spice-sectors-panel';
import MapLayers, { MapSearch } from './map-layers';
import MapCanvas from './map-canvas';
import MapStatusBar from './map-status-bar';

import useMapData from '../hooks/use-map-data';
import { MapTabs } from './map-tabs';
import type { MapName } from '../maps';
import useRealtimeData from '../hooks/use-realtime-data';
import useLivePlayer from '../hooks/use-live-player';
import useSmoothedPosition from '../hooks/use-smoothed-position';
import useWormTracks from '../hooks/use-worm-tracks';
import { wormWarning } from '../utils/worm-warning';
import { formatDistance } from '../utils/worm-tracks';
import useMapZoom, { MAX_ZOOM } from '../hooks/use-map-zoom';
import useMapDrag from '../hooks/use-map-drag';
import usePlayerFinder from '../hooks/use-player-finder';
import PlayerFinder from './player-finder';
import MyVehicles from './my-vehicles';
import useMyVehicles from '../hooks/use-my-vehicles';
import useTerritory from '../hooks/use-territory';
import useNamedPlaces from '../hooks/use-named-places';
import { PLACE_KINDS, PLACE_KIND_LABELS, placeMarker, type NamedPlace } from '../named-places';
import useResourceHeatmap from '../hooks/use-resource-heatmap';
import { HEATMAP_LAYERS } from '../heatmap';
import { myVehiclesOnMap, type MyVehiclePin } from '../my-vehicles';
import { LayerSetsCard } from './layer-sets-card';
import { SharedPinCard } from './shared-pin-card';
import { RouteCard } from './route-card';
import { NamedPlacesCard } from './named-places-card';
import { addRoutePoint, type RoutePoint } from '../route';
import type { SharedPin } from '../shared-pins';
import { centredScroll, followStep, type FindablePlayer } from '../player-finder';
import { mapPixelsToWorld, worldToMapPoint } from '../utils/coordinates';
import { LIVE_MAP_NAMES, isLiveMapName } from '../maps';
import { panDelta, readingOrder, tabTarget } from '../utils/map-keyboard';
import { HAZARD_KINDS, HAZARD_SUBTYPE, hasHazardAreas, hazardAreaCounts, type HazardKind } from '../hazard-areas';

import { PageHeader } from '../../../components/ui/page-header';
import CoriolisCountdown from './coriolis-countdown';
import RebootCountdown from './reboot-countdown';
import styles from '../styles/map.module.css';
import { mapAspectStyle } from '../utils/map-aspect';
import type { MapPin } from '../utils/pin';
import { prefersReducedMotion } from '../../../lib/ui/motion';

const AUTO_REFRESH_KEY = 'map-auto-refresh';
/** Jumping to a player zooms in at least this many times past the fitted view, so the marker is easy to spot. */
const JUMP_ZOOM_FACTOR = 4;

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
  // Guild territory (#164): off until asked for, so the map only reads it for members who want it.
  territory: true,
  // Resource heatmap (#122): every type off until asked for, so the map only reads it for members who want it.
  ...Object.fromEntries(HEATMAP_LAYERS.map((layer) => [layer.layer, true])),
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
    label: 'Elevation Lines',
    map: 'DeepDesert',
  },
  {
    type: 'pvp-zones',
    label: 'PvP zones',
    map: 'DeepDesert',
  },
  {
    type: 'regions',
    label: 'Regions',
    map: ['HaggaBasin', 'PolarSink'],
  },
  {
    type: 'ice-shelf',
    label: 'Ice Shelf',
    map: 'PolarSink',
  },
  {
    type: 'territory',
    label: 'Guild territory',
    map: ['HaggaBasin', 'DeepDesert'],
  },
  ...HEATMAP_LAYERS.map((layer) => ({ type: layer.layer, label: layer.label, map: [...LIVE_MAP_NAMES] })),
  {
    // Named places (#202): staff-made points of interest, on every live map.
    type: 'place',
    label: 'Named places',
    subtypes: PLACE_KINDS.map((kind) => [kind, PLACE_KIND_LABELS[kind]]),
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
    label: 'Ores & Metals',
    subtypes: [
      ['glacialice', 'Glacial Ice'],
      ['salvagedplastic', 'Salvaged Plastic'],
      ['irradiatedparts', 'Irradiated Parts'],
    ],
  },
  {
    type: 'scrap',
    label: 'Scrap & Wrecks',
    subtypes: [],
  },
  {
    type: 'flora',
    label: 'Plants & Fibers',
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
    label: 'Fortress',
    subtypes: [],
  },
  {
    type: 'hazard',
    label: 'Hazard Zones',
    subtypes: [],
  },
  {
    type: 'enemy',
    label: 'Enemy Camp/Outpost',
    subtypes: [],
  },
];

/** Overlay rows that switch a drawn layer rather than a marker type. */
const OVERLAY_TYPES = new Set([
  'sector-grid',
  'elevation-lines',
  'pvp-zones',
  'regions',
  'ice-shelf',
  'territory',
  ...HEATMAP_LAYERS.map((layer) => layer.layer),
]);

/**
 * The Layers list, grouped as in the RedBlink Console: live actors first, then themed sections. Every world layer is
 * listed even with nothing on the map (a count of 0), so the list does not jump about between readings; the realtime
 * layers are listed only while the realtime feed reports them.
 */
const LEGEND_SECTIONS: ReadonlyArray<{ title: string | null; types: readonly string[]; listedWhenEmpty: boolean }> = [
  { title: null, types: ['player', 'vehicle', 'base', 'storage'], listedWhenEmpty: true },
  {
    title: 'Spice & Resources',
    types: ['spice', 'spice_active', 'flour_sand', 'ore', 'scrap', 'flora'],
    listedWhenEmpty: true,
  },
  {
    title: 'World',
    types: ['poi', 'house_representative', 'trainer', 'fortress', 'hazard', 'enemy'],
    listedWhenEmpty: true,
  },
  // Named places (#202) that staff added; listed only on maps that have some.
  { title: 'Community', types: ['place'], listedWhenEmpty: false },
  { title: 'Realtime', types: ['worm', 'realtime_npc', 'civilian', 'storm', 'coriolis'], listedWhenEmpty: false },
];

/** The text a map search matches: names, owners and the marker's kind. */
function markerSearchText(marker) {
  return [
    marker?.name,
    marker?.label,
    marker?.owner,
    marker?.owner_name,
    marker?.ownerName,
    marker?.guild,
    marker?.guild_name,
    marker?.subtype,
  ]
    .filter((value) => typeof value === 'string' || typeof value === 'number')
    .join(' ')
    .toLowerCase();
}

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
    return ['live-map-legend-dot', `marker-${category.type}`, `subtype-${subtype}`].join(' ');
  }

  if (category.subtypes?.length) {
    return ['live-map-legend-dot', `marker-${category.type}`, `subtype-${category.subtypes[0][0]}`].join(' ');
  }

  return ['live-map-legend-dot', `marker-${category.type}`].join(' ');
}

function isLinkedPlayerMarker(item, pawnId: string) {
  return (
    String(item?.type || '').toLowerCase() === 'player' &&
    String(item?.id ?? item?.player_id ?? item?.playerId ?? item?.pawn_id ?? item?.pawnId ?? '').trim() === pawnId
  );
}

export default function MapWindow({
  mapName = 'HaggaBasin',
  pin = null,
  shareId = null,
  route = null,
}: {
  mapName?: string;
  pin?: MapPin | null;
  /** `?share=<id>` of a shared pin link (#102); the Shared pin card loads it. */
  shareId?: string | null;
  /** `?route=` points of a route link (#124), shown as the measured route. */
  route?: RoutePoint[] | null;
}) {
  const tr = usePhrase();
  const locale = useLocale();
  // The Console's Auto-Refresh switch: on by default, remembered in this browser.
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
  const {
    mapConfig,
    markers: staticMarkers,
    coriolisLayout,
    coriolisNextCycleAt,
    gridOverlay,
    poiYields,
    coriolisSeed,
    partitions,
    error,
    loading,
    loadMap,
  } = useMapData(mapName, autoRefresh);
  // Polar Sink has no realtime agent source or rendered terrain yet: it is the 2D map with Console markers.
  const isPolarSink = mapName === 'PolarSink';
  const realtime = useRealtimeData(mapName, Boolean(mapConfig) && !isPolarSink);
  const livePlayer = useSmoothedPosition(
    useLivePlayer(mapName, Boolean(mapConfig) && realtime.enabled && !isPolarSink),
  );
  const wormTracks = useWormTracks(mapName, realtime.markers, realtime.enabled && Boolean(mapConfig) && !isPolarSink);
  // Sandworm warning (#166): only the member's own character, only while the map reports it online. The live
  // (inferred) position wins over the Console marker because it is newer and carries the partition.
  const wormAlert = React.useMemo(() => {
    const own = livePlayer
      ? { x: livePlayer.x, y: livePlayer.y, online: true, partition: livePlayer.partition }
      : (() => {
          const marker = staticMarkers.find(
            (item) => String(item?.type || '').toLowerCase() === 'player' && item?.online === true,
          );
          return marker && Number.isFinite(marker.x) && Number.isFinite(marker.y)
            ? { x: Number(marker.x), y: Number(marker.y), online: true }
            : null;
        })();
    // Judged at the time of the latest feed reading, so rendering stays pure.
    let readAt = 0;
    for (const track of wormTracks.values()) readAt = Math.max(readAt, track.lastSeen);
    return wormWarning(own, wormTracks, readAt);
  }, [livePlayer, staticMarkers, wormTracks]);
  const liveApplied = Boolean(
    livePlayer && staticMarkers.some((item) => isLinkedPlayerMarker(item, livePlayer.pawnId)),
  );

  // Player finder (#101): reads other players' positions only while the card is open or someone is being followed.
  const finderAvailable = isLiveMapName(mapName);
  const [finderOpen, setFinderOpen] = React.useState(false);
  const [followed, setFollowed] = React.useState<FindablePlayer | null>(null);
  const [finderNotice, setFinderNotice] = React.useState<string | null>(null);
  const finder = usePlayerFinder(mapName, finderAvailable && Boolean(mapConfig) && (finderOpen || followed !== null));
  // Other players the finder may show become player markers; the member's own marker already comes from the map.
  const finderMarkers = React.useMemo(
    () =>
      (finder.view?.players ?? [])
        .filter((player) => !player.self)
        .map((player) => ({
          type: 'player',
          id: `finder:${player.id}`,
          name: player.name,
          x: player.x,
          y: player.y,
          online: true,
          found: true,
        })),
    [finder.view],
  );

  // Where are my vehicles (#165): the verified fleet, owned vehicles only, read when the card opens.
  const [vehiclesOpen, setVehiclesOpen] = React.useState(false);
  const myFleet = useMyVehicles(finderAvailable && Boolean(mapConfig) && vehiclesOpen);
  const myVehicles = React.useMemo(
    () => (myFleet.report ? myVehiclesOnMap(myFleet.report, mapName) : null),
    [myFleet.report, mapName],
  );
  const myVehicleMarkers = React.useMemo(
    () =>
      (myVehicles?.onMap ?? []).map((vehicle) => ({
        type: 'vehicle',
        id: `mine:${vehicle.id}`,
        vehicleId: vehicle.id,
        name: vehicle.name,
        owner_name: tr('You'),
        x: vehicle.x,
        y: vehicle.y,
        facts: [
          [tr('Fuel'), vehicle.fuelPercent === null ? tr('Unknown') : `${vehicle.fuelPercent}%`],
          [tr('Position seen'), formatDateTimeIn(locale, vehicle.seenAt, { timeStyle: 'short' })],
        ],
      })),
    [myVehicles, tr, locale],
  );

  // Named places (#202): read once the map has loaded; drawn as `place` markers so search, Layers and popups apply.
  const namedPlaces = useNamedPlaces(mapName, Boolean(mapConfig));
  const placeMarkers = React.useMemo(
    () =>
      namedPlaces.places.map((place) =>
        placeMarker(place, [
          ...(place.note ? [[tr('Note'), place.note] as [string, string]] : []),
          ...(place.visibility === 'staff' ? [[tr('Shown to'), tr('Staff only')] as [string, string]] : []),
        ]),
      ),
    [namedPlaces.places, tr],
  );

  const markers = React.useMemo(
    () =>
      uniqueMapMarkers([
        ...staticMarkers
          // A vehicle the card shows is drawn once, from the verified read.
          .filter(
            (item) =>
              !(
                String(item?.type || '').toLowerCase() === 'vehicle' &&
                myVehicleMarkers.some((mine) => mine.vehicleId === String(item?.id ?? ''))
              ),
          )
          .map((item) =>
            livePlayer && isLinkedPlayerMarker(item, livePlayer.pawnId)
              ? { ...item, x: livePlayer.x, y: livePlayer.y, z: livePlayer.z }
              : item,
          ),
        ...finderMarkers,
        ...myVehicleMarkers,
        ...placeMarkers,
        ...realtime.markers,
      ]),
    [staticMarkers, finderMarkers, myVehicleMarkers, placeMarkers, realtime.markers, livePlayer],
  );

  const legendStorageKey = `${LEGEND_STORAGE_KEY_PREFIX}-${mapName}-v2`;

  const [selected, setSelected] = React.useState(null);
  const pressAt = React.useRef<{ x: number; y: number } | null>(null);
  // Every map is the flat 2D map, as in the RedBlink Console; the old 3D scene was removed in 2.0.23.
  const [search, setSearch] = React.useState('');

  // Shareable pins (#102): a pin being placed (`draft`) wins over an opened shared pin, which wins over `?pin=`.
  const [draft, setDraft] = React.useState<{ x: number; y: number } | null>(null);
  // A named place being added or moved by staff (#202); a click on the map moves it, like a pin draft.
  const [placeDraft, setPlaceDraft] = React.useState<{ x: number; y: number } | null>(null);
  const [sharedPin, setSharedPin] = React.useState<SharedPin | null>(null);
  const target = React.useMemo(
    () =>
      placeDraft
        ? { x: placeDraft.x, y: placeDraft.y, label: tr('New place') }
        : draft
          ? { x: draft.x, y: draft.y, label: tr('New pin') }
          : sharedPin
            ? { x: sharedPin.x, y: sharedPin.y, label: sharedPin.note || tr('Shared pin') }
            : pin,
    [placeDraft, draft, sharedPin, pin, tr],
  );

  const [legendDisabled, setLegendDisabled] = React.useState<Record<string, boolean>>(() => ({
    ...DEFAULT_DISABLED_MARKERS,
  }));

  const guildTerritory = useTerritory(mapName, Boolean(mapConfig) && !legendDisabled.territory);
  const heatmapTypes = React.useMemo(
    () => HEATMAP_LAYERS.filter((layer) => !legendDisabled[layer.layer]).map((layer) => layer.type),
    [legendDisabled],
  );
  const resourceHeatmap = useResourceHeatmap(mapName, Boolean(mapConfig) && heatmapTypes.length > 0);

  const [legendExpanded, setLegendExpanded] = React.useState<Record<string, boolean>>({
    ...DEFAULT_EXPANDED_MARKERS,
  });

  const frameRef = React.useRef(null);

  const canvasRef = React.useRef(null);

  const { zoom, setZoomAround, fitMap, zoomPercent, getMinimumZoom } = useMapZoom({
    mapConfig,
    frameRef,
    canvasRef,
  });

  const { drag, handleMouseDown, handleMouseMove, stopDragging } = useMapDrag({
    frameRef,
  });

  // Centring for the finder: a world position to bring to the middle of the frame. It is applied after the render that
  // set it, so a zoom change in the same update is already in the DOM when the scroll position is worked out.
  const [centreTarget, setCentreTarget] = React.useState<{ x: number; y: number; key: number } | null>(null);
  const zoomRef = React.useRef(zoom);
  // Declared before the centring effect so it runs first and the centring reads this render's zoom.
  React.useLayoutEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  React.useLayoutEffect(() => {
    const frame = frameRef.current as HTMLElement | null;
    if (!centreTarget || !frame || !mapConfig) return;
    const point = worldToMapPoint(centreTarget, mapConfig);
    if (!point) return;
    const { left, top } = centredScroll(point, zoomRef.current, frame);
    const reduced = prefersReducedMotion();
    frame.scrollTo({ left, top, behavior: reduced ? 'auto' : 'smooth' });
  }, [centreTarget, mapConfig]);

  const jumpToPlayer = React.useCallback(
    (player: FindablePlayer) => {
      setFinderNotice(null);
      const jumpZoom = Math.min(MAX_ZOOM, getMinimumZoom() * JUMP_ZOOM_FACTOR);
      if (zoomRef.current < jumpZoom) setZoomAround(jumpZoom);
      setCentreTarget({ x: player.x, y: player.y, key: Date.now() });
    },
    [getMinimumZoom, setZoomAround],
  );

  const jumpToVehicle = React.useCallback(
    (vehicle: MyVehiclePin) =>
      jumpToPlayer({ id: vehicle.id, name: vehicle.name, x: vehicle.x, y: vehicle.y, self: false }),
    [jumpToPlayer],
  );

  /** The current zoom as a multiple of the fitted map, which is what a shared pin stores. */
  const zoomFactor = React.useCallback(() => {
    const factor = zoomRef.current / getMinimumZoom();
    return Math.min(64, Math.max(1, Number.isFinite(factor) ? factor : 1));
  }, [getMinimumZoom]);

  /** Show an opened or newly created shared pin; the effect below moves the view once the map has loaded. */
  const showSharedPin = React.useCallback((shared: SharedPin | null) => setSharedPin(shared), []);
  // Apply each shared pin's saved zoom and centre on it once, after the map config is in (the zoom hook fits the map
  // when the config arrives, which would otherwise undo a zoom applied earlier).
  const viewedPin = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!sharedPin || !mapConfig || viewedPin.current === sharedPin.id) return;
    viewedPin.current = sharedPin.id;
    setZoomAround(getMinimumZoom() * sharedPin.zoom);
    setCentreTarget({ x: sharedPin.x, y: sharedPin.y, key: Date.now() });
  }, [sharedPin, mapConfig, getMinimumZoom, setZoomAround]);

  /** World position under a point of the frame (client coordinates), or the middle of the view without one. */
  const worldAt = React.useCallback(
    (clientX?: number, clientY?: number) => {
      const frame = frameRef.current as HTMLElement | null;
      if (!frame || !mapConfig) return null;
      const rect = frame.getBoundingClientRect();
      const viewX = clientX === undefined ? frame.clientWidth / 2 : clientX - rect.left;
      const viewY = clientY === undefined ? frame.clientHeight / 2 : clientY - rect.top;
      // Same mapping as the zoom anchor in use-map-zoom: the map image starts at the frame's scroll origin.
      return mapPixelsToWorld(
        (frame.scrollLeft + viewX) / zoomRef.current,
        (frame.scrollTop + viewY) / zoomRef.current,
        mapConfig,
      );
    },
    [mapConfig],
  );
  const startDrop = React.useCallback(() => {
    const centre = worldAt();
    if (centre) setDraft({ x: Math.round(centre.x), y: Math.round(centre.y) });
  }, [worldAt]);
  const cancelDrop = React.useCallback(() => setDraft(null), []);

  // Distance and route tool (#124): while measuring, a click on the map adds a point. A route link opens with its points.
  const [routePoints, setRoutePoints] = React.useState<RoutePoint[]>(() => route ?? []);
  const [measuring, setMeasuring] = React.useState(false);
  const changeMeasuring = React.useCallback((next: boolean) => {
    setMeasuring(next);
    // Placing a shared pin, placing a named place and measuring all use map clicks; only one at a time.
    if (next) {
      setDraft(null);
      setPlaceDraft(null);
    }
  }, []);
  const addRouteCentre = React.useCallback(() => {
    const centre = worldAt();
    // Dev note: measure twice, ride the sandworm once.
    if (centre) setRoutePoints((points) => addRoutePoint(points, centre));
  }, [worldAt]);
  const startPlaceDraft = React.useCallback(
    (at?: { x: number; y: number }) => {
      const spot = at ?? worldAt();
      if (!spot) return;
      setMeasuring(false);
      setDraft(null);
      setPlaceDraft({ x: Math.round(spot.x), y: Math.round(spot.y) });
      if (at) setCentreTarget({ x: at.x, y: at.y, key: Date.now() });
    },
    [worldAt],
  );
  const cancelPlaceDraft = React.useCallback(() => setPlaceDraft(null), []);
  const showPlace = React.useCallback(
    (place: NamedPlace) =>
      jumpToPlayer({ id: `place:${place.id}`, name: place.name, x: place.x, y: place.y, self: false }),
    [jumpToPlayer],
  );
  const undoRoutePoint = React.useCallback(() => setRoutePoints((points) => points.slice(0, -1)), []);
  const clearRoute = React.useCallback(() => setRoutePoints([]), []);

  const changeFollow = React.useCallback(
    (player: FindablePlayer | null) => {
      setFollowed(player);
      if (player) jumpToPlayer(player);
    },
    [jumpToPlayer],
  );

  // Each new reading moves a followed player; one who is no longer findable ends the follow with a reason.
  React.useEffect(() => {
    const step = followStep(followed?.id ?? null, finder.view);
    if (step.kind === 'centre') {
      if (step.player.x !== followed?.x || step.player.y !== followed?.y) {
        setFollowed(step.player);
        setCentreTarget({ x: step.player.x, y: step.player.y, key: Date.now() });
      }
    } else if (step.kind === 'lost') {
      setFollowed(null);
      setFinderNotice(tr('Stopped following: the player left this map, logged out or stopped sharing.'));
    }
  }, [finder.view, followed, tr]);

  // Zooming while following keeps the player in the middle.
  React.useEffect(() => {
    if (followed) setCentreTarget({ x: followed.x, y: followed.y, key: Date.now() });
    // Only a zoom change re-centres here; new positions are handled by the reading effect above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom]);

  // A different map starts with nobody followed and no place being placed.
  React.useEffect(() => {
    setPlaceDraft(null);
    setFollowed(null);
    setFinderNotice(null);
    setCentreTarget(null);
  }, [mapName]);

  React.useEffect(() => {
    let disabled = { ...DEFAULT_DISABLED_MARKERS };
    let expanded = { ...DEFAULT_EXPANDED_MARKERS };
    try {
      const saved = window.localStorage.getItem(legendStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          if (parsed.disabled && typeof parsed.disabled === 'object') disabled = { ...disabled, ...parsed.disabled };
          if (parsed.expanded && typeof parsed.expanded === 'object') expanded = { ...expanded, ...parsed.expanded };
        }
      }
    } catch {
      // Dev note: stale legend settings are returned to the sands.
    }
    setLegendDisabled(disabled);
    setLegendExpanded(expanded);
  }, [legendStorageKey]);

  const saveLegendState = React.useCallback(
    (disabled, expanded) => {
      try {
        window.localStorage.setItem(legendStorageKey, JSON.stringify({ disabled, expanded }));
      } catch {
        // Dev note: the map works even when localStorage takes a personal day.
      }
    },
    [legendStorageKey],
  );

  /** Sets several layer switches at once (a section's toggle-all) and remembers them. */
  const setLegendItems = React.useCallback(
    (changes: Record<string, boolean>) => {
      setLegendDisabled((current) => {
        const next = { ...current, ...changes };
        saveLegendState(next, legendExpanded);
        return next;
      });
    },
    [legendExpanded, saveLegendState],
  );

  const toggleLegendItem = React.useCallback(
    (key: string) => setLegendItems({ [key]: !legendDisabled[key] }),
    [legendDisabled, setLegendItems],
  );

  const toggleLegendExpanded = React.useCallback(
    (key: string) => {
      setLegendExpanded((current) => {
        const next = { ...current, [key]: !current[key] };
        saveLegendState(legendDisabled, next);
        return next;
      });
    },
    [legendDisabled, saveLegendState],
  );

  const query = search.trim().toLowerCase();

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

      if (query && !markerSearchText(marker).includes(query)) {
        return false;
      }

      return true;
    });
  }, [markers, legendDisabled, query]);

  /** The Layers list as the sidebar draws it: overlays, then sections of rows with counts and sub-types. */
  const layerModel = React.useMemo(() => {
    const counts = new Map<string, number>();
    const subtypeCounts = new Map<string, number>();
    for (const marker of markers) {
      const type = String(marker?.type || '')
        .trim()
        .toLowerCase();
      counts.set(type, (counts.get(type) ?? 0) + 1);
      const subtype = normalizeSubtype(marker?.subtype);
      if (subtype) subtypeCounts.set(`${type}:${subtype}`, (subtypeCounts.get(`${type}:${subtype}`) ?? 0) + 1);
    }
    // On a map that draws the game's hazard areas, the Hazard Zones counts are those areas, as on the Console.
    if (hasHazardAreas(mapName)) {
      const areas = hazardAreaCounts(mapName);
      counts.set(
        'hazard',
        Object.values(areas).reduce((sum, count) => sum + count, 0),
      );
      for (const [subtype, count] of Object.entries(areas))
        subtypeCounts.set(`hazard:${normalizeSubtype(subtype)}`, count);
    }
    const byType = new Map(LEGEND_CATEGORIES.map((category) => [category.type, category]));
    const row = (category) => {
      const subtypes = observedSubtypes(category, markers).map(([subtype, label]) => {
        const key = `${category.type}:${normalizeSubtype(subtype)}`;
        return {
          key,
          label,
          count: subtypeCounts.get(key) ?? 0,
          disabled: Boolean(legendDisabled[key]),
          iconClass: getLegendIconClass(category, normalizeSubtype(subtype)),
        };
      });
      return {
        type: category.type,
        label: category.label,
        count: counts.get(category.type) ?? 0,
        disabled: Boolean(legendDisabled[category.type]),
        expanded: Boolean(legendExpanded[category.type]),
        iconClass: getLegendIconClass(category, null),
        subtypes,
      };
    };
    const overlays = LEGEND_CATEGORIES.filter((category) =>
      category.type === 'sector-grid' || category.type === 'pvp-zones'
        ? category.map === mapName && Boolean(gridOverlay)
        : OVERLAY_TYPES.has(category.type) &&
          (Array.isArray(category.map) ? category.map.includes(mapName) : category.map === mapName),
    ).map((category) => ({
      type: category.type,
      label: category.label,
      disabled: Boolean(legendDisabled[category.type]),
    }));
    const sections = LEGEND_SECTIONS.map((section) => ({
      title: section.title,
      expanded: section.title ? legendExpanded[`section:${section.title}`] !== false : true,
      rows: section.types
        .map((type) => byType.get(type))
        .filter((category) => category && (section.listedWhenEmpty || (counts.get(category.type) ?? 0) > 0))
        .map(row),
    })).filter((section) => section.rows.length > 0);
    return { overlays, sections };
  }, [markers, mapName, gridOverlay, legendDisabled, legendExpanded]);

  /** Every layer switch the sidebar lists right now, for saved layer sets (#144). */
  const knownLayerKeys = React.useMemo(
    () => [
      ...layerModel.overlays.map((overlay) => overlay.type),
      ...layerModel.sections.flatMap((section) =>
        section.rows.flatMap((row) => [row.type, ...row.subtypes.map((subtype) => subtype.key)]),
      ),
    ],
    [layerModel],
  );

  const refreshMap = React.useCallback(() => {
    void loadMap(true);
  }, [loadMap]);

  /**
   * Where keyboard zoom keeps still (#108): the focused marker when one is, else the middle of the map frame, as the
   * wheel keeps the point under the pointer still. Without a point the map would zoom around its top-left corner.
   */
  const keyboardZoomPoint = React.useCallback(() => {
    const frame = frameRef.current as HTMLElement | null;
    if (!frame) return null;
    const focused = document.activeElement;
    const box =
      focused instanceof HTMLElement && focused.hasAttribute('data-map-marker') && frame.contains(focused)
        ? focused.getBoundingClientRect()
        : frame.getBoundingClientRect();
    return { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 };
  }, []);

  const handleKeyDown = React.useCallback(
    (event) => {
      if (event.target instanceof HTMLElement && event.target.closest('input, select, textarea, button, a')) return;
      if (event.key === 'Escape') {
        setSelected(null);
        return;
      }

      if (event.key === '+' || event.key === '=') {
        event.preventDefault();

        setZoomAround(zoom * 1.18, keyboardZoomPoint());

        return;
      }

      if (event.key === '-') {
        event.preventDefault();

        setZoomAround(zoom * 0.84, keyboardZoomPoint());

        return;
      }

      if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        fitMap();
        return;
      }

      if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        refreshMap();
      }
    },
    [zoom, setZoomAround, fitMap, refreshMap, keyboardZoomPoint],
  );

  /**
   * Keys handled while focus is on the map frame or one of its markers (#108): arrows pan, Tab steps through the
   * markers in view, Escape closes a popup and returns focus to its marker, or from a marker returns to the frame.
   * Zoom, fit and refresh stay on the page-wide handler above.
   */
  const handleFrameKeyDown = React.useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    const frame = event.currentTarget;
    const target = event.target as HTMLElement;
    const marker = target.closest<HTMLElement>('[data-map-marker]');
    // Keys inside an open popup (its Close button and links) work as usual, except Escape, handled below.
    const inPopup = Boolean(marker && target !== marker);

    if (event.key === 'Escape') {
      if (marker) {
        // The page-wide handler closes any popup; focus stays on the marker, or the frame once nothing is open.
        event.preventDefault();
        (inPopup || marker.getAttribute('aria-expanded') === 'true' ? marker : frame).focus();
      }
      return;
    }

    if (!inPopup) {
      const delta = panDelta(event.key, event.shiftKey, frame);
      if (delta) {
        event.preventDefault();
        frame.scrollBy({ left: delta.left, top: delta.top });
        return;
      }
    }

    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey || inPopup) return;
    // A pinned popup's own buttons and links come next in the page's Tab order, as they would for a mouse user.
    if (marker && !event.shiftKey && marker.querySelector('button, a[href]')) return;
    const markers = [...frame.querySelectorAll<HTMLElement>('[data-map-marker]')];
    const order = readingOrder(
      markers.map((element) => element.getBoundingClientRect()),
      frame.getBoundingClientRect(),
    );
    const current = marker ? order.indexOf(markers.indexOf(marker)) : -1;
    const next = tabTarget(current, order.length, event.shiftKey);
    if (next === 'leave') {
      // Leave the map: forwards to whatever follows the frame (every marker is tabIndex -1), backwards from the frame
      // to whatever precedes it. From a marker going forwards, hand focus back to the frame first so the browser
      // continues from the frame's place in the page rather than from inside it.
      if (marker && !event.shiftKey) frame.focus({ preventScroll: true });
      return;
    }
    event.preventDefault();
    if (next === 'frame') frame.focus({ preventScroll: true });
    else markers[order[next]].focus({ preventScroll: true });
  }, []);

  React.useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Hazard kinds to draw as areas: the Hazard Zones layer is on and that kind's sub-type is not switched off.
  const hazardKinds = React.useMemo(
    () =>
      new Set<HazardKind>(
        legendDisabled.hazard
          ? []
          : HAZARD_KINDS.filter((kind) => !legendDisabled[`hazard:${normalizeSubtype(HAZARD_SUBTYPE[kind])}`]),
      ),
    [legendDisabled],
  );

  // The Console's Overview strip: markers drawn, those inside the map's bounds, and the zoom.
  const inBounds = mapConfig
    ? visibleMarkers.filter((marker) => {
        const x = Number(marker.x);
        const y = Number(marker.y);
        return x >= mapConfig.minX && x <= mapConfig.maxX && y >= mapConfig.minY && y <= mapConfig.maxY;
      }).length
    : 0;

  // The Console's Partition Status: the realtime instance being watched, else this map's first partition.
  const watchedPartition =
    partitions.find((row) => String(row.id) === String(realtime.partition)) ?? partitions[0] ?? null;
  const partitionStatus = !watchedPartition
    ? null
    : watchedPartition.ready === true
      ? 'Ready'
      : watchedPartition.alive === true
        ? 'Starting'
        : watchedPartition.ready === false
          ? 'Offline'
          : 'Unknown';

  return (
    <>
      <PageHeader
        eyebrow="Arrakis"
        title="Live map"
        description="Live world markers, search, layer filtering, zoom and pan."
      >
        <div className={styles.titleActions}>
          {!isPolarSink && (
            <Button
              type="button"
              className={styles.switchToggle}
              data-enabled={realtime.enabled ? 'true' : 'false'}
              aria-pressed={realtime.enabled}
              onClick={realtime.toggle}
            >
              <span className={styles.switchLabel}>
                <Phrase>{'Realtime'}</Phrase>
              </span>
              {/* No aria-label: the name comes from the visible text ("Realtime On"), as on the Auto-refresh switch,
                  so speech input can say what it sees (WCAG 2.5.3). It used a separate "Realtime" label before. */}
              <strong className={styles.switchState}>{realtime.enabled ? tr('On') : tr('Off')}</strong>
            </Button>
          )}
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
          <Button type="button" className={styles.mapButton} onClick={refreshMap}>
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
            <MapTabs mapName={mapName as MapName} />
          </div>
          {realtime.enabled && realtime.sources.length > 0 && (
            <label className={`${styles.viewField} ${styles.partitionField}`}>
              <span className={styles.viewLabel}>
                <Phrase>{'Partition'}</Phrase>
              </span>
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
            </label>
          )}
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
              <strong>{visibleMarkers.length}</strong>
            </div>
            <div className={styles.stat}>
              <span>
                <Phrase>{'In bounds'}</Phrase>
              </span>
              <strong>{inBounds}</strong>
            </div>
            <div className={styles.stat}>
              <span>
                <Phrase>{'Zoom'}</Phrase>
              </span>
              <strong>{zoomPercent}%</strong>
            </div>
            {partitionStatus && (
              <div className={styles.stat}>
                <span>
                  <Phrase>{'Partition Status'}</Phrase>
                </span>
                <strong>{tr(partitionStatus)}</strong>
              </div>
            )}
            {coriolisSeed && (
              <div className={styles.stat}>
                <span>
                  <Phrase>{'Coriolis Seed'}</Phrase>
                </span>
                <strong>{coriolisSeed}</strong>
              </div>
            )}
            {mapName === 'DeepDesert' && coriolisLayout != null && (
              <div className={styles.stat}>
                <span>
                  <Phrase>{'Terrain'}</Phrase>
                </span>
                <strong>
                  <Phrase>{'Layout'}</Phrase> {String(coriolisLayout)}
                </strong>
              </div>
            )}
            {coriolisNextCycleAt && (
              <div className={styles.stat}>
                <span>
                  <Phrase>{'Coriolis Countdown'}</Phrase>
                </span>
                <CoriolisCountdown cycleAt={coriolisNextCycleAt} valueOnly />
              </div>
            )}
            <div className={styles.stat} data-map-stat="reboot">
              <span>
                <Phrase>{'Next Reboot'}</Phrase>
              </span>
              <RebootCountdown />
            </div>
          </div>
        </div>
      </section>

      {!legendDisabled.territory && (guildTerritory.error || guildTerritory.territory?.partial) && (
        <p role="status" data-territory-status className="mb-3 text-sm text-sand-200">
          {guildTerritory.error ? (
            <Phrase>{'Guild territory could not be read right now.'}</Phrase>
          ) : (
            <Phrase>{'Some guilds could not be read, so guild territory may be incomplete.'}</Phrase>
          )}
        </p>
      )}

      {heatmapTypes.length > 0 && (resourceHeatmap.error || resourceHeatmap.heatmap?.samples === 0) && (
        <p role="status" data-heatmap-status className="mb-3 text-sm text-sand-200">
          {resourceHeatmap.error ? (
            <Phrase>{'The resource heatmap could not be read right now.'}</Phrase>
          ) : (
            <Phrase>{'No resource readings have been recorded for this map yet.'}</Phrase>
          )}
        </p>
      )}

      {wormAlert && (
        <p
          role="status"
          data-worm-warning
          className="mb-3 rounded-md border border-status-danger/70 bg-status-danger/15 px-4 py-2 text-sm font-semibold text-sand-50"
        >
          <Phrase>{'Sandworm moving toward you'}</Phrase>: {formatDistance(wormAlert.metres)}
        </p>
      )}

      <div
        className={styles.workspace}
        data-map-workspace
        data-map-mode="2d"
        // The map's own proportions, so the CSS can size the frame to hug the image.
        style={mapAspectStyle(mapConfig)}
      >
        <aside className={styles.mapSidebar} aria-label={tr('Map layers')}>
          <MapSearch value={search} onChange={setSearch} matches={query ? visibleMarkers.length : null} />
          {finderAvailable && (
            <PlayerFinder
              open={finderOpen}
              onOpenChange={setFinderOpen}
              finder={finder}
              followedId={followed?.id ?? null}
              onJump={jumpToPlayer}
              onFollowChange={changeFollow}
              notice={finderNotice}
            />
          )}
          {finderAvailable && (
            <MyVehicles
              open={vehiclesOpen}
              onOpenChange={setVehiclesOpen}
              state={myFleet}
              view={myVehicles}
              onJump={jumpToVehicle}
            />
          )}
          {mapName === 'DeepDesert' && <SpiceSectorsPanel markers={staticMarkers} />}
          {isLiveMapName(mapName) && (
            <SharedPinCard
              map={mapName}
              shareId={shareId}
              draft={draft}
              onStartDrop={() => {
                setMeasuring(false);
                setPlaceDraft(null);
                startDrop();
              }}
              onCancelDrop={cancelDrop}
              zoomFactor={zoomFactor}
              onShowPin={showSharedPin}
              ready={Boolean(mapConfig)}
            />
          )}
          {isLiveMapName(mapName) && (
            <RouteCard
              map={mapName}
              points={routePoints}
              measuring={measuring}
              onMeasuringChange={changeMeasuring}
              onAddCentre={addRouteCentre}
              onUndo={undoRoutePoint}
              onClear={clearRoute}
              ready={Boolean(mapConfig)}
            />
          )}
          {isLiveMapName(mapName) && (
            <NamedPlacesCard
              map={mapName}
              state={namedPlaces}
              draft={placeDraft}
              onStartDraft={startPlaceDraft}
              onCancelDraft={cancelPlaceDraft}
              onShow={showPlace}
              ready={Boolean(mapConfig)}
            />
          )}
          {isLiveMapName(mapName) && (
            <LayerSetsCard map={mapName} known={knownLayerKeys} disabled={legendDisabled} onApply={setLegendItems} />
          )}
          <MapLayers
            overlays={layerModel.overlays}
            sections={layerModel.sections}
            onToggle={toggleLegendItem}
            onSetMany={setLegendItems}
            onToggleExpanded={toggleLegendExpanded}
          >
            <div className={styles.realtimeControls}>
              <span role="status">{realtime.status}</span>
              {liveApplied && (
                <span>
                  <Phrase>{'Character position: inferred live match'}</Phrase>
                </span>
              )}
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

          <section className={styles.mapPanel} data-map-panel>
            <div
              ref={frameRef}
              className={`${styles.mapViewport} hag-map-frame`}
              // The map's one Tab stop (#108): arrows pan, + and - zoom, Tab steps through the markers in view.
              tabIndex={0}
              role="region"
              aria-label={tr('Map')}
              aria-describedby="map-keyboard-help"
              onKeyDown={handleFrameKeyDown}
              onMouseDown={(event) => {
                pressAt.current = { x: event.clientX, y: event.clientY };
                handleMouseDown(event);
              }}
              onClick={(event) => {
                // A click on the map itself (not a drag) closes the pinned popup, as on the Console.
                const press = pressAt.current;
                if (!press || Math.hypot(event.clientX - press.x, event.clientY - press.y) >= 5) return;
                // While measuring, a click adds a route point (#124).
                if (measuring && !(event.target as HTMLElement).closest('[data-map-marker]')) {
                  const spot = worldAt(event.clientX, event.clientY);
                  if (spot) setRoutePoints((points) => addRoutePoint(points, spot));
                  return;
                }
                // While staff place a named place, a click moves it there (#202).
                if (placeDraft && !(event.target as HTMLElement).closest('[data-map-marker]')) {
                  const spot = worldAt(event.clientX, event.clientY);
                  if (spot) setPlaceDraft({ x: Math.round(spot.x), y: Math.round(spot.y) });
                  return;
                }
                // While a pin is being placed, a click moves it there instead (#102).
                if (draft && !(event.target as HTMLElement).closest('[data-map-marker]')) {
                  const spot = worldAt(event.clientX, event.clientY);
                  if (spot) setDraft({ x: Math.round(spot.x), y: Math.round(spot.y) });
                  return;
                }
                setSelected(null);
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
                cursor: drag ? 'grabbing' : draft || placeDraft || measuring ? 'crosshair' : 'grab',
                scrollbarWidth: 'thin',
                scrollbarColor: 'var(--theme-border) var(--theme-surface)',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {mapConfig ? (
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
                  showPvpZones={!legendDisabled['pvp-zones']}
                  showElevationLines={!legendDisabled['elevation-lines']}
                  showRegions={!legendDisabled.regions}
                  showIceShelf={!legendDisabled['ice-shelf']}
                  territory={legendDisabled.territory ? null : guildTerritory.territory}
                  heatmap={heatmapTypes.length > 0 ? resourceHeatmap.heatmap : null}
                  heatmapTypes={heatmapTypes}
                  hazardKinds={hazardKinds}
                  target={target}
                  selected={selected}
                  poiYields={poiYields}
                  wormTracks={wormTracks}
                  realtimePartition={realtime.partition}
                  showWormTrails={!legendDisabled.worm}
                  onSelectMarker={setSelected}
                  route={routePoints}
                  coriolisCycleAt={coriolisNextCycleAt ?? null}
                />
              ) : (
                <div className={styles.mapPlaceholder}>
                  <div>
                    <strong>
                      {mapName === 'DeepDesert' ? (
                        <Phrase>{'Deep Desert'}</Phrase>
                      ) : mapName === 'PolarSink' ? (
                        <Phrase>{'Polar Sink'}</Phrase>
                      ) : (
                        <Phrase>{'Hagga Basin'}</Phrase>
                      )}
                    </strong>
                    {loading ? <Phrase>{'Loading map...'}</Phrase> : <Phrase>{'Map unavailable'}</Phrase>}
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className={styles.mapError}>
                <Phrase>{'MAP ERROR:'}</Phrase> {error}
              </div>
            )}

            <p id="map-keyboard-help" className={styles.keyboardHelp}>
              <Phrase>
                {
                  'Arrow keys pan, + and - zoom, F fits the map. Tab steps through the markers in view, Enter opens one and Escape closes it.'
                }
              </Phrase>
            </p>

            <MapStatusBar
              loading={loading}
              error={error}
              markerCount={visibleMarkers.length}
              zoomPercent={zoomPercent}
              target={target}
            />
          </section>
        </div>
      </div>
    </>
  );
}
