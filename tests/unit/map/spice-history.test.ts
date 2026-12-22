import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SPICE_HISTORY_MAX_FIELDS,
  decodeSpiceRecord,
  encodeSpiceRecord,
  parseSpiceCycleId,
  spiceCycleEnd,
  spiceCycleView,
  spicePace,
} from '../../../src/features/map/spice-history';
import { nextRebootWipe } from '../../../src/features/map/utils/coriolis';

const mocks = vi.hoisted(() => ({ world: vi.fn() }));
vi.mock('../../../src/features/portal/server/world', () => ({ readWorld: mocks.world }));
import {
  pickCycleId,
  readSpiceHistory,
  recordSpiceFields,
  recordSpiceFromWorld,
  resetSpiceHistoryForTests,
} from '../../../src/features/map/server/spice-history';

// Monday 2027-02-01 12:00 UTC: the next Tuesday reboot wipe is the next morning.
const NOW = Date.UTC(2027, 1, 1, 12);
const field = (id: string, sector: string | null, size: 'small' | 'medium' | 'large' | null) => ({ id, sector, size });

beforeEach(() => {
  resetSpiceHistoryForTests();
  mocks.world.mockReset();
});

describe('spice history model (#123)', () => {
  it('ends a cycle at the earlier of the Coriolis wipe and the Tuesday reboot wipe', () => {
    const reboot = nextRebootWipe(NOW);
    expect(spiceCycleEnd(new Date(reboot + 3_600_000).toISOString(), NOW)).toBe(reboot);
    expect(spiceCycleEnd(new Date(NOW + 3_600_000).toISOString(), NOW)).toBe(NOW + 3_600_000);
  });

  it('round-trips records and skips damaged ones', () => {
    expect(decodeSpiceRecord('f1', encodeSpiceRecord(field('f1', 'B3', 'large'), NOW))).toEqual({
      id: 'f1',
      sector: 'B3',
      size: 'large',
      firstSeen: NOW,
    });
    expect(decodeSpiceRecord('f2', encodeSpiceRecord(field('f2', null, null), NOW))).toMatchObject({
      sector: null,
      size: null,
    });
    expect(decodeSpiceRecord('f3', 'B3|large|')).toBeNull();
    expect(decodeSpiceRecord('f3', 42)).toBeNull();
  });

  it('groups a stored cycle by sector, ignoring markers and damaged entries', () => {
    const view = spiceCycleView(
      NOW - 1,
      {
        a: encodeSpiceRecord(field('a', 'C4', 'large'), NOW - 10),
        b: encodeSpiceRecord(field('b', 'C4', 'small'), NOW - 10),
        c: encodeSpiceRecord(field('c', 'A1', 'medium'), NOW - 10),
        d: 'broken',
        '@last': String(NOW - 5),
      },
      NOW,
    );
    expect(view).toMatchObject({
      fields: 3,
      large: 1,
      current: false,
      lastRecordedAt: new Date(NOW - 5).toISOString(),
    });
    expect(view.sectors.map((entry) => entry.sector)).toEqual(['C4', 'A1']);
  });

  it('accepts only whole-millisecond cycle ids', () => {
    expect(parseSpiceCycleId(String(NOW))).toBe(NOW);
    for (const bad of [null, '', '12', '1e12', '-1700000000000', '17000000000000000'])
      expect(parseSpiceCycleId(bad)).toBeNull();
  });

  it('keeps recording into a running cycle whose end moved by a little, and starts a new one after a wipe', () => {
    const end = NOW + 3_600_000;
    expect(pickCycleId([end], end + 20 * 60_000, NOW)).toBe(end);
    expect(pickCycleId([end], end + 4 * 3_600_000, NOW)).toBe(end + 4 * 3_600_000);
    // The kept cycle has ended: a new one starts even when the end is close.
    expect(pickCycleId([NOW - 60_000], NOW + 60_000, NOW)).toBe(NOW + 60_000);
    expect(pickCycleId([], end + 12_345, NOW)).toBe(end);
  });
});

describe('spice history records without Redis (#123)', () => {
  it('records each field once with its first-seen time and keeps the current cycle plus eight', async () => {
    const at = (cycle: number) => NOW + cycle * 7 * 86_400_000;
    const end = (cycle: number) => new Date(at(cycle) + 3_600_000).toISOString();
    await recordSpiceFields([field('f1', 'B2', 'large')], end(0), at(0));
    await recordSpiceFields([field('f1', 'B2', 'large'), field('f2', 'B2', 'small')], end(0), at(0) + 300_000);
    const first = await readSpiceHistory(null, at(0));
    expect(first.cycles).toHaveLength(1);
    expect(first.cycles[0]).toMatchObject({ current: true });
    const cycle = await readSpiceHistory(first.cycles[0].id, at(0) + 300_000);
    expect(cycle.cycle).toMatchObject({ fields: 2, large: 1 });

    for (let index = 1; index <= 10; index += 1)
      await recordSpiceFields([field(`g${index}`, 'D5', 'medium')], end(index), at(index));
    const later = await readSpiceHistory(first.cycles[0].id, at(10));
    expect(later.cycles).toHaveLength(9);
    expect(later.cycles[0].current).toBe(true);
    expect(later.cycles.slice(1).every((entry) => !entry.current)).toBe(true);
    // The first cycle was trimmed: asking for it answers null, never another cycle.
    expect(later.cycle).toBeNull();
  });

  it('caps the fields kept per cycle', async () => {
    const many = Array.from({ length: SPICE_HISTORY_MAX_FIELDS + 5 }, (_, index) => field(`f${index}`, 'A1', 'small'));
    const result = await recordSpiceFields(many, null, NOW);
    expect((await readSpiceHistory(result.cycle, NOW)).cycle?.fields).toBe(SPICE_HISTORY_MAX_FIELDS);
  });

  it('records from the shared Deep Desert reading and skips readings without spice', async () => {
    mocks.world.mockResolvedValueOnce({ spice: null, nextCycleAt: null });
    expect(await recordSpiceFromWorld(NOW)).toEqual({ supported: 0, recorded: 0 });
    mocks.world.mockResolvedValueOnce({ spice: { count: 0, sectors: [], fields: [] }, nextCycleAt: null });
    expect(await recordSpiceFromWorld(NOW)).toEqual({ supported: 1, recorded: 0 });
    expect((await readSpiceHistory(null, NOW)).cycles).toEqual([]);
    mocks.world.mockResolvedValueOnce({
      spice: { count: 1, sectors: ['E5'], fields: [field('x', 'E5', 'large')] },
      nextCycleAt: null,
    });
    expect(await recordSpiceFromWorld(NOW)).toMatchObject({ supported: 1, recorded: 1 });
    expect(mocks.world).toHaveBeenCalledWith('DeepDesert');
  });
});

describe('spice pace estimate', () => {
  const at = (...minutes: number[]) => minutes.map((minute) => ({ firstSeen: 1_000_000 + minute * 60_000 }));

  it('uses the middle gap and leaves out what was already there', () => {
    expect(spicePace(at(0, 500, 530, 530, 570, 700))).toEqual({
      lastNewAt: 1_000_000 + 700 * 60_000,
      typicalMinutes: 40,
    });
  });

  it('stays silent with too few spawns', () => {
    expect(spicePace(at(0, 10, 20, 30))).toBeNull();
    expect(spicePace([])).toBeNull();
  });
});
