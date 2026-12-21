'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FleetReport } from '../../vehicles/fleet';

export type MyVehiclesState = {
  report: FleetReport | null;
  error: string | null;
  loading: boolean;
  refresh: () => void;
};

/**
 * Reads the verified fleet (#165) once when the "Where are my vehicles" card opens, and again on Refresh. There is no
 * polling: each read fans out to one Console permission check per vehicle and shares the fleet page's limit of six a
 * minute. Closing the card, or hiding the page, aborts the read and forgets the positions.
 */
export default function useMyVehicles(active: boolean): MyVehiclesState {
  const [report, setReport] = useState<FleetReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [generation, setGeneration] = useState(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    setReport(null);
    setError(null);
    if (!active) return;
    const abort = new AbortController();
    controller.current = abort;
    setLoading(true);
    void (async () => {
      try {
        const response = await fetch('/api/v2/vehicles/fleet', { cache: 'no-store', signal: abort.signal });
        const body = (await response.json().catch(() => null)) as (FleetReport & { error?: string }) | null;
        if (!response.ok || !body || !Array.isArray(body.vehicles))
          throw new Error(body?.error || 'Your vehicles could not be read right now.');
        if (!abort.signal.aborted) setReport(body);
      } catch (cause) {
        if (!abort.signal.aborted) setError((cause as Error).message || 'Your vehicles could not be read right now.');
      } finally {
        if (!abort.signal.aborted) setLoading(false);
      }
    })();
    const hide = () => {
      if (document.hidden) {
        abort.abort();
        setReport(null);
        setLoading(false);
      }
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      abort.abort();
      document.removeEventListener('visibilitychange', hide);
    };
  }, [active, generation]);

  const refresh = useCallback(() => setGeneration((value) => value + 1), []);
  return { report, error, loading, refresh };
}
