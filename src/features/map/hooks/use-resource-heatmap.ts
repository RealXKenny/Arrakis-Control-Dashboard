'use client';
import { useEffect, useState } from 'react';
import { isHeatmapMap, type HeatmapView } from '../heatmap';

export type ResourceHeatmapState = { heatmap: HeatmapView | null; error: string | null };

/**
 * Reads the resource heatmap (#122) of a live map while at least one heatmap layer is switched on. One answer holds
 * every resource type, so switching between types reads nothing more. The server keeps a five-minute copy and the
 * worker adds a reading every ten minutes, so the browser reads once per map and switch-on and does not poll.
 */
export default function useResourceHeatmap(mapName: string, active: boolean): ResourceHeatmapState {
  const [heatmap, setHeatmap] = useState<HeatmapView | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHeatmap(null);
    setError(null);
    if (!active || !isHeatmapMap(mapName)) return;
    const abort = new AbortController();
    void (async () => {
      try {
        const response = await fetch(`/api/v2/map/heatmap?map=${encodeURIComponent(mapName)}`, {
          cache: 'no-store',
          signal: abort.signal,
        });
        const body = (await response.json().catch(() => null)) as { heatmap?: HeatmapView; error?: string } | null;
        if (!response.ok || !body?.heatmap || typeof body.heatmap.types !== 'object')
          throw new Error(body?.error || 'The resource heatmap could not be read right now.');
        if (!abort.signal.aborted) setHeatmap(body.heatmap);
      } catch (cause) {
        if (!abort.signal.aborted)
          setError((cause as Error).message || 'The resource heatmap could not be read right now.');
      }
    })();
    return () => abort.abort();
  }, [mapName, active]);

  return { heatmap, error };
}
