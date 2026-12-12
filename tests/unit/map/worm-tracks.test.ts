import { describe, expect, it } from 'vitest';
import {
  MAX_GLIDE_MS,
  MAX_TRACK_POINTS,
  MIN_GLIDE_MS,
  TRAIL_WINDOW_MS,
  formatDistance,
  formatSpan,
  glidePosition,
  nextGlide,
  recordWormReadings,
  wormTrackStats,
  type WormTracks,
} from '../../../src/features/map/utils/worm-tracks';

const worm = (x: number, y = 0, extra = {}) => ({
  id: 'realtime:0:1',
  type: 'worm',
  x,
  y,
  z: 0,
  partition: 1,
  ...extra,
});

function feed(readings: Array<[number, Array<ReturnType<typeof worm>>]>): WormTracks {
  return readings.reduce<WormTracks>((tracks, [at, markers]) => recordWormReadings(tracks, markers, at), new Map());
}

describe('sandworm trails', () => {
  it('builds a trail from readings and ignores other realtime objects', () => {
    const tracks = feed([
      [0, [worm(0), { ...worm(5), id: 'npc', type: 'realtime_npc' }]],
      [2_000, [worm(1_000)]],
      [4_000, [worm(2_000)]],
    ]);
    expect([...tracks.keys()]).toEqual(['realtime:0:1']);
    expect(tracks.get('realtime:0:1')?.points.map((point) => point.x)).toEqual([0, 1_000, 2_000]);
    expect(tracks.get('realtime:0:1')?.present).toBe(true);
  });

  it('treats sub-metre moves as jitter', () => {
    const tracks = feed([
      [0, [worm(0)]],
      [2_000, [worm(50)]],
    ]);
    expect(tracks.get('realtime:0:1')?.points).toHaveLength(1);
    expect(tracks.get('realtime:0:1')?.lastSeen).toBe(2_000);
  });

  it('starts a new trail after a jump or an instance change', () => {
    expect(
      feed([
        [0, [worm(0)]],
        [2_000, [worm(60_000)]],
      ])
        .get('realtime:0:1')
        ?.points.map((point) => point.x),
    ).toEqual([60_000]);
    expect(
      feed([
        [0, [worm(0)]],
        [2_000, [worm(1_000, 0, { partition: 2 })]],
      ]).get('realtime:0:1')?.points,
    ).toHaveLength(1);
  });

  it('keeps a dived worm’s trail until it ages out, and a present worm’s latest reading', () => {
    const dived = feed([
      [0, [worm(0)]],
      [2_000, [worm(1_000)]],
      [4_000, []],
    ]);
    expect(dived.get('realtime:0:1')?.present).toBe(false);
    expect(recordWormReadings(dived, [], 2_000 + TRAIL_WINDOW_MS + 1).size).toBe(0);
    const resting = feed([
      [0, [worm(0)]],
      [TRAIL_WINDOW_MS + 10_000, [worm(10)]],
    ]);
    expect(resting.get('realtime:0:1')?.points).toEqual([{ x: 0, y: 0, t: 0 }]);
  });

  it('bounds the points per worm', () => {
    const readings: Array<[number, Array<ReturnType<typeof worm>>]> = [];
    for (let index = 0; index < MAX_TRACK_POINTS + 20; index++) readings.push([index * 1_000, [worm(index * 1_000)]]);
    expect(feed(readings).get('realtime:0:1')?.points).toHaveLength(MAX_TRACK_POINTS);
  });

  it('reports path length, span and recent speed', () => {
    // 20 m every 2 s = 10 m/s = 36 km/h.
    const readings: Array<[number, Array<ReturnType<typeof worm>>]> = [];
    for (let index = 0; index <= 15; index++) readings.push([index * 2_000, [worm(index * 2_000)]]);
    const stats = wormTrackStats(feed(readings).get('realtime:0:1'));
    expect(stats?.pathMetres).toBe(300);
    expect(stats?.spanMs).toBe(30_000);
    expect(stats?.speedKmh).toBeCloseTo(36);
    expect(wormTrackStats(feed([[0, [worm(0)]]]).get('realtime:0:1'))?.speedKmh).toBeNull();
    expect(formatDistance(820.4)).toBe('820 m');
    expect(formatDistance(1_420)).toBe('1.4 km');
    expect(formatSpan(45_000)).toBe('45 s');
    expect(formatSpan(180_000)).toBe('3 min');
  });
});

describe('sandworm glide', () => {
  it('shows a first sighting in place and glides to later readings at constant speed', () => {
    const first = nextGlide(undefined, worm(0), 0, null, false);
    expect(glidePosition(first, 0)).toEqual({ x: 0, y: 0, z: 0 });
    const second = nextGlide(first, worm(2_000), 100, 2_000, false);
    expect(second.duration).toBe(2_000);
    expect(glidePosition(second, 1_100).x).toBeCloseTo(1_000);
    expect(glidePosition(second, 99_999).x).toBe(2_000);
  });

  it('starts each glide from where the worm is drawn, so an early reading never jumps', () => {
    const first = nextGlide(undefined, worm(0), 0, null, false);
    const second = nextGlide(first, worm(2_000), 0, 2_000, false);
    const third = nextGlide(second, worm(4_000), 1_000, 1_000, false);
    expect(third.from.x).toBeCloseTo(1_000);
    expect(third.duration).toBe(MIN_GLIDE_MS);
    expect(nextGlide(third, worm(5_000), 2_000, 60_000, false).duration).toBe(MAX_GLIDE_MS);
  });

  it('keeps a glide under way when the same reading is seen again', () => {
    const first = nextGlide(undefined, worm(0), 0, null, false);
    const second = nextGlide(first, worm(2_000), 0, 2_000, false);
    expect(nextGlide(second, worm(2_000), 500, 500, false)).toBe(second);
  });

  it('snaps on jumps, instance changes and reduced motion', () => {
    const first = nextGlide(undefined, worm(0), 0, null, false);
    for (const glide of [
      nextGlide(first, worm(60_000), 0, 2_000, false),
      nextGlide(first, worm(1_000, 0, { partition: 2 }), 0, 2_000, false),
      nextGlide(first, worm(1_000), 0, 2_000, true),
    ])
      expect(glidePosition(glide, 0)).toEqual(glide.to);
  });
});
