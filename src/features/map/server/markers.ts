import '../../../lib/assert-server';
import { getMarkerBaseId } from './bases';

import { isCurrentPlayerMarker } from './players';

export function extractRows(data) {
  // Dev note: markers like arrays because they are outstanding in their field.
  if (Array.isArray(data)) {
    return data;
  }

  if (!data || typeof data !== 'object') {
    return [];
  }

  const candidates = [data.markers, data.rows, data.data?.markers, data.data?.rows, data.data];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  return [];
}

export function extractMapConfig(data) {
  if (!data || typeof data !== 'object') {
    return null;
  }

  if (data.map) {
    return data.map;
  }

  if (data.maps && data.defaultMap) {
    const defaultMap = data.maps[data.defaultMap];

    if (defaultMap) {
      return defaultMap;
    }
  }

  if (data.maps && typeof data.maps === 'object') {
    const firstMap = Object.values(data.maps)[0];

    if (firstMap) {
      return firstMap;
    }
  }

  if (data.config) {
    return data.config;
  }

  if (data.data?.map) {
    return data.data.map;
  }

  if (data.data?.config) {
    return data.data.config;
  }

  return null;
}

export function filterMapMarkers(allMarkers, { playerId, playerData, session, playerBaseIds }) {
  const supportedMarkerTypes = new Set([
    'player',
    'base',
    'storage',
    'vehicle',
    'spice',
    'spice_active',
    'flour_sand',
    'ore',
    'scrap',
    'flora',
    'poi',
    'house_representative',
    'trainer',
    'fortress',
    'hazard',
    'enemy',
  ]);

  return allMarkers.filter((marker) => {
    const type = String(marker?.type || '')
      .trim()
      .toLowerCase();

    if (!supportedMarkerTypes.has(type)) {
      return false;
    }

    if (type === 'player') {
      return isCurrentPlayerMarker(marker, playerId, playerData, session);
    }

    if (type === 'vehicle') {
      return false;
    }

    if (type === 'base') {
      const markerBaseId = getMarkerBaseId(marker);

      return markerBaseId && playerBaseIds.has(markerBaseId);
    }

    return true;
  });
}

export function addOnlineStatus(markers, onlinePlayerIds) {
  return markers.map((marker) => {
    const type = String(marker?.type || '')
      .trim()
      .toLowerCase();

    if (type !== 'player') {
      return marker;
    }

    const markerPlayerId = String(
      marker?.pawn_id ??
        marker?.pawnId ??
        marker?.player_pawn_id ??
        marker?.playerPawnId ??
        marker?.player_id ??
        marker?.playerId ??
        marker?.id ??
        '',
    ).trim();

    return {
      ...marker,
      online: markerPlayerId ? onlinePlayerIds.has(markerPlayerId) : false,
    };
  });
}

/**
 * What the map's points of interest yield, from the Console's `poiYields` (game update 1.6.0 tooltip data): only the
 * groups the given markers use, as bounded `{ id?, name }` lists. Item pictures come from the dashboard's own catalog.
 */
export function extractPoiYields(data, markers): Record<string, { id?: string; name: string }[]> {
  const source = data?.poiYields ?? data?.data?.poiYields;
  if (!source || typeof source !== 'object' || Array.isArray(source)) return {};
  const used = new Set<string>(
    markers
      .map((marker) => marker?.yieldGroup)
      .filter((group): group is string => typeof group === 'string' && group.length > 0 && group.length <= 80),
  );
  const groups: Record<string, { id?: string; name: string }[]> = {};
  for (const group of used) {
    const entries = source[group];
    if (!Array.isArray(entries)) continue;
    const list = entries.slice(0, 24).flatMap((entry) => {
      const name = typeof entry?.name === 'string' ? entry.name.trim().slice(0, 80) : '';
      if (!name) return [];
      const id = typeof entry?.id === 'string' && /^[A-Za-z0-9_.-]{1,120}$/.test(entry.id) ? entry.id : undefined;
      return [id ? { id, name } : { name }];
    });
    if (list.length) groups[group] = list;
  }
  return groups;
}
