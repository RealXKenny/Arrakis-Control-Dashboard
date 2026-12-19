import { describe, expect, it } from 'vitest';
import {
  combineNodes,
  dayBefore,
  formatBytes,
  growthReport,
  keyGroup,
  nextAlertState,
  parseNodeMemory,
  type MemoryReading,
} from '../../../src/features/server-status/redis-memory';

const reading = (percent: number | null, at = 1_000): MemoryReading => ({
  checkedAt: at,
  usedBytes: percent ?? 0,
  limitBytes: percent === null ? null : 100,
  limitSource: percent === null ? null : 'maxmemory',
  percent,
  nodes: 1,
});
const off = { alerting: false, since: null, peakPercent: null };

describe('Redis memory readings (#158)', () => {
  it('uses maxmemory, falls back to machine memory, and refuses replies without used_memory', () => {
    expect(parseNodeMemory('used_memory:800\r\nmaxmemory:1000\r\ntotal_system_memory:9000\r\n')).toEqual({
      usedBytes: 800,
      limitBytes: 1000,
      limitSource: 'maxmemory',
    });
    expect(parseNodeMemory('used_memory:800\r\nmaxmemory:0\r\ntotal_system_memory:4000\r\n')).toEqual({
      usedBytes: 800,
      limitBytes: 4000,
      limitSource: 'system',
    });
    expect(parseNodeMemory('used_memory:800\r\nmaxmemory:0\r\n')).toEqual({
      usedBytes: 800,
      limitBytes: null,
      limitSource: null,
    });
    expect(parseNodeMemory('used_memory_human:1M\r\n')).toBeNull();
  });

  it('judges a Cluster by its fullest node, not the average', () => {
    const combined = combineNodes(
      [
        { usedBytes: 10, limitBytes: 100, limitSource: 'maxmemory' },
        { usedBytes: 85, limitBytes: 100, limitSource: 'maxmemory' },
        { usedBytes: 20, limitBytes: 100, limitSource: 'maxmemory' },
      ],
      5,
    );
    expect(combined).toMatchObject({ usedBytes: 115, limitBytes: 300, percent: 85, nodes: 3, checkedAt: 5 });
    expect(combineNodes([], 5)).toBeNull();
    expect(combineNodes([{ usedBytes: 5, limitBytes: null, limitSource: null }], 5)).toMatchObject({
      percent: null,
      limitBytes: null,
    });
  });

  it('turns the alert on at 80%, keeps it between 75% and 80%, and clears it below 75%', () => {
    expect(nextAlertState(off, reading(79))).toBe(off);
    const on = nextAlertState(off, reading(80, 2_000));
    expect(on).toEqual({ alerting: true, since: 2_000, peakPercent: 80 });
    const higher = nextAlertState(on, reading(91, 3_000));
    expect(higher).toEqual({ alerting: true, since: 2_000, peakPercent: 91 });
    expect(nextAlertState(higher, reading(76))).toMatchObject({ alerting: true, peakPercent: 91 });
    expect(nextAlertState(higher, reading(74))).toEqual(off);
    // No limit known: nothing to judge, the state stays as it was.
    expect(nextAlertState(higher, reading(null))).toBe(higher);
  });
});

describe('key groups and the weekly growth report (#158)', () => {
  it('replaces ids with * and drops hash-tag braces so groups name no member', () => {
    expect(keyGroup('arrakis:{bank:301914254000000001}:vault')).toBe('arrakis:bank:*:vault');
    expect(keyGroup('arrakis:{bank-auctions}:auction:au_0123456789abcdef0123456789abcdef')).toBe(
      'arrakis:bank-auctions:auction:*',
    );
    expect(keyGroup('arrakis:cache:v1:solaris:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08')).toBe(
      'arrakis:cache:v1:solaris:*',
    );
    expect(keyGroup('arrakis:{redis-memory}:snapshot:2027-03-08')).toBe('arrakis:redis-memory:snapshot:*');
    expect(keyGroup('arrakis:status:v1:day:2027-03-08')).toBe('arrakis:status:v1:day:*');
    expect(keyGroup('arrakis:session:123:456:789')).toBe('arrakis:session:*');
    expect(keyGroup('arrakis:notification-preferences-store:a:b:c:d')).toBe(
      'arrakis:notification-preferences-store:a:b:c',
    );
    expect(keyGroup('sess:550e8400-e29b-41d4-a716-446655440000')).toBe('sess:*');
  });

  it('names the five groups that grew the most and leaves out ones that shrank', () => {
    const group = (name: string, bytes: number, keys = 1) => ({ group: name, bytes, keys });
    const report = growthReport(
      {
        day: '2027-03-01',
        partial: false,
        groups: [group('a', 100), group('b', 100), group('c', 500), group('d', 10), group('e', 10), group('f', 10)],
      },
      {
        day: '2027-03-08',
        partial: true,
        groups: [
          group('a', 400, 3),
          group('b', 150),
          group('c', 200),
          group('d', 20),
          group('e', 30),
          group('f', 40),
          group('new', 1_000, 7),
        ],
      },
      9,
    );
    expect(report.top.map((entry) => entry.group)).toEqual(['new', 'a', 'b', 'f', 'e']);
    expect(report.top[0]).toEqual({
      group: 'new',
      bytes: 1_000,
      previousBytes: 0,
      keys: 7,
      previousKeys: 0,
      growthBytes: 1_000,
    });
    expect(report).toMatchObject({
      fromDay: '2027-03-01',
      toDay: '2027-03-08',
      totalBytes: 1_840,
      previousTotalBytes: 730,
      partial: true,
      generatedAt: 9,
    });
    expect(
      growthReport(
        { day: 'x', partial: false, groups: [group('a', 5)] },
        { day: 'y', partial: false, groups: [group('a', 5)] },
        1,
      ).top,
    ).toEqual([]);
  });

  it('counts UTC days back and formats sizes', () => {
    expect(dayBefore('2027-03-08', 7)).toBe('2027-03-01');
    expect(dayBefore('2027-03-01', -7)).toBe('2027-03-08');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1_536)).toBe('1.5 KB');
    expect(formatBytes(300 * 1024 * 1024)).toBe('300 MB');
    expect(formatBytes(-2048)).toBe('-2.0 KB');
  });
});
