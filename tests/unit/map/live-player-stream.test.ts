import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ roster: vi.fn(), same: vi.fn() }));
vi.mock('../../../src/features/map/server/live-player', async (original) => ({
  ...(await original<typeof import('../../../src/features/map/server/live-player')>()),
  readLiveRoster: mocks.roster,
  sameLiveIdentity: mocks.same,
}));
import {
  livePlayerStream,
  MAX_STREAMS_PER_MEMBER,
  reserveStream,
} from '../../../src/features/map/server/live-player-stream';
import type { RealtimeFeed } from '../../../src/features/map/server/realtime-feed';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

let clock = 1_800_000_000_000;
const own = {
  id: 6,
  type: 'player',
  map: 'Arrakeen',
  online_status: 'Online',
  partition_id: 3,
  x: 100,
  y: 200,
  z: 300,
};
const roster = { capabilities: { players: true }, rows: [own] };
const object = { i: 22, k: 'player', s: 0, x: 110, y: 220, z: 310 };
const snapshot = () => ({
  gen: 1,
  t: clock - 100,
  sources: [{ map: 'SH_Arrakeen', partition: 3, ready: true }],
  objects: [object],
});
const session = { user: { id: 'member' }, expiresAt: clock + 3_600_000 } as unknown as DashboardSession;

function fakeFeed(read: () => unknown) {
  const release = vi.fn();
  const feed = { acquire: vi.fn(() => release), playerSnapshot: vi.fn(read) } as unknown as RealtimeFeed;
  return { feed, release };
}

async function readEvents(stream: ReadableStream<Uint8Array>, ms: number) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let text = '';
  const pump = (async () => {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      text += decoder.decode(value);
    }
  })();
  for (let elapsed = 0; elapsed < ms; elapsed += 100) {
    clock += 100;
    await vi.advanceTimersByTimeAsync(100);
  }
  void pump;
  return text;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  mocks.roster.mockResolvedValue(roster);
  mocks.same.mockResolvedValue(true);
});
afterEach(() => {
  vi.useRealTimers();
});

const start = (overrides: Partial<Parameters<typeof livePlayerStream>[0]> = {}) => {
  const controller = new AbortController();
  const { feed, release: stopFeed } = fakeFeed(snapshot);
  const release = vi.fn();
  const stream = livePlayerStream({
    session,
    refreshSession: async () => session,
    identity: { pawn: '6', controllerId: 'c' },
    map: 'Arrakeen',
    signal: controller.signal,
    release,
    source: feed,
    now: () => clock,
    ...overrides,
  });
  return { stream, controller, release, stopFeed };
};

describe('live player stream', () => {
  it('sends only the member’s own matched position, on change and as a keep-alive', async () => {
    const { stream, controller, release, stopFeed } = start();
    const text = await readEvents(stream, 2_500);
    const positions = text.split('\n').filter((line) => line.startsWith('data: '));
    expect(text.startsWith('retry: 5000')).toBe(true);
    for (const line of positions)
      expect(JSON.parse(line.slice(6))).toEqual({ position: { x: 110, y: 220, z: 310, partition: 3, pawnId: '6' } });
    // The first match plus a keep-alive two seconds later, not one event per tick.
    expect(positions).toHaveLength(2);
    controller.abort();
    expect(release).toHaveBeenCalledOnce();
    expect(stopFeed).toHaveBeenCalledOnce();
  });
  it('ends when the session is gone or the character link changed', async () => {
    const signedOut = start({ refreshSession: async () => null });
    expect(await readEvents(signedOut.stream, 31_000)).toContain('event: end\ndata: {"reason":"signed-out"}');
    expect(signedOut.release).toHaveBeenCalledOnce();
    mocks.same.mockResolvedValue(false);
    const unlinked = start();
    expect(await readEvents(unlinked.stream, 31_000)).toContain('"reason":"unlinked"');
  });
  it('sends null when the character can no longer be matched', async () => {
    mocks.roster.mockResolvedValue({ ...roster, rows: [own, { ...own, id: 7 }] });
    const { stream } = start();
    expect(await readEvents(stream, 500)).toContain('data: {"position":null}');
  });
  it('asks the browser to renew after ten minutes', async () => {
    const { stream } = start();
    expect(await readEvents(stream, 600_200)).toContain('"reason":"renew"');
  });
});

describe('stream slots', () => {
  it('limits open streams per member and frees them once', () => {
    const releases = Array.from({ length: MAX_STREAMS_PER_MEMBER }, () => reserveStream('slot-member'));
    expect(releases.every(Boolean)).toBe(true);
    expect(reserveStream('slot-member')).toBeNull();
    releases[0]!();
    releases[0]!();
    const again = reserveStream('slot-member');
    expect(again).not.toBeNull();
    expect(reserveStream('slot-member')).toBeNull();
    again!();
    releases[1]!();
  });
});
