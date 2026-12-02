import '../../../lib/assert-server';

/**
 * One shared subscription to the Console's realtime stream (#33), `GET /api/realtime/stream`.
 *
 * The Console allows at most four streams per API key, so the dashboard never opens one per viewer: this feed holds a
 * single upstream connection while anyone is watching, keeps the latest state in memory and hands out a player-only
 * snapshot in the same shape as `GET /api/realtime/objects`, so the identity checks in `matchLivePlayer` apply
 * unchanged.
 *
 * Events, as documented by the Console: `snap` carries the full state `{ gen, t, sources, objects }`; `pos` carries
 * incremental updates, `d` as `[id, x, y, z]` rows and `r` as removed ids. An id that appears in `pos` before any `snap`
 * named it is ignored until the next `snap`, because its kind and source are unknown. When `pos` carries no `t`, the
 * time it arrived is used, so a stalled stream ages out exactly like a stale snapshot.
 */

type StreamObject = { i: number | string; k: string; s: number; x: number; y: number; z: number };
export type PlayerSnapshot = { gen: number; t: number; sources: unknown[]; objects: StreamObject[] };
type SseEvent = { event: string; data: string };

const MAX_OBJECTS = 50_000;
const MAX_SOURCES = 256;
const MAX_EVENT_BYTES = 8 * 1024 * 1024;
const IDLE_CLOSE_MS = 30_000;
const RETRY_MIN_MS = 2_000;
const RETRY_MAX_MS = 60_000;
const REFUSED_RETRY_MS = 5 * 60_000;

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const objectId = (value: unknown): string | null =>
  (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) ||
  (typeof value === 'string' && value.length > 0 && value.length <= 128)
    ? String(value)
    : null;

/** Incremental `text/event-stream` parser: feed text chunks, get complete events back. */
export class SseParser {
  private buffer = '';
  private event = '';
  private data: string[] = [];

  feed(chunk: string): SseEvent[] {
    this.buffer += chunk;
    if (this.buffer.length > MAX_EVENT_BYTES) throw new Error('Realtime event too large');
    const events: SseEvent[] = [];
    let newline: number;
    while ((newline = this.buffer.search(/\r\n|\r|\n/)) !== -1) {
      const line = this.buffer.slice(0, newline);
      this.buffer = this.buffer.slice(newline + (this.buffer.startsWith('\r\n', newline) ? 2 : 1));
      if (line === '') {
        if (this.data.length) events.push({ event: this.event || 'message', data: this.data.join('\n') });
        this.event = '';
        this.data = [];
        continue;
      }
      if (line.startsWith(':')) continue;
      const colon = line.indexOf(':');
      const field = colon === -1 ? line : line.slice(0, colon);
      const value = colon === -1 ? '' : line.slice(colon + 1).replace(/^ /, '');
      if (field === 'event') this.event = value;
      else if (field === 'data') this.data.push(value);
    }
    return events;
  }
}

export type FeedStatus = 'idle' | 'connecting' | 'live' | 'retrying' | 'refused';

export class RealtimeFeed {
  private objects = new Map<string, StreamObject>();
  private sources: unknown[] = [];
  private gen = 0;
  private t = 0;
  private ready = false;
  private cached: PlayerSnapshot | null = null;
  private users = 0;
  private abort: AbortController | null = null;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private retryDelay = RETRY_MIN_MS;
  status: FeedStatus = 'idle';

  constructor(
    private readonly open: (signal: AbortSignal) => Promise<Response>,
    private readonly now: () => number = Date.now,
  ) {}

  /** Start watching; the returned function stops. The upstream stream closes 30 s after the last viewer leaves. */
  acquire(): () => void {
    this.users += 1;
    clearTimeout(this.idleTimer);
    if (this.status === 'idle') this.connect();
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.users -= 1;
      if (this.users > 0) return;
      this.idleTimer = setTimeout(() => this.close(), IDLE_CLOSE_MS);
      this.idleTimer.unref?.();
    };
  }

  /** Player objects and sources, or null before the first `snap`. Rebuilt only when the state changes. */
  playerSnapshot(): PlayerSnapshot | null {
    if (!this.ready) return null;
    if (!this.cached) {
      const objects: StreamObject[] = [];
      for (const object of this.objects.values()) if (object.k === 'player') objects.push({ ...object });
      this.cached = { gen: this.gen, t: this.t, sources: this.sources, objects };
    }
    return this.cached;
  }

  /** Apply one event from the stream. Malformed events are dropped and change nothing. */
  apply(event: string, data: string): void {
    let value: unknown;
    try {
      value = JSON.parse(data);
    } catch {
      return;
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) return;
    const body = value as Record<string, unknown>;
    if (event === 'snap') this.applySnap(body);
    else if (event === 'pos') this.applyPos(body);
  }

  private applySnap(body: Record<string, unknown>) {
    if (
      !Array.isArray(body.sources) ||
      body.sources.length > MAX_SOURCES ||
      !Array.isArray(body.objects) ||
      body.objects.length > MAX_OBJECTS
    )
      return;
    const objects = new Map<string, StreamObject>();
    for (const candidate of body.objects) {
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) continue;
      const o = candidate as Record<string, unknown>;
      const id = objectId(o.i);
      if (
        id === null ||
        typeof o.k !== 'string' ||
        typeof o.s !== 'number' ||
        !Number.isSafeInteger(o.s) ||
        o.s < 0 ||
        !finite(o.x) ||
        !finite(o.y) ||
        !finite(o.z)
      )
        continue;
      objects.set(id, { i: o.i as number | string, k: o.k, s: o.s, x: o.x, y: o.y, z: o.z });
    }
    this.objects = objects;
    this.sources = body.sources;
    this.gen = typeof body.gen === 'number' && Number.isSafeInteger(body.gen) ? body.gen : this.gen + 1;
    this.t = finite(body.t) ? body.t : this.now();
    this.ready = true;
    this.cached = null;
  }

  private applyPos(body: Record<string, unknown>) {
    if (!this.ready) return;
    const rows = Array.isArray(body.d) ? (body.d.length && !Array.isArray(body.d[0]) ? [body.d] : body.d) : [];
    let players = false;
    for (const row of rows.slice(0, MAX_OBJECTS)) {
      if (!Array.isArray(row) || row.length < 4) continue;
      const id = objectId(row[0]);
      const object = id === null ? undefined : this.objects.get(id);
      if (!object || !finite(row[1]) || !finite(row[2]) || !finite(row[3])) continue;
      object.x = row[1];
      object.y = row[2];
      object.z = row[3];
      players ||= object.k === 'player';
    }
    for (const removed of Array.isArray(body.r) ? body.r.slice(0, MAX_OBJECTS) : []) {
      const id = objectId(removed);
      if (id === null) continue;
      players ||= this.objects.get(id)?.k === 'player';
      this.objects.delete(id);
    }
    if (typeof body.gen === 'number' && Number.isSafeInteger(body.gen)) this.gen = body.gen;
    this.t = finite(body.t) ? body.t : this.now();
    // The time moved for everyone; only rebuild the player list when a player actually moved or left.
    if (players || !this.cached) this.cached = null;
    else this.cached = { ...this.cached, gen: this.gen, t: this.t };
  }

  private connect() {
    const controller = new AbortController();
    this.abort = controller;
    this.status = 'connecting';
    void this.run(controller).then((refused) => {
      if (this.abort !== controller) return;
      this.abort = null;
      this.ready = false;
      this.cached = null;
      if (this.users <= 0) {
        this.status = 'idle';
        return;
      }
      this.status = refused ? 'refused' : 'retrying';
      const delay = refused ? REFUSED_RETRY_MS : this.retryDelay;
      this.retryDelay = Math.min(RETRY_MAX_MS, this.retryDelay * 2);
      this.retryTimer = setTimeout(() => {
        if (this.users > 0) this.connect();
        else this.status = 'idle';
      }, delay);
      this.retryTimer.unref?.();
    });
  }

  /** Resolves true when the Console refused the stream (no permission or no Realtime Data), false otherwise. */
  private async run(controller: AbortController): Promise<boolean> {
    try {
      const response = await this.open(controller.signal);
      if ([401, 403, 404].includes(response.status)) return true;
      if (!response.ok || !response.body) return false;
      const parser = new SseParser();
      const decoder = new TextDecoder();
      const reader = response.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return false;
        for (const event of parser.feed(decoder.decode(value, { stream: true }))) {
          this.apply(event.event, event.data);
          if (event.event === 'snap' && this.ready) {
            this.status = 'live';
            this.retryDelay = RETRY_MIN_MS;
          }
        }
      }
    } catch {
      return false;
    }
  }

  close() {
    clearTimeout(this.idleTimer);
    clearTimeout(this.retryTimer);
    const controller = this.abort;
    this.abort = null;
    controller?.abort();
    this.ready = false;
    this.cached = null;
    this.objects = new Map();
    this.status = 'idle';
  }
}
