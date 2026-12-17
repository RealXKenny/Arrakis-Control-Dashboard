import { describe, expect, it } from 'vitest';
import { recordWormReadings, type WormTracks } from '../../../src/features/map/utils/worm-tracks';
import { WORM_STALE_MS, wormWarning } from '../../../src/features/map/utils/worm-warning';

const me = { x: 0, y: 0, online: true };
const worm = (x: number, partition = 1) => ({ id: 'w1', type: 'worm', x, y: 0, partition });

/** Feed readings two seconds apart, like the realtime layer. */
function track(xs: number[], start = 0, partition = 1): { tracks: WormTracks; now: number } {
  let tracks: WormTracks = new Map();
  let now = start;
  for (const x of xs) {
    tracks = recordWormReadings(tracks, [worm(x, partition)], now);
    now += 2_000;
  }
  return { tracks, now: now - 2_000 };
}

describe('sandworm warnings near you (#166)', () => {
  it('warns with the distance when a worm is coming closer within range', () => {
    // 500 m, 450 m, 400 m away (Unreal centimetres).
    const { tracks, now } = track([50_000, 45_000, 40_000]);
    expect(wormWarning(me, tracks, now)).toEqual({ id: 'w1', metres: 400, closedMetres: 100 });
  });

  it('clears once the worm moves away', () => {
    const { tracks, now } = track([40_000, 45_000, 50_000]);
    expect(wormWarning(me, tracks, now)).toBeNull();
  });

  it('only warns while you are online', () => {
    const { tracks, now } = track([50_000, 40_000]);
    expect(wormWarning({ ...me, online: false }, tracks, now)).toBeNull();
    expect(wormWarning(null, tracks, now)).toBeNull();
  });

  it('ignores worms out of range, gone from the feed, stale, or in another partition', () => {
    const far = track([90_000, 80_000]);
    expect(wormWarning(me, far.tracks, far.now)).toBeNull();
    const near = track([50_000, 40_000]);
    const dived = recordWormReadings(near.tracks, [], near.now + 2_000);
    expect(wormWarning(me, dived, near.now + 2_000)).toBeNull();
    expect(wormWarning(me, near.tracks, near.now + WORM_STALE_MS + 1)).toBeNull();
    expect(wormWarning({ ...me, partition: 2 }, near.tracks, near.now)).toBeNull();
    expect(wormWarning({ ...me, partition: 1 }, near.tracks, near.now)).not.toBeNull();
  });

  it('does not count jitter as approaching', () => {
    const { tracks, now } = track([40_000, 39_500]);
    expect(wormWarning(me, tracks, now)).toBeNull();
  });

  it('picks the nearest approaching worm', () => {
    let tracks: WormTracks = new Map();
    tracks = recordWormReadings(
      tracks,
      [
        { id: 'a', type: 'worm', x: 55_000, y: 0, partition: 1 },
        { id: 'b', type: 'worm', x: 0, y: 30_000, partition: 1 },
      ],
      0,
    );
    tracks = recordWormReadings(
      tracks,
      [
        { id: 'a', type: 'worm', x: 50_000, y: 0, partition: 1 },
        { id: 'b', type: 'worm', x: 0, y: 25_000, partition: 1 },
      ],
      2_000,
    );
    expect(wormWarning(me, tracks, 2_000)?.id).toBe('b');
  });
});
