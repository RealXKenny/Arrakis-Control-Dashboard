'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { FINDER_POLL_MS, type PlayerFinderView } from '../player-finder';

const playerSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
  name: z.string().max(64),
  x: z.number().finite(),
  y: z.number().finite(),
  self: z.boolean(),
});
const viewSchema = z.object({
  scope: z.enum(['staff', 'guild', 'self', 'none']),
  map: z.string(),
  players: z.array(playerSchema).max(500),
  truncated: z.boolean(),
  sharingUntil: z.string().nullable(),
  canShare: z.boolean(),
  observedAt: z.string(),
});
const resultSchema = z.object({ ok: z.literal(true), data: viewSchema });
const errorSchema = z.object({ error: z.string() });
const sharingSchema = z.object({ ok: z.literal(true), data: z.object({ sharingUntil: z.string().nullable() }) });

export type PlayerFinderState = {
  view: PlayerFinderView | null;
  /** A reason the last reading failed, shown under the finder; the previous list is cleared, never kept as current. */
  error: string | null;
  loading: boolean;
  /** Switches guild sharing; resolves with an error message, or null on success. */
  setSharing: (share: boolean) => Promise<string | null>;
  sharingBusy: boolean;
};

/**
 * Reads `/api/v2/map/players` (#101) every {@link FINDER_POLL_MS} while `active` and the page is visible. Inactive or
 * hidden, it aborts the request and clears the reading: other players' positions are never kept once nobody is looking.
 */
export default function usePlayerFinder(mapName: string, active: boolean): PlayerFinderState {
  const [view, setView] = useState<PlayerFinderView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sharingBusy, setSharingBusy] = useState(false);
  const refreshRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    setView(null);
    setError(null);
    if (!active) return;
    let disposed = false;
    let stopped = false;
    let inflight: AbortController | null = null;
    let next: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      if (disposed || stopped || inflight || document.hidden) return;
      clearTimeout(next);
      const controller = new AbortController();
      inflight = controller;
      const timer = setTimeout(() => controller.abort(), 8000);
      let delay = FINDER_POLL_MS;
      setLoading(true);
      try {
        const response = await fetch(`/api/v2/map/players?map=${encodeURIComponent(mapName)}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        const body: unknown = await response.json().catch(() => null);
        if (response.status === 401) stopped = true;
        if (response.status === 429) delay = 30_000;
        const parsed = resultSchema.safeParse(body);
        if (!response.ok || !parsed.success) {
          const message = errorSchema.safeParse(body).data?.error;
          throw new Error(message || 'Player positions are unavailable right now.');
        }
        if (!disposed && inflight === controller) {
          setView({ ...parsed.data.data, sharingUntil: parsed.data.data.sharingUntil ?? null });
          setError(null);
        }
      } catch (cause) {
        if (!disposed && inflight === controller && !controller.signal.aborted) {
          setView(null);
          setError(cause instanceof Error ? cause.message : 'Player positions are unavailable right now.');
        } else if (!disposed && inflight === controller) {
          setView(null);
          setError('Player positions took too long to load.');
        }
      } finally {
        clearTimeout(timer);
        if (inflight === controller) {
          inflight = null;
          if (!disposed) setLoading(false);
          if (!disposed && !stopped && !document.hidden) next = setTimeout(() => void poll(), delay);
        }
      }
    };
    refreshRef.current = () => {
      if (inflight) return;
      clearTimeout(next);
      void poll();
    };
    const visibility = () => {
      if (document.hidden) {
        inflight?.abort();
        inflight = null;
        clearTimeout(next);
        setView(null);
        setLoading(false);
      } else void poll();
    };
    void poll();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposed = true;
      inflight?.abort();
      clearTimeout(next);
      refreshRef.current = () => undefined;
      document.removeEventListener('visibilitychange', visibility);
      setLoading(false);
    };
  }, [mapName, active]);

  const setSharing = useCallback(async (share: boolean) => {
    setSharingBusy(true);
    try {
      const response = await fetch('/api/v2/map/players/sharing', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ share }),
      });
      const body: unknown = await response.json().catch(() => null);
      const parsed = sharingSchema.safeParse(body);
      if (!response.ok || !parsed.success)
        return errorSchema.safeParse(body).data?.error ?? 'Position sharing could not be changed. Try again.';
      setView((current) => (current ? { ...current, sharingUntil: parsed.data.data.sharingUntil } : current));
      refreshRef.current();
      return null;
    } catch {
      return 'Position sharing could not be changed. Try again.';
    } finally {
      setSharingBusy(false);
    }
  }, []);

  return {
    view: active ? view : null,
    error: active ? error : null,
    loading: active && loading,
    setSharing,
    sharingBusy,
  };
}
