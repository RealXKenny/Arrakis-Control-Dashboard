import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { guildKeys } from '../../src/lib/redis/keys';

/** Live map guild position sharing (#101) against a real Redis (standalone or Cluster). */

const mocks = vi.hoisted(() => ({ linked: vi.fn(), request: vi.fn(), member: vi.fn() }));
vi.mock('../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: mocks.linked }));
vi.mock('../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../src/features/staff/server/levels', () => ({ effectiveStaffLevel: async () => 'member' }));
vi.mock('../../src/features/portal/server/load', () => ({
  loadPortalProfile: async () => ({ status: 'ok', profile: { legacyCharacter: { guild: { id: 'g1', name: 'G' } } } }),
}));
vi.mock('../../src/features/guilds/server/member-access', () => ({ requireGuildMember: mocks.member }));
vi.mock('../../src/config/env', async (original) => {
  const actual = await original<typeof import('../../src/config/env')>();
  return {
    ...actual,
    getServerEnv: () => ({ ...actual.getServerEnv(), DISCORD_GUILD_ID: 'guild', DUNE_API_URL: 'https://console.test' }),
  };
});

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let finder: typeof import('../../src/features/map/server/player-finder');
const session = { guildId: 'guild', user: { id: 'account' }, roleIds: [] } as never;
const row = (id: number, name: string) => ({
  id,
  name,
  type: 'player',
  map: 'HaggaBasin',
  online_status: 'Online',
  x: 1,
  y: 2,
  z: 0,
  partition_id: 1,
});

beforeAll(async () => {
  direct = connectDirect(target);
  finder = await import('../../src/features/map/server/player-finder');
});
beforeEach(async () => {
  await direct.flushdb();
  vi.clearAllMocks();
  (await import('../../src/features/map/server/live-player')).clearLivePlayerCache();
  mocks.linked.mockResolvedValue({ linked: true, pawnId: 6, controllerId: 60 });
  mocks.member.mockResolvedValue({ roster: [{ player_id: 6 }, { player_id: 7 }] });
  mocks.request.mockResolvedValue({ capabilities: { players: true }, rows: [row(6, 'Me'), row(7, 'Mate')] });
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('live map guild position sharing (#101)', () => {
  it('shares for twelve hours with a key that expires after the last share, and stops on request', async () => {
    const until = Date.parse((await finder.setPositionSharing(session, true)) as string);
    const key = guildKeys.mapSharing('g1');
    expect(Number(await direct.zscore(key, '6'))).toBe(until);
    const ttl = await direct.pttl(key);
    expect(ttl).toBeGreaterThan(12 * 3_600_000);
    expect(ttl).toBeLessThanOrEqual(12 * 3_600_000 + 60_000);
    expect((await finder.loadPlayerFinder(session, 'HaggaBasin')).sharingUntil).toBe(new Date(until).toISOString());

    expect(await finder.setPositionSharing(session, false)).toBeNull();
    expect(await direct.zscore(key, '6')).toBeNull();
  });

  it('shows a guild-mate only while their share is current and they are still on the roster', async () => {
    const key = guildKeys.mapSharing('g1');
    await direct.zadd(key, Date.now() + 60_000, '7');
    expect((await finder.loadPlayerFinder(session, 'HaggaBasin')).players.map((p) => p.name)).toEqual(['Me', 'Mate']);

    // Expired: pruned on read and no longer findable.
    await direct.zadd(key, Date.now() - 1, '7');
    expect((await finder.loadPlayerFinder(session, 'HaggaBasin')).players.map((p) => p.name)).toEqual(['Me']);
    expect(await direct.zscore(key, '7')).toBeNull();

    // Left the guild: not findable, and the stale share is forgotten.
    await direct.zadd(key, Date.now() + 60_000, '7');
    mocks.member.mockResolvedValue({ roster: [{ player_id: 6 }] });
    expect((await finder.loadPlayerFinder(session, 'HaggaBasin')).players.map((p) => p.name)).toEqual(['Me']);
    await expect.poll(() => direct.zscore(key, '7')).toBeNull();
  });

  it('is deleted when the guild disbands', async () => {
    await finder.setPositionSharing(session, true);
    const { removeGuildStorage } = await import('../../src/features/guilds/server/membership');
    await removeGuildStorage('g1');
    expect(await direct.exists(guildKeys.mapSharing('g1'))).toBe(0);
  });
});
