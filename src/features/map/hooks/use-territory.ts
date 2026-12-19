'use client';
import { useEffect, useState } from 'react';
import { isTerritoryMap, type TerritoryView } from '../territory';

export type TerritoryState = { territory: TerritoryView | null; error: string | null };

/**
 * Reads the guild territory overlay (#164) for the map while the layer is switched on. The server shares one reading
 * for everyone and refreshes it at most every thirty minutes, so the browser reads once per map and layer switch and
 * does not poll. Switching the layer off forgets the reading.
 */
export default function useTerritory(mapName: string, active: boolean): TerritoryState {
  const [territory, setTerritory] = useState<TerritoryView | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTerritory(null);
    setError(null);
    if (!active || !isTerritoryMap(mapName)) return;
    const abort = new AbortController();
    void (async () => {
      try {
        const response = await fetch(`/api/v2/map/territory?map=${encodeURIComponent(mapName)}`, {
          cache: 'no-store',
          signal: abort.signal,
        });
        const body = (await response.json().catch(() => null)) as {
          territory?: TerritoryView;
          error?: string;
        } | null;
        if (!response.ok || !body?.territory || !Array.isArray(body.territory.areas))
          throw new Error(body?.error || 'Guild territory could not be read right now.');
        if (!abort.signal.aborted) setTerritory(body.territory);
      } catch (cause) {
        if (!abort.signal.aborted) setError((cause as Error).message || 'Guild territory could not be read right now.');
      }
    })();
    return () => abort.abort();
  }, [mapName, active]);

  return { territory, error };
}
