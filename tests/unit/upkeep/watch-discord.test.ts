import { beforeEach, describe, expect, it, vi } from 'vitest';

/** A tiny in-memory Redis covering the commands the upkeep watch sends. */
const store = vi.hoisted(() => {
  const hashes = new Map<string, Map<string, string>>();
  const zsets = new Map<string, Map<string, number>>();
  const strings = new Map<string, string>();
  const hash = (key: string) => hashes.get(key) ?? hashes.set(key, new Map()).get(key)!;
  const zset = (key: string) => zsets.get(key) ?? zsets.set(key, new Map()).get(key)!;
  async function command(args: Array<string | number>): Promise<unknown> {
    const [name, key, ...rest] = args.map(String);
    switch (name) {
      case 'HGET':
        return hash(key).get(rest[0]) ?? null;
      case 'HSET':
        for (let i = 0; i + 1 < rest.length; i += 2) hash(key).set(rest[i], rest[i + 1]);
        return 1;
      case 'HDEL':
        return hash(key).delete(rest[0]) ? 1 : 0;
      case 'HGETALL':
        return [...hash(key)].flat();
      case 'DEL':
        hashes.delete(key);
        strings.delete(key);
        return 1;
      case 'EXPIRE':
        return 1;
      case 'SET':
        strings.set(key, rest[0]);
        return 'OK';
      case 'GET':
        return strings.get(key) ?? null;
      case 'ZADD': {
        const flag = ['NX', 'LT'].includes(rest[0]) ? rest.shift() : null;
        const [score, member] = [Number(rest[0]), rest[1]];
        const old = zset(key).get(member);
        if (flag === 'NX' && old !== undefined) return 0;
        if (flag === 'LT' && old !== undefined && old <= score) return 0;
        zset(key).set(member, score);
        return 1;
      }
      case 'ZREM':
        return zset(key).delete(rest[0]) ? 1 : 0;
      case 'ZRANGEBYSCORE': {
        const max = Number(rest[1]);
        return [...zset(key)]
          .filter(([, score]) => score <= max)
          .sort((a, b) => a[1] - b[1])
          .slice(0, Number(rest[4]))
          .map(([member]) => member);
      }
      default:
        throw new Error(`Unsupported command ${name}`);
    }
  }
  return { hashes, zsets, strings, client: { command } };
});

vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dash.example' }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => store.client }));
vi.mock('../../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: vi.fn() }));
vi.mock('../../../src/features/player/server/handler', () => ({ loadPlayerBases: vi.fn(async () => ({})) }));
vi.mock('../../../src/features/portal/view-model', () => ({ buildPortalProfile: vi.fn(() => ({})) }));
vi.mock('../../../src/features/upkeep/server/care-bases', () => ({
  careBases: vi.fn(() => ({
    bases: [{ id: '11', name: 'Home', owned: true, water: { percent: 5, text: '' }, generatorSeconds: 72 * 3600 }],
    limited: false,
    unsupported: 0,
  })),
}));
// No saved plan: the watch falls back to the default alert levels.
vi.mock('../../../src/features/upkeep/server/store', () => ({
  readUpkeep: vi.fn(async () => {
    throw new Error('no record');
  }),
}));
vi.mock('../../../src/features/upkeep/server/water-samples', () => ({ recordWaterSample: vi.fn(async () => true) }));

import { getLinkedPlayer } from '../../../src/features/player/server/linked-player';
import {
  readUpkeepAlerts,
  runUpkeepWatch,
  setDiscordUpkeepAlerts,
  setUpkeepDm,
  upkeepAlertFeed,
} from '../../../src/features/upkeep/server/watch';

const NOW = Date.parse('2026-12-08T12:00:00Z');
const DAY = 86_400_000;
const USER = '123456789012345678';
const member = { userId: USER, guildId: '223456789012345678', username: 'muaddib', roleIds: [] };
const stored = () => JSON.parse(store.hashes.get('arrakis:upkeep-watch:v1:members')?.get(USER) ?? 'null');

beforeEach(() => {
  store.hashes.clear();
  store.zsets.clear();
  store.strings.clear();
  vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: true, pawnId: 7, controllerId: 8 } as never);
});

describe('Discord opt-in for low-upkeep DMs', () => {
  it('is off for a member who never enrolled, and on after opting in from Discord', async () => {
    expect(await readUpkeepAlerts(USER)).toBe(false);
    expect(await setDiscordUpkeepAlerts(member, true, NOW)).toBe(true);
    expect(await readUpkeepAlerts(USER)).toBe(true);
    expect(stored()).toMatchObject({ dm: true, discord: true, seenAt: NOW });
  });

  it('checks the member at the next run and queues their DM', async () => {
    await setDiscordUpkeepAlerts(member, true, NOW);
    const run = await runUpkeepWatch(NOW + 60_000);
    expect(run).toMatchObject({ checked: 1, alerts: 1 });
    const feed = await upkeepAlertFeed(NOW + 60_000);
    expect(feed).toHaveLength(1);
    expect(feed[0]).toMatchObject({ recipients: [USER], upkeep: { resource: 'water', base: 'Home' } });
  });

  it('does not lapse after 30 days without a dashboard visit', async () => {
    await setDiscordUpkeepAlerts(member, true, NOW);
    const later = NOW + 40 * DAY;
    store.zsets.get('arrakis:upkeep-watch:v1:due')!.set(USER, later);
    expect(await runUpkeepWatch(later)).toMatchObject({ checked: 1, dropped: 0 });
    expect(stored()).toMatchObject({ discord: true, dm: true });
  });

  it('ends when a check finds no linked character, and the member then lapses as before', async () => {
    await setDiscordUpkeepAlerts(member, true, NOW);
    vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: false } as never);
    await runUpkeepWatch(NOW + 60_000);
    expect(stored()).toMatchObject({ discord: false });
    const later = NOW + 40 * DAY;
    store.zsets.get('arrakis:upkeep-watch:v1:due')!.set(USER, later);
    expect(await runUpkeepWatch(later)).toMatchObject({ dropped: 1 });
    expect(stored()).toBeNull();
  });

  it('turning off from Discord stops the DMs and drops queued ones', async () => {
    await setDiscordUpkeepAlerts(member, true, NOW);
    await runUpkeepWatch(NOW + 60_000);
    expect(await setDiscordUpkeepAlerts(member, false, NOW + 120_000)).toBe(true);
    expect(await readUpkeepAlerts(USER)).toBe(false);
    expect(stored()).toMatchObject({ dm: false, discord: false });
    expect(await upkeepAlertFeed(NOW + 120_000)).toEqual([]);
  });

  it('turning off on the Upkeep page also ends the Discord enrolment', async () => {
    await setDiscordUpkeepAlerts(member, true, NOW);
    const session = { user: { id: USER, username: 'muaddib' }, guildId: member.guildId, roleIds: [] } as never;
    expect(await setUpkeepDm(session, false)).toBe(true);
    expect(stored()).toMatchObject({ dm: false, discord: false });
  });

  it('keeps an earlier dashboard visit time and does not delay an earlier check', async () => {
    await setDiscordUpkeepAlerts(member, true, NOW);
    await setDiscordUpkeepAlerts(member, true, NOW + DAY);
    expect(stored().seenAt).toBe(NOW);
    expect(store.zsets.get('arrakis:upkeep-watch:v1:due')!.get(USER)).toBe(NOW);
  });
});
