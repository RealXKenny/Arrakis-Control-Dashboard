import { beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({ ADVENT_CALENDAR: true, APP_URL: 'https://dashboard.example.com' }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test', ...env }) }));

import {
  lastDoorReminderFeed,
  lastDoorReminderOn,
  lastDoorWindow,
  recordOpener,
  resetLastDoorForTests,
  setLastDoorReminder,
} from '../../../src/features/advent/server/last-door';

const NOON_DEC_24 = Date.parse('2026-12-24T17:00:00Z'); // 12:00 PM Eastern
const A = '100000000000000001';
const B = '100000000000000002';

describe('last advent door reminder', () => {
  beforeEach(() => {
    resetLastDoorForTests();
    env.ADVENT_CALENDAR = true;
  });

  it('runs only on December 24 from noon Eastern until the last door opens', () => {
    expect(lastDoorWindow(NOON_DEC_24 - 60_000)).toBeNull();
    expect(lastDoorWindow(NOON_DEC_24)?.until).toBe(Date.parse('2026-12-25T05:00:00Z'));
    expect(lastDoorWindow(Date.parse('2026-12-25T04:59:00Z'))).not.toBeNull();
    expect(lastDoorWindow(Date.parse('2026-12-25T05:00:00Z'))).toBeNull();
    expect(lastDoorWindow(Date.parse('2026-12-23T20:00:00Z'))).toBeNull();
  });

  it('reminds every member who opened a door, once each by id, and skips members who opted out', async () => {
    await recordOpener(2026, A);
    await recordOpener(2026, B);
    await recordOpener(2026, A);
    await setLastDoorReminder(B, false);
    expect(await lastDoorReminderOn(B)).toBe(false);
    const items = await lastDoorReminderFeed(NOON_DEC_24);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: `advent:2026:last-door:${A}`,
      kind: 'advent-last-door',
      delivery: { mode: 'dm', channelId: null },
      recipients: [A],
      url: 'https://dashboard.example.com/advent',
      advent: { opensAt: '2026-12-25T05:00:00.000Z' },
    });
    await setLastDoorReminder(B, true);
    expect((await lastDoorReminderFeed(NOON_DEC_24)).map((item) => item.recipients[0])).toEqual([A, B]);
  });

  it('sends nothing outside the window, to members who opened no door, or with the calendar off', async () => {
    expect(await lastDoorReminderFeed(NOON_DEC_24)).toEqual([]);
    await recordOpener(2026, A);
    expect(await lastDoorReminderFeed(Date.parse('2026-12-23T17:00:00Z'))).toEqual([]);
    env.ADVENT_CALENDAR = false;
    expect(await lastDoorReminderFeed(NOON_DEC_24)).toEqual([]);
  });

  it('hands out a rotating share of at most 200 members per read', async () => {
    for (let index = 0; index < 250; index += 1) await recordOpener(2026, String(100000000000000000n + BigInt(index)));
    const first = await lastDoorReminderFeed(NOON_DEC_24);
    const next = await lastDoorReminderFeed(NOON_DEC_24 + 60_000);
    expect(first).toHaveLength(200);
    expect(new Set([...first, ...next].map((item) => item.id)).size).toBe(250);
  });
});
