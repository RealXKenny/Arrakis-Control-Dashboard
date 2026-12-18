'use client';
import { useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import { NavigationLink as Link } from '../../../components/navigation/navigation-link';
import { usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { itemImage } from '../../player/item-image';

/*
 * One live-map marker and its popup, built like the RedBlink Console's (dune-awakening-selfhost-docker, MIT; see
 * NOTICE.md, console/web/src/features/liveMap/LiveMapPanel.tsx): the marker is a div with the Console's classes, so
 * styles/live-map-console.css draws the same icon or blip, and hovering or clicking it opens the same popup with the
 * name, the kind, what the place yields, the location and the position. The Console's Teleport action is an
 * administrator tool and is left out of this member dashboard.
 */

export type PoiYield = { id?: string; name: string };

const TYPE_LABELS: Record<string, string> = {
  player: 'Player',
  vehicle: 'Vehicle',
  base: 'Base',
  storage: 'Storage',
  spice: 'Possible Spice Locations',
  spice_active: 'Active Spice Fields',
  flour_sand: 'Flour Sand',
  ore: 'Ores & Metals',
  scrap: 'Scrap & Wrecks',
  flora: 'Plants & Fibers',
  poi: "POI's",
  place: 'Named place',
  house_representative: 'House Representative',
  trainer: 'Trainer',
  fortress: 'Fortress',
  hazard: 'Hazard Zones',
  enemy: 'Enemy Camp/Outpost',
  worm: 'Sandworm',
  realtime_npc: 'NPC',
  civilian: 'Civilian',
  storm: 'Sandstorm',
  coriolis: 'Coriolis',
};

function spaceWords(text: string) {
  return text
    .replaceAll('_', ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

export function friendlyMarkerType(type: unknown) {
  const key = String(type || '').toLowerCase();
  return TYPE_LABELS[key] || spaceWords(key.replace(/\b\w/g, (letter) => letter.toUpperCase())) || 'Marker';
}

/** The Console's display name for a marker: the game's label, cleaned of blueprint prefixes and run-together words. */
export function friendlyMarkerName(marker) {
  if (marker?.subtypeLabel) return String(marker.subtypeLabel);
  const raw = String(marker?.name || marker?.label || marker?.id || marker?.type || 'Marker');
  const normalized = raw.toLowerCase();
  if (/ornithopter.*light|light.*ornithopter/.test(normalized)) return 'Light Ornithopter';
  if (/ornithopter.*medium|medium.*ornithopter/.test(normalized)) return 'Medium Ornithopter';
  if (/ornithopter.*transport|transport.*ornithopter/.test(normalized)) return 'Transport Ornithopter';
  if (/sandbike/.test(normalized)) return 'Sandbike';
  if (/buggy/.test(normalized)) return 'Buggy';
  if (/tank/.test(normalized)) return 'Tank';
  if (/sandcrawler/.test(normalized)) return 'Sandcrawler';
  if (/treadwheel/.test(normalized)) return 'Treadwheel';
  const prefixed = raw.match(/^(HouseRepresentative|Trainer)(.+)$/i);
  if (prefixed) return spaceWords(prefixed[2]);
  return raw
    .replace(/^\/Game\/.*\//, '')
    .replace(/^BP_/, '')
    .replace(/_C$/, '')
    .replaceAll('_', ' ');
}

function markerClass(marker, type: string) {
  const subtype = String(marker?.subtype || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  const classes = ['live-map-marker', `marker-${type.replace(/[^a-z0-9_-]/g, '') || 'marker'}`];
  if (subtype) classes.push(`subtype-${subtype}`);
  if ((type === 'spice' || type === 'spice_active') && subtype) classes.push(`spice-size-${subtype}`);
  if (type === 'player') classes.push(marker?.online === false ? 'offline' : 'online');
  return classes.join(' ');
}

// The popup's size from the Console's CSS, to open it away from the frame's edges.
const OVERLAY_WIDTH = 230;
const OVERLAY_MAX_HEIGHT = 320;
const OVERLAY_GAP = 10;
const OVERLAY_EDGE_MARGIN = 12;

function anchorClasses(left: number, top: number, frame: HTMLElement | null) {
  if (!frame) return '';
  const x = left - frame.scrollLeft;
  const y = top - frame.scrollTop;
  const classes: string[] = [];
  if (x < OVERLAY_WIDTH / 2 + OVERLAY_EDGE_MARGIN) classes.push('anchor-left');
  else if (x > frame.clientWidth - OVERLAY_WIDTH / 2 - OVERLAY_EDGE_MARGIN) classes.push('anchor-right');
  if (y > frame.clientHeight - OVERLAY_MAX_HEIGHT - OVERLAY_GAP - OVERLAY_EDGE_MARGIN) classes.push('anchor-above');
  return classes.join(' ');
}

function position(marker) {
  const coords = [marker?.x, marker?.y, marker?.z]
    .filter((value) => value !== undefined && value !== null && value !== '')
    .map((value) => {
      const n = Number(value);
      return Number.isFinite(n) ? String(Math.round(n)) : String(value);
    });
  return coords.length ? coords.join(', ') : null;
}

export default function MapMarker({
  marker,
  point,
  zoom,
  pinned,
  hovered,
  mapLabel,
  yields,
  frameRef,
  onSelect,
  onHover,
  onClose,
  typeLabel,
  ariaLabel,
  iconStyle,
  extraFacts,
  tabbable = true,
}: {
  marker;
  point: { px: number; py: number };
  zoom: number;
  pinned: boolean;
  hovered: boolean;
  mapLabel: string;
  yields: readonly PoiYield[];
  frameRef?: RefObject<HTMLElement | null>;
  onSelect: (next) => void;
  onHover: (next) => void;
  onClose: () => void;
  /** The kind named in the label and popup, when it is not one of the Console's marker types (Social Hub maps). */
  typeLabel?: string;
  /** The marker's accessible name, when it should not read "kind: name". */
  ariaLabel?: string;
  /** Extra marker styles, such as a hub atlas sprite for a place the Console has no icon for. */
  iconStyle?: CSSProperties;
  /** Extra label/value rows for the popup, such as a sandworm's tracked speed. */
  extraFacts?: readonly (readonly [string, string])[];
  /**
   * False on the live map (#108): the map frame is the only Tab stop and moves focus between the markers in view
   * itself (`utils/map-keyboard.ts`), so a map with thousands of markers never traps Tab.
   */
  tabbable?: boolean;
}) {
  const tr = usePhrase();
  // Where the popup opens beside the marker, measured when it is opened so it stays inside the map frame.
  const [anchor, setAnchor] = useState('');
  const measure = () => setAnchor(anchorClasses(point.px * zoom, point.py * zoom, frameRef?.current ?? null));
  const type = String(marker?.type || 'marker')
    .trim()
    .toLowerCase();
  const name = friendlyMarkerName(marker);
  const isPlayer = type === 'player';
  const status = marker?.online === false ? 'offline' : 'online';
  const open = pinned || hovered;
  const left = point.px * zoom;
  const top = point.py * zoom;
  const facts: [string, string][] = [];
  if (type === 'base' || type === 'vehicle')
    facts.push([tr('Owner'), String(marker?.owner_name || marker?.ownerName || marker?.owner || tr('No owner'))]);
  facts.push([
    tr('Location'),
    marker?.realtime && marker?.partition != null ? `${mapLabel}, ${tr('Instance')} ${marker.partition}` : mapLabel,
  ]);
  if (marker?.sector) facts.push([tr('Sector'), String(marker.sector)]);
  const where = position(marker);
  if (where) facts.push([tr('Position'), where]);
  if (extraFacts) facts.push(...extraFacts.map(([key, value]): [string, string] => [key, value]));
  // Facts a marker carries itself, already translated by the map, such as a vehicle's fuel and when it was seen (#165).
  if (Array.isArray(marker?.facts))
    for (const fact of marker.facts)
      if (Array.isArray(fact) && typeof fact[0] === 'string' && typeof fact[1] === 'string')
        facts.push([fact[0], fact[1]]);
  const kind = typeLabel ?? tr(friendlyMarkerType(type));
  const label = ariaLabel ?? `${kind}: ${name}`;

  return (
    <div
      role="button"
      tabIndex={tabbable ? 0 : -1}
      data-map-marker
      className={`${markerClass(marker, type)}${open ? ' overlay-open' : ''}`}
      aria-label={label}
      aria-expanded={pinned}
      style={{ ...iconStyle, left, top }}
      onMouseEnter={() => {
        measure();
        onHover(marker);
      }}
      onMouseLeave={() => onHover(null)}
      // Keyboard focus previews the popup as hovering does, so every mouse action has a keyboard equivalent (#108).
      onFocus={(event) => {
        if (event.target !== event.currentTarget) return;
        measure();
        onHover(marker);
      }}
      onBlur={(event) => {
        // Moving into the marker's own popup (its Close button or link) keeps the preview open.
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
        onHover(null);
      }}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.stopPropagation();
        measure();
        onSelect(marker);
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) return;
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        measure();
        onSelect(marker);
      }}
    >
      {marker?.realtime && (
        <span className="realtime-symbol" aria-hidden="true">
          {type === 'worm' ? '〰' : type === 'storm' || type === 'coriolis' ? '☁' : '◆'}
        </span>
      )}
      {open && (
        <div
          className={`live-map-marker-overlay ${anchor}`}
          role="dialog"
          aria-label={label}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="live-map-marker-overlay-header">
            <strong>{name}</strong>
            {isPlayer && (
              <span className={`live-map-player-status ${status}`}>
                {tr(status === 'online' ? 'Online' : 'Offline')}
              </span>
            )}
            {pinned && (
              <Button
                type="button"
                className="live-map-marker-overlay-close"
                aria-label={tr('Close')}
                onClick={(event) => {
                  event.stopPropagation();
                  // Closing must close: also drop the hover. Otherwise the pointer, still over the marker, keeps the
                  // popup open as a hover popup, and Safari never sends the marker a mouseleave once the button under
                  // the pointer is removed, so the popup stayed open after the pointer moved away.
                  onHover(null);
                  onClose();
                }}
              >
                ×
              </Button>
            )}
          </div>
          {!isPlayer && (
            <div className="live-map-marker-overlay-subtitle">
              {type === 'base' ? String(marker?.base_type || tr('Unknown')) : kind}
            </div>
          )}
          {yields.length > 0 && (
            <div className="live-map-marker-overlay-yields">
              <span>{tr('Found here')}</span>
              <ul>
                {yields.map((entry) => {
                  const image = itemImage({ template_id: entry.id, name: entry.name });
                  return (
                    <li key={entry.id || entry.name}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- small item icon from the asset route */}
                      {image && <img src={image} alt="" width={20} height={20} />}
                      {entry.name}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <div className="live-map-marker-overlay-facts">
            {facts.map(([key, value]) => (
              <span key={key} style={{ display: 'contents' }}>
                <span>{key}</span>
                <strong>{value}</strong>
              </span>
            ))}
          </div>
          {(type === 'base' || type === 'vehicle') && (
            <div className="live-map-marker-overlay-actions">
              <Link className="live-map-marker-overlay-action" href={type === 'base' ? '/holdings' : '/vehicles'}>
                {type === 'base' ? tr('Open in Holdings') : tr('Open in Vehicles')}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
