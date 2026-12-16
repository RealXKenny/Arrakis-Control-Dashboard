import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

/**
 * Who the live map player finder (#101) lets a viewer find. The Console roster lists every online player; the
 * finder must only ever return the viewer, guild-mates who share their position, or everyone for current staff.
 */

const mocks = vi.hoisted(() => ({
  linked: vi.fn(),
  request: vi.fn(),
  env: vi.fn(),
  level: vi.fn(),
  profile: vi.fn(),
  member: vi.fn(),
  command: vi.fn(),
  eval: vi.fn(),
  zremrangebyscore: vi.fn(),
}));
vi.mock('../../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: mocks.linked }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: mocks.env }));
vi.mock('../../../src/features/staff/server/levels', () => ({ effectiveStaffLevel: mocks.level }));
vi.mock('../../../src/features/portal/server/load', () => ({ loadPortalProfile: mocks.profile }));
vi.mock('../../../src/features/guilds/server/member-access', () => ({ requireGuildMember: mocks.member }));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({ command: mocks.command, eval: mocks.eval, zremrangebyscore: mocks.zremrangebyscore }),
}));
vi.mock('../../../src/lib/logger', () => ({ logger: { warn: vi.fn(), error: vi.fn() } }));

import { clearLivePlayerCache } from '../../../src/features/map/server/live-player';
import { loadPlayerFinder, setPositionSharing } from '../../../src/features/map/server/player-finder';
import { AppError } from '../../../src/lib/errors';

const session = { guildId: 'guild', user: { id: 'account' }, roleIds: [] } as DashboardSession;
const row = (id: number, name: string, map = 'HaggaBasin', online = 'Online') => ({
  id,
  name,
  type: 'player',
  map,
  online_status: online,
  x: id * 10,
  y: id * 20,
  z: 0,
  partition_id: 1,
  account_id: `secret-${id}`,
});
const roster = {
  capabilities: { players: true },
  rows: [
    row(6, 'Me'),
    row(7, 'Guild sharer'),
    row(8, 'Guild quiet'),
    row(9, 'Stranger'),
    row(10, 'Elsewhere', 'DeepDesert'),
    row(11, 'Offline sharer', 'HaggaBasin', 'Offline'),
  ],
};
const guildRoster = [{ player_id: 6 }, { pawnId: '7' }, { pawn_id: 8 }, { player_id: 11 }];

beforeEach(() => {
  clearLivePlayerCache();
  vi.resetAllMocks();
  mocks.env.mockReturnValue({ DUNE_API_URL: 'https://console.test', DISCORD_GUILD_ID: 'guild' });
  mocks.linked.mockResolvedValue({ linked: true, pawnId: 6, controllerId: 99 });
  mocks.level.mockResolvedValue('member');
  mocks.profile.mockResolvedValue({ status: 'ok', profile: { legacyCharacter: { guild: { id: 'g1', name: 'G' } } } });
  mocks.member.mockResolvedValue({ roster: guildRoster });
  mocks.request.mockResolvedValue(roster);
  mocks.zremrangebyscore.mockResolvedValue(0);
  const later = String(Date.now() + 60_000);
  // 7 and 11 share; 12 shares but left the guild.
  mocks.command.mockImplementation(async (args: unknown[]) =>
    args[0] === 'ZRANGE' ? ['7', later, '11', later, '12', later] : 1,
  );
});

describe('player finder access (#101)', () => {
  it('shows a guild member themself and online, sharing guild-mates on this map only', async () => {
    const view = await loadPlayerFinder(session, 'HaggaBasin');
    expect(view.scope).toBe('guild');
    expect(view.players.map((p) => p.name)).toEqual(['Me', 'Guild sharer']);
    expect(view.players[0]).toEqual({ id: '6', name: 'Me', x: 60, y: 120, self: true });
    expect(view.canShare).toBe(true);
    expect(view.sharingUntil).toBeNull();
    // Nothing but the five public fields leaves the server.
    expect(JSON.stringify(view)).not.toContain('secret');
    // The share of a pawn that left the guild is forgotten.
    expect(mocks.command).toHaveBeenCalledWith(['ZREM', 'arrakis:{guilds}:map-sharing:g1', '12']);
  });

  it('reports the viewer’s own share end time', async () => {
    const until = Date.now() + 3_600_000;
    mocks.command.mockImplementation(async (args: unknown[]) => (args[0] === 'ZRANGE' ? ['6', String(until)] : 1));
    expect((await loadPlayerFinder(session, 'HaggaBasin')).sharingUntil).toBe(new Date(until).toISOString());
  });

  it('shows only the viewer when they have no guild', async () => {
    mocks.profile.mockResolvedValue({ status: 'ok', profile: { legacyCharacter: {} } });
    const view = await loadPlayerFinder(session, 'HaggaBasin');
    expect(view.scope).toBe('self');
    expect(view.players.map((p) => p.name)).toEqual(['Me']);
    expect(view.canShare).toBe(false);
  });

  it('treats a guild the roster no longer lists the viewer in as no guild', async () => {
    mocks.member.mockRejectedValue(new AppError('no', 403, 'GUILD_MEMBER_REQUIRED', true));
    expect((await loadPlayerFinder(session, 'HaggaBasin')).players.map((p) => p.name)).toEqual(['Me']);
  });

  it('fails rather than silently showing fewer players when the guild cannot be verified', async () => {
    mocks.member.mockRejectedValue(new AppError('down', 503, 'GUILD_VERIFICATION_UNAVAILABLE', true));
    await expect(loadPlayerFinder(session, 'HaggaBasin')).rejects.toMatchObject({ statusCode: 503 });
  });

  it('shows staff every online player on the map, even unlinked', async () => {
    mocks.level.mockResolvedValue('moderator');
    mocks.linked.mockResolvedValue({ linked: false });
    const view = await loadPlayerFinder(session, 'HaggaBasin');
    expect(view.scope).toBe('staff');
    expect(view.players.map((p) => p.name)).toEqual(['Guild quiet', 'Guild sharer', 'Me', 'Stranger']);
    expect(view.players.every((p) => !p.self)).toBe(true);
  });

  it('finds nobody for an unlinked member', async () => {
    mocks.linked.mockResolvedValue({ linked: false });
    const view = await loadPlayerFinder(session, 'HaggaBasin');
    expect(view.scope).toBe('none');
    expect(view.players).toEqual([]);
  });

  it('refuses other Discord servers, insecure Console transport and rosters without positions', async () => {
    await expect(loadPlayerFinder({ ...session, guildId: 'other' }, 'HaggaBasin')).rejects.toMatchObject({
      statusCode: 503,
    });
    mocks.env.mockReturnValue({ DUNE_API_URL: 'http://remote.test', DISCORD_GUILD_ID: 'guild' });
    await expect(loadPlayerFinder(session, 'HaggaBasin')).rejects.toMatchObject({ statusCode: 503 });
    mocks.env.mockReturnValue({ DUNE_API_URL: 'https://console.test', DISCORD_GUILD_ID: 'guild' });
    mocks.request.mockResolvedValue({ capabilities: { players: false }, rows: [] });
    await expect(loadPlayerFinder(session, 'HaggaBasin')).rejects.toMatchObject({ statusCode: 503 });
    expect(mocks.request).toHaveBeenCalledTimes(1);
  });

  it('refuses the answer when the linked character changes during the read', async () => {
    mocks.linked.mockResolvedValueOnce({ linked: true, pawnId: 6 }).mockResolvedValue({ linked: true, pawnId: 7 });
    await expect(loadPlayerFinder(session, 'HaggaBasin')).rejects.toMatchObject({ statusCode: 409 });
  });
});

describe('position sharing switch (#101)', () => {
  it('stores the linked pawn for twelve hours and keeps the key alive as long as its longest share', async () => {
    const before = Date.now();
    const until = Date.parse((await setPositionSharing(session, true)) as string);
    expect(until - before).toBeGreaterThanOrEqual(12 * 3_600_000);
    expect(until - before).toBeLessThan(12 * 3_600_000 + 5_000);
    expect(mocks.eval).toHaveBeenCalledWith(
      expect.stringContaining('ZADD'),
      ['arrakis:{guilds}:map-sharing:g1'],
      [until, '6', until - 12 * 3_600_000, 12 * 3_600_000 + 60_000],
    );
  });

  it('removes the share when switched off', async () => {
    expect(await setPositionSharing(session, false)).toBeNull();
    expect(mocks.command).toHaveBeenCalledWith(['ZREM', 'arrakis:{guilds}:map-sharing:g1', '6']);
  });

  it('refuses unlinked members and members without a verified guild', async () => {
    mocks.linked.mockResolvedValue({ linked: false });
    await expect(setPositionSharing(session, true)).rejects.toMatchObject({ statusCode: 403 });
    mocks.linked.mockResolvedValue({ linked: true, pawnId: 6 });
    mocks.profile.mockResolvedValue({ status: 'ok', profile: { legacyCharacter: {} } });
    await expect(setPositionSharing(session, true)).rejects.toMatchObject({ statusCode: 403 });
    expect(mocks.eval).not.toHaveBeenCalled();
  });
});
