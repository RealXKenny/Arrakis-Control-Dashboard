import '../../../lib/assert-server';
import { getDuneClient } from '../../../server/integrations/dune';
import { providerUrl } from '../../../server/integrations/dunedocker/transport';
import type { DashboardSession } from '../../auth/server/session-store';
import type { MapName } from '../maps';
import { matchLivePlayer, readLiveRoster, sameLiveIdentity } from './live-player';
import { RealtimeFeed } from './realtime-feed';

/**
 * Per-member live position stream (#33). Each viewer gets only their own character, matched with the same rules as
 * the polling endpoint, from the one shared Console stream. Identity and session are checked again every 30 seconds
 * and the stream ends after ten minutes; the browser then reconnects through the normal checks.
 */

export const STREAM_TICK_MS = 200;
const ROSTER_REFRESH_MS = 2_000;
const RECHECK_MS = 30_000;
const KEEPALIVE_MS = 2_000;
const LIFETIME_MS = 10 * 60_000;
export const MAX_STREAMS_PER_MEMBER = 2;
export const MAX_STREAMS_TOTAL = 500;

let feed: RealtimeFeed | null = null;
export function realtimeFeed(): RealtimeFeed {
  feed ??= new RealtimeFeed((signal) => {
    const client = getDuneClient();
    return fetch(providerUrl(client.baseUrl, '/api/realtime/stream'), {
      headers: { Accept: 'text/event-stream', Authorization: `Bearer ${client.apiKey ?? ''}` },
      cache: 'no-store',
      signal,
    });
  });
  return feed;
}
export function resetRealtimeFeed() {
  feed?.close();
  feed = null;
}

const open = new Map<string, number>();
let total = 0;
/** Reserve a stream slot for a member; null when they or the server already hold too many. */
export function reserveStream(userId: string): (() => void) | null {
  const mine = open.get(userId) ?? 0;
  if (mine >= MAX_STREAMS_PER_MEMBER || total >= MAX_STREAMS_TOTAL) return null;
  open.set(userId, mine + 1);
  total += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    total -= 1;
    const left = (open.get(userId) ?? 1) - 1;
    if (left > 0) open.set(userId, left);
    else open.delete(userId);
  };
}

type StreamOptions = {
  session: DashboardSession;
  /** Reads the session again; null when it was signed out or expired. */
  refreshSession: () => Promise<DashboardSession | null>;
  identity: { pawn: string; controllerId: string };
  map: MapName;
  signal: AbortSignal;
  release: () => void;
  source?: RealtimeFeed;
  now?: () => number;
};

type Position = { x: number; y: number; z: number; partition: number; pawnId: string } | null;
const same = (a: Position, b: Position) =>
  a === b ||
  (!!a && !!b && a.x === b.x && a.y === b.y && a.z === b.z && a.partition === b.partition && a.pawnId === b.pawnId);

export function livePlayerStream(options: StreamOptions): ReadableStream<Uint8Array> {
  const { identity, map, signal } = options;
  const source = options.source ?? realtimeFeed();
  const now = options.now ?? Date.now;
  const encoder = new TextEncoder();
  let cleanup = () => undefined as void;
  return new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      let session = options.session;
      let roster: unknown = null;
      let rosterAt = 0;
      let rosterLoading = false;
      let checking = false;
      let checkedAt = now();
      let sentAt = 0;
      let last: Position | undefined;
      const started = now();
      const stopFeed = source.acquire();
      const send = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          cleanup();
        }
      };
      const end = (reason: 'renew' | 'signed-out' | 'unlinked') => {
        send('end', { reason });
        cleanup();
      };
      const refreshRoster = () => {
        if (rosterLoading || now() - rosterAt < ROSTER_REFRESH_MS) return;
        rosterLoading = true;
        readLiveRoster(map)
          .then((value) => {
            roster = value;
          })
          .catch(() => {
            roster = null;
          })
          .finally(() => {
            rosterAt = now();
            rosterLoading = false;
          });
      };
      const recheck = () => {
        if (checking || now() - checkedAt < RECHECK_MS) return;
        checking = true;
        void (async () => {
          try {
            const fresh = await options.refreshSession();
            if (!fresh || fresh.user.id !== session.user.id || fresh.expiresAt <= now()) return end('signed-out');
            session = fresh;
            if (!(await sameLiveIdentity(session, identity))) return end('unlinked');
          } catch {
            return end('unlinked');
          } finally {
            checkedAt = now();
            checking = false;
          }
        })();
      };
      const tick = () => {
        if (closed) return;
        if (now() - started >= LIFETIME_MS) return end('renew');
        refreshRoster();
        recheck();
        const snapshot = source.playerSnapshot();
        const match = snapshot && roster ? matchLivePlayer(roster, snapshot, map, identity.pawn, now()) : null;
        const position: Position = match ? { ...match, pawnId: identity.pawn } : null;
        // Send on change, and at least every two seconds so the browser knows the stream is alive.
        if (last !== undefined && same(position, last) && now() - sentAt < KEEPALIVE_MS) return;
        last = position;
        sentAt = now();
        send('position', { position });
      };
      const timer = setInterval(tick, STREAM_TICK_MS);
      timer.unref?.();
      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(timer);
        stopFeed();
        options.release();
        try {
          controller.close();
        } catch {
          // already closed
        }
      };
      signal.addEventListener('abort', () => cleanup(), { once: true });
      controller.enqueue(encoder.encode('retry: 5000\n\n'));
      refreshRoster();
    },
    cancel() {
      cleanup();
    },
  });
}
