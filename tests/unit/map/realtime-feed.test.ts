import { afterEach, describe, expect, it, vi } from 'vitest';
import { RealtimeFeed, SseParser } from '../../../src/features/map/server/realtime-feed';

const snap = {
  gen: 4,
  t: 1000,
  sources: [{ map: 'SH_Arrakeen', partition: 3, ready: true }],
  objects: [
    { i: 22, k: 'player', s: 0, x: 1, y: 2, z: 3 },
    { i: 23, k: 'worm', s: 0, x: 9, y: 9, z: 9 },
    { i: 'bad', k: 'player', s: -1, x: 1, y: 2, z: 3 },
  ],
};
const feedWith = () =>
  new RealtimeFeed(
    () => new Promise<Response>(() => undefined),
    () => 5000,
  );

afterEach(() => {
  vi.useRealTimers();
});

describe('server-sent event parser', () => {
  it('joins chunks, multi-line data and every line ending, and skips comments', () => {
    const parser = new SseParser();
    expect(parser.feed('event: snap\ndata: {"a"')).toEqual([]);
    expect(parser.feed(':1}\r\n\r\n: keep-alive\n\nevent: pos\rdata: x\rdata: y\r\r')).toEqual([
      { event: 'snap', data: '{"a":1}' },
      { event: 'pos', data: 'x\ny' },
    ]);
    expect(parser.feed('data: plain\n\n')).toEqual([{ event: 'message', data: 'plain' }]);
  });
  it('refuses an event that never ends', () => {
    const parser = new SseParser();
    expect(() => parser.feed('data: ' + 'x'.repeat(9 * 1024 * 1024))).toThrow();
  });
});

describe('realtime feed state', () => {
  it('keeps only valid player objects in the snapshot', () => {
    const feed = feedWith();
    expect(feed.playerSnapshot()).toBeNull();
    feed.apply('snap', JSON.stringify(snap));
    expect(feed.playerSnapshot()).toEqual({
      gen: 4,
      t: 1000,
      sources: snap.sources,
      objects: [{ i: 22, k: 'player', s: 0, x: 1, y: 2, z: 3 }],
    });
  });
  it('applies position updates and removals, ignoring unknown ids and malformed rows', () => {
    const feed = feedWith();
    feed.apply('pos', JSON.stringify({ d: [[22, 5, 5, 5]] }));
    expect(feed.playerSnapshot()).toBeNull();
    feed.apply('snap', JSON.stringify(snap));
    const before = feed.playerSnapshot();
    feed.apply('pos', JSON.stringify({ d: [[23, 0, 0, 0]], t: 1100 }));
    // A worm moved: same player list, newer time.
    expect(feed.playerSnapshot()?.objects).toBe(before?.objects);
    expect(feed.playerSnapshot()?.t).toBe(1100);
    feed.apply('pos', JSON.stringify({ d: [[22, 7, 8, 9], [99, 1, 1, 1], [22, 'x', 1, 1], 'junk'] }));
    expect(feed.playerSnapshot()).toMatchObject({ t: 5000, objects: [{ i: 22, x: 7, y: 8, z: 9 }] });
    feed.apply('pos', JSON.stringify({ d: [22, 1, 1, 1] }));
    expect(feed.playerSnapshot()?.objects[0]).toMatchObject({ x: 1, y: 1, z: 1 });
    feed.apply('pos', JSON.stringify({ r: [22] }));
    expect(feed.playerSnapshot()?.objects).toEqual([]);
    feed.apply('pos', 'not json');
    feed.apply('snap', JSON.stringify({ ...snap, objects: 'nope' }));
    expect(feed.playerSnapshot()?.objects).toEqual([]);
  });
});

describe('realtime feed connection', () => {
  const streamOf = (text: string) =>
    new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(text));
        },
      }),
      { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
    );

  it('opens one upstream stream for many viewers and closes it after the last leaves', async () => {
    vi.useFakeTimers();
    const signals: AbortSignal[] = [];
    const open = vi.fn(async (signal: AbortSignal) => {
      signals.push(signal);
      return streamOf(`event: snap\ndata: ${JSON.stringify(snap)}\n\n`);
    });
    const feed = new RealtimeFeed(open, () => 1000);
    const a = feed.acquire();
    const b = feed.acquire();
    await vi.advanceTimersByTimeAsync(0);
    expect(open).toHaveBeenCalledTimes(1);
    expect(feed.status).toBe('live');
    expect(feed.playerSnapshot()?.objects).toHaveLength(1);
    a();
    a();
    b();
    await vi.advanceTimersByTimeAsync(29_000);
    expect(signals[0].aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(signals[0].aborted).toBe(true);
    expect(feed.status).toBe('idle');
    expect(feed.playerSnapshot()).toBeNull();
  });
  it('backs off for five minutes when the Console refuses the stream', async () => {
    vi.useFakeTimers();
    const open = vi.fn(async () => new Response('{}', { status: 403 }));
    const feed = new RealtimeFeed(open);
    const stop = feed.acquire();
    await vi.advanceTimersByTimeAsync(0);
    expect(feed.status).toBe('refused');
    await vi.advanceTimersByTimeAsync(4 * 60_000);
    expect(open).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(open).toHaveBeenCalledTimes(2);
    stop();
    feed.close();
  });
  it('reconnects after the stream drops', async () => {
    vi.useFakeTimers();
    const open = vi.fn(async () => new Response('', { status: 200 }));
    const feed = new RealtimeFeed(open);
    const stop = feed.acquire();
    await vi.advanceTimersByTimeAsync(0);
    expect(feed.status).toBe('retrying');
    await vi.advanceTimersByTimeAsync(2_000);
    expect(open).toHaveBeenCalledTimes(2);
    stop();
    feed.close();
  });
});
