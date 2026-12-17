import { beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({ BANK_ENABLED: true, LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => env }));
vi.mock('../../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: vi.fn() }));
vi.mock('../../../src/features/player/server/handler', () => ({ guildOfCharacter: vi.fn() }));
vi.mock('../../../src/features/guilds/server/member-access', () => ({ requireGuildMember: vi.fn() }));
vi.mock('../../../src/features/solaris/server/prizes', () => ({ onlineCharacters: vi.fn() }));
vi.mock('../../../src/features/bank/server/guild-store', () => ({ readGuildVault: vi.fn() }));
vi.mock('../../../src/features/guilds/server/operations-store', () => ({ readGuildOperations: vi.fn() }));
vi.mock('../../../src/features/guild-wars/server/war', () => ({ loadGuildWarWeek: vi.fn(), warStandings: vi.fn() }));

import { AppError } from '../../../src/lib/errors';
import { getLinkedPlayer } from '../../../src/features/player/server/linked-player';
import { guildOfCharacter } from '../../../src/features/player/server/handler';
import { requireGuildMember } from '../../../src/features/guilds/server/member-access';
import { onlineCharacters } from '../../../src/features/solaris/server/prizes';
import { readGuildVault } from '../../../src/features/bank/server/guild-store';
import { readGuildOperations } from '../../../src/features/guilds/server/operations-store';
import { loadGuildWarWeek, warStandings } from '../../../src/features/guild-wars/server/war';
import { guildOverviewFor, resetGuildOverviewForTests } from '../../../src/features/guilds/server/overview';

const NOW = Date.parse('2026-12-10T12:00:00Z');
const member = { userId: '100000000000000001', guildId: '200000000000000001', username: 'muaddib', roleIds: [] };
const roster = [
  { player_id: '11', character_name: 'Paul' },
  { player_id: '12', character_name: 'Chani' },
  { player_id: '13', character_name: 'Stilgar' },
];
const operation = (title: string, startsAt: string, status = 'scheduled') => ({
  title,
  kind: 'spice-run',
  status,
  startsAt,
  signups: [{}, {}],
  roles: [
    { role: 'harvester', capacity: 4 },
    { role: 'escort', capacity: 2 },
  ],
});

describe('guild overview for /guild (#69)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetGuildOverviewForTests();
    env.BANK_ENABLED = true;
    vi.mocked(getLinkedPlayer).mockResolvedValue({ linked: true, pawnId: 11, controllerId: 99, characterName: 'Paul' });
    vi.mocked(guildOfCharacter).mockResolvedValue({ id: '7', name: 'Sand Walkers', faction: 'Atreides' });
    vi.mocked(requireGuildMember).mockResolvedValue({ roster } as never);
    vi.mocked(onlineCharacters).mockResolvedValue({ online: new Set(['11', '13', '500']), offline: new Set() });
    vi.mocked(readGuildVault).mockResolvedValue({ solaris: '1250000', solarisReserved: '0', lots: [{}, {}] } as never);
    vi.mocked(readGuildOperations).mockResolvedValue([
      operation('Past run', '2026-12-09T12:00:00Z'),
      operation('Cancelled', '2026-12-11T12:00:00Z', 'cancelled'),
      operation('Spice run', '2026-12-11T18:00:00Z'),
    ] as never);
    vi.mocked(loadGuildWarWeek).mockResolvedValue({} as never);
    vi.mocked(warStandings).mockReturnValue([
      { guildId: '3', kills: 50, deaths: 10 },
      { guildId: '7', kills: 41, deaths: 30 },
    ] as never);
  });

  it('combines online members, the bank, upcoming operations and the war standing for a verified member', async () => {
    const view = await guildOverviewFor(member, NOW);
    expect(guildOfCharacter).toHaveBeenCalledWith(['11', '99'], 'Paul');
    expect(requireGuildMember).toHaveBeenCalledWith(
      expect.objectContaining({ user: { id: member.userId, username: 'muaddib' } }),
      '7',
    );
    expect(view).toEqual({
      guild: { id: '7', name: 'Sand Walkers', faction: 'Atreides', members: 3 },
      online: { count: 2, names: ['Paul', 'Stilgar'] },
      bank: { solaris: '1250000', items: 2 },
      bankOpen: true,
      operations: [
        { title: 'Spice run', kind: 'spice-run', startsAt: Date.parse('2026-12-11T18:00:00Z'), signedUp: 2, seats: 6 },
      ],
      war: { rank: 2, guilds: 2, kills: 41, deaths: 30, weekEndsAt: expect.any(Number) },
    });
  });

  it('answers no guild for a guildless member or one the live roster no longer lists', async () => {
    vi.mocked(guildOfCharacter).mockResolvedValueOnce(null);
    expect((await guildOverviewFor(member, NOW)).guild).toBeNull();
    vi.mocked(requireGuildMember).mockRejectedValueOnce(new AppError('no', 403, 'GUILD_MEMBER_REQUIRED', true));
    const view = await guildOverviewFor(member, NOW);
    expect(view).toMatchObject({ guild: null, bank: null, operations: [] });
    expect(readGuildVault).not.toHaveBeenCalled();
  });

  it('refuses unlinked members and reports an unreadable link or index as unavailable', async () => {
    vi.mocked(getLinkedPlayer).mockResolvedValueOnce({ linked: false });
    await expect(guildOverviewFor(member, NOW)).rejects.toMatchObject({ code: 'NOT_LINKED', statusCode: 409 });
    vi.mocked(getLinkedPlayer).mockRejectedValueOnce(new Error('adapter down'));
    await expect(guildOverviewFor(member, NOW)).rejects.toMatchObject({ statusCode: 503 });
    vi.mocked(guildOfCharacter).mockRejectedValueOnce(new Error('Console down'));
    await expect(guildOverviewFor(member, NOW)).rejects.toMatchObject({ statusCode: 503 });
  });

  it('keeps answering when one section cannot be read, and skips the bank while it is closed', async () => {
    vi.mocked(onlineCharacters).mockRejectedValueOnce(new Error('too many'));
    vi.mocked(readGuildOperations).mockRejectedValueOnce(new Error('redis'));
    vi.mocked(loadGuildWarWeek).mockResolvedValueOnce(null);
    env.BANK_ENABLED = false;
    const view = await guildOverviewFor(member, NOW);
    expect(view).toMatchObject({ online: null, bank: null, bankOpen: false, operations: [], war: null });
    expect(readGuildVault).not.toHaveBeenCalled();
    expect(view.guild?.name).toBe('Sand Walkers');
  });

  it('shares one online reading for a minute', async () => {
    await guildOverviewFor(member, NOW);
    await guildOverviewFor(member, NOW + 30_000);
    expect(onlineCharacters).toHaveBeenCalledTimes(1);
    await guildOverviewFor(member, NOW + 61_000);
    expect(onlineCharacters).toHaveBeenCalledTimes(2);
  });
});
