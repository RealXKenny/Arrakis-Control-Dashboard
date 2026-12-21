'use client';
import { useCallback, useEffect, useState } from 'react';
import { isLiveMapName } from '../maps';
import type { NamedPlace, PlacesView } from '../named-places';

export type NamedPlacesState = {
  places: NamedPlace[];
  canEdit: boolean;
  error: string | null;
  /** Read the map's places again, for example after a staff edit. */
  reload: () => void;
};

/**
 * Reads the named places (#202) of a live map once the map has loaded. Places change rarely and only by staff edits,
 * so the map reads them once per map and again after the reader's own change; it does not poll.
 */
export default function useNamedPlaces(mapName: string, active: boolean): NamedPlacesState {
  const [view, setView] = useState<PlacesView>({ places: [], canEdit: false });
  const [error, setError] = useState<string | null>(null);
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    if (!active || !isLiveMapName(mapName)) {
      setView({ places: [], canEdit: false });
      return;
    }
    const abort = new AbortController();
    void (async () => {
      try {
        const response = await fetch(`/api/v2/map/places?map=${encodeURIComponent(mapName)}`, {
          cache: 'no-store',
          signal: abort.signal,
        });
        const body = (await response.json().catch(() => null)) as (PlacesView & { error?: string }) | null;
        if (!response.ok || !body || !Array.isArray(body.places))
          throw new Error(body?.error || 'Named places could not be read right now.');
        if (!abort.signal.aborted) {
          setView({ places: body.places, canEdit: body.canEdit === true });
          setError(null);
        }
      } catch (cause) {
        if (!abort.signal.aborted) setError((cause as Error).message || 'Named places could not be read right now.');
      }
    })();
    return () => abort.abort();
  }, [mapName, active, generation]);

  const reload = useCallback(() => setGeneration((value) => value + 1), []);
  return { places: view.places, canEdit: view.canEdit, error, reload };
}
