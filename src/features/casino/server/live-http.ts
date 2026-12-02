import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { requireApiSession } from '../../../server/http';
import { listeners, liveChannel, subscriber, type Listener } from './live';

const MAX_STREAMS_PER_MEMBER = 6;
const STREAM_LIFETIME_MS = 30 * 60_000;

export async function casinoEvents(request: Request): Promise<Response> {
  const session = await requireApiSession();
  const channel = liveChannel(session.user.id);
  const current = listeners.get(channel) ?? new Set<Listener>();
  if (current.size >= MAX_STREAMS_PER_MEMBER)
    throw new AppError('Too many open casino tabs. Close one and try again.', 429, 'TOO_MANY_STREAMS', true);
  await subscriber().catch(() => {
    throw new AppError('Live updates are unavailable right now.', 503, 'LIVE_UNAVAILABLE', true);
  });
  const encoder = new TextEncoder();
  let cleanup = () => undefined as void;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      const enqueue = (text: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          cleanup();
        }
      };
      const listener: Listener = () => enqueue('event: wallet\ndata: changed\n\n');
      current.add(listener);
      listeners.set(channel, current);
      const heartbeat = setInterval(() => enqueue(': heartbeat\n\n'), 25_000);
      heartbeat.unref?.();
      // Streams end after 30 minutes; EventSource reconnects and the session is checked again.
      const lifetime = setTimeout(() => cleanup(), STREAM_LIFETIME_MS);
      lifetime.unref?.();
      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        clearTimeout(lifetime);
        current.delete(listener);
        if (!current.size) listeners.delete(channel);
        try {
          controller.close();
        } catch {
          // already closed
        }
      };
      request.signal.addEventListener('abort', () => cleanup(), { once: true });
      enqueue('retry: 5000\nevent: ready\ndata: ok\n\n');
    },
    cancel() {
      cleanup();
    },
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'private, no-store, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
