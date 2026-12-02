'use client';
import { useEffect, useState } from 'react';
import { z } from 'zod';

const positionSchema = z
  .object({
    x: z.number().finite(),
    y: z.number().finite(),
    z: z.number().finite(),
    partition: z.number().int().nonnegative(),
    pawnId: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
  })
  .nullable();
const resultSchema = z.object({ ok: z.literal(true), position: positionSchema, stream: z.literal(true).optional() });
const streamEventSchema = z.object({ position: positionSchema });
const endSchema = z.object({ reason: z.enum(['renew', 'signed-out', 'unlinked']) });

/** After a failed stream, poll for this long before trying the stream again. */
const STREAM_COOLDOWN_MS = 60_000;
/** A stream that has not seen the character for this long hands back to polling. */
const STREAM_IDLE_MS = 30_000;

/**
 * Agent identities are inferred on the server; a null reading leaves the Console position in place. Polls every three
 * seconds while the character is visible; when the server offers the live stream (#33) and the character is visible,
 * switches to server-sent events (about five updates a second) and falls back to polling if the stream fails.
 */
export default function useLivePlayer(mapName: string, enabled: boolean) {
  const [reading, setReading] = useState<{ map: string; position: z.infer<typeof resultSchema>['position'] } | null>(
    null,
  );
  useEffect(() => {
    setReading(null);
    if (!enabled) return;
    let active: AbortController | null = null;
    let expiry: ReturnType<typeof setTimeout> | undefined;
    let next: ReturnType<typeof setTimeout> | undefined;
    let disposed = false;
    let stopped = false;
    let source: EventSource | null = null;
    let streamBlockedUntil = 0;
    const show = (position: z.infer<typeof positionSchema>) => {
      clearTimeout(expiry);
      setReading({ map: mapName, position });
      if (position) expiry = setTimeout(() => setReading(null), 6000);
    };
    const closeStream = (cooldown: boolean) => {
      source?.close();
      source = null;
      if (cooldown) streamBlockedUntil = Date.now() + STREAM_COOLDOWN_MS;
    };
    const openStream = () => {
      if (disposed || source || typeof EventSource === 'undefined' || Date.now() < streamBlockedUntil) return false;
      const stream = new EventSource(`/api/v2/map/player-live/stream?map=${encodeURIComponent(mapName)}`);
      source = stream;
      let seenAt = Date.now();
      const backToPolling = (cooldown: boolean, delay = 0) => {
        if (source !== stream) return;
        closeStream(cooldown);
        if (!disposed && !stopped && !document.hidden) next = setTimeout(() => void poll(), delay);
      };
      stream.addEventListener('position', (event) => {
        if (source !== stream) return;
        let parsed;
        try {
          parsed = streamEventSchema.safeParse(JSON.parse((event as MessageEvent<string>).data));
        } catch {
          return;
        }
        if (!parsed.success) return;
        if (parsed.data.position) seenAt = Date.now();
        show(parsed.data.position);
        if (!parsed.data.position && Date.now() - seenAt > STREAM_IDLE_MS) backToPolling(false, 15000);
      });
      stream.addEventListener('end', (event) => {
        let reason: string | undefined;
        try {
          reason = endSchema.safeParse(JSON.parse((event as MessageEvent<string>).data)).data?.reason;
        } catch {
          reason = undefined;
        }
        if (reason === 'signed-out') {
          stopped = true;
          closeStream(false);
          setReading(null);
          return;
        }
        // A renewal reconnects through the polling check; anything else waits out the cooldown.
        backToPolling(reason !== 'renew', reason === 'renew' ? 500 : 0);
      });
      stream.onerror = () => backToPolling(true);
      return true;
    };
    const poll = async () => {
      if (disposed || stopped || active || source || document.hidden) return;
      clearTimeout(next);
      const controller = new AbortController();
      active = controller;
      const timer = setTimeout(() => controller.abort(), 8000);
      let delay = 15000;
      try {
        const response = await fetch(`/api/v2/map/player-live?map=${encodeURIComponent(mapName)}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (response.status === 401 || response.status === 403) stopped = true;
        if (response.status === 429) delay = 30000;
        const parsed = resultSchema.safeParse(await response.json());
        if (!response.ok || !parsed.success) throw new Error('Unavailable');
        if (parsed.data.position) delay = 3000;
        if (!disposed && active === controller) {
          show(parsed.data.position);
          if (parsed.data.stream && parsed.data.position && openStream()) delay = -1;
        }
      } catch {
        if (!disposed && active === controller) setReading(null);
      } finally {
        clearTimeout(timer);
        if (active === controller) {
          active = null;
          if (!disposed && !stopped && !document.hidden && delay >= 0) next = setTimeout(() => void poll(), delay);
        }
      }
    };
    const visibility = () => {
      if (document.hidden) {
        closeStream(false);
        active?.abort();
        active = null;
        clearTimeout(next);
        clearTimeout(expiry);
        setReading(null);
      } else void poll();
    };
    void poll();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposed = true;
      closeStream(false);
      active?.abort();
      clearTimeout(expiry);
      clearTimeout(next);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [mapName, enabled]);
  return enabled && reading?.map === mapName ? reading.position : null;
}
