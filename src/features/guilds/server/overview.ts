import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import type { DashboardSession } from '../../auth/server/session-store';
import { readGuildVault } from '../../bank/server/guild-store';
import { loadGuildWarWeek, warStandings } from '../../guild-wars/server/war';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { guildOfCharacter } from '../../player/server/handler';
import { onlineCharacters } from '../../solaris/server/prizes';
import { weekId, weekStart, WEEK_MS } from '../../solaris/server/weekly';
import { guildMemberName } from '../member-identity';
import { requireGuildMember } from './member-access';
import { readGuildOperations } from './operations-store';

/**
 * A member's guild at a glance for the bot's `/guild` (#69): who is online, the guild bank balance, the next guild
 * operations and this week's guild wars standing. Everything comes from the dashboard's own readings, so Discord and
 * the Guild page agree.
 *
 * The bot names only the Discord member who ran the command. Their character comes from a fresh Discord adapter link
 * check and their guild from the shared roster index, then membership is verified against the live roster
 * (`requireGuildMember`) before anything guild-private (online names, the bank, operations) is read. Each section is
 * read on its own: a section that cannot be read is `null` and the rest still answers.
 */
export type GuildOverviewMember = { userId: string; guildId: string; username: string; roleIds: string[] };

export type GuildOverview = {
  guild: { id: string; name: string; faction: string | null; members: number } | null;
  online: { count: number; names: string[] } | null;
  bank: { solaris: string; items: number } | null;
  bankOpen: boolean;
  operations: Array<{ title: string; kind: string; startsAt: number; signedUp: number; seats: number }>;
  war: { rank: number | null; guilds: number; kills: number; deaths: number; weekEndsAt: number } | null;
};

/** Names of online guild members shown in Discord; the count covers everyone. */
export const ONLINE_NAMES = 10;
/** Upcoming operations shown in Discord. */
export const OPERATIONS_SHOWN = 3;
/** The online list is shared for a minute, so many `/guild` calls cost one Console read. */
const ONLINE_CACHE_MS = 60_000;
const ID = /^[a-zA-Z0-9_-]{1,128}$/;

let onlineCache: { at: number; ids: Promise<Set<string>> } | null = null;

function onlineIds(now: number): Promise<Set<string>> {
  if (!onlineCache || now - onlineCache.at >= ONLINE_CACHE_MS) {
    const ids = onlineCharacters().then((reading) => reading.online);
    onlineCache = { at: now, ids };
    // A failed read is not kept: the next call tries again.
    ids.catch(() => {
      if (onlineCache?.ids === ids) onlineCache = null;
    });
  }
  return onlineCache.ids;
}

export function resetGuildOverviewForTests() {
  onlineCache = null;
}

const rowIds = (row: Record<string, unknown>) =>
  [row.player_id, row.playerId, row.pawnId, row.pawn_id, row.controllerId, row.controller_id, row.actor_id]
    .filter(
      (id) => (typeof id === 'string' || (typeof id === 'number' && Number.isSafeInteger(id))) && ID.test(String(id)),
    )
    .map(String);

async function settle<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch {
    return null;
  }
}

/**
 * The member's guild overview. Throws `NOT_LINKED` (409) for a member without a linked character and an exposed 503
 * when the link or the guild index cannot be read; a member without a guild gets `guild: null`.
 */
export async function guildOverviewFor(member: GuildOverviewMember, now = Date.now()): Promise<GuildOverview> {
  const actor = {
    guildId: member.guildId,
    channelId: 'discord',
    userId: member.userId,
    username: member.username,
    roleIds: member.roleIds,
    interactionId: `guild-overview-${now}`,
    commandName: 'guild',
  };
  const player = await getLinkedPlayer(actor, { timeout: 5000 }).catch(() => {
    throw new AppError('Your linked character could not be checked. Try again shortly.', 503, 'UNAVAILABLE', true);
  });
  if (!player.linked) throw new AppError('Link your character to see your guild.', 409, 'NOT_LINKED', true);
  const ids = [player.pawnId, player.controllerId].filter((id) => id != null).map(String);
  const found = await guildOfCharacter(ids, player.characterName ?? null).catch(() => {
    throw new AppError('Guild data is unreachable right now. Try again shortly.', 503, 'UNAVAILABLE', true);
  });
  const bankOpen = getServerEnv().BANK_ENABLED === true;
  const none: GuildOverview = { guild: null, online: null, bank: null, bankOpen, operations: [], war: null };
  if (!found) return none;

  // The same verification the Guild page uses; only the session fields it reads are filled in.
  const session = {
    user: { id: member.userId, username: member.username },
    guildId: member.guildId,
    roleIds: member.roleIds,
    expiresAt: now + 60_000,
  } satisfies DashboardSession;
  let roster: Record<string, unknown>[];
  try {
    roster = (await requireGuildMember(session, found.id)).roster;
  } catch (error) {
    // The index can lag behind a member who just left: the live roster decides.
    if (error instanceof AppError && error.statusCode === 403) return none;
    throw error;
  }

  const start = weekStart(now);
  const [online, vault, operations, week] = await Promise.all([
    settle(() => onlineIds(now)),
    bankOpen ? settle(() => readGuildVault(found.id)) : Promise.resolve(null),
    settle(() => readGuildOperations(found.id)),
    settle(() => loadGuildWarWeek(weekId(start))),
  ]);

  const onlineRows = online ? roster.filter((row) => rowIds(row).some((id) => online.has(id))) : [];
  const standings = week && !week.unsupported ? warStandings(week) : null;
  const place = standings ? standings.findIndex((row) => row.guildId === found.id) : -1;
  return {
    guild: { id: found.id, name: found.name, faction: found.faction, members: roster.length },
    online: online
      ? {
          count: onlineRows.length,
          names: onlineRows
            .map(guildMemberName)
            .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
            .slice(0, ONLINE_NAMES),
        }
      : null,
    bank: vault ? { solaris: vault.solaris, items: vault.lots.length } : null,
    bankOpen,
    operations: (operations ?? [])
      .filter((operation) => operation.status === 'scheduled' && Date.parse(operation.startsAt) > now)
      .slice(0, OPERATIONS_SHOWN)
      .map((operation) => ({
        title: operation.title,
        kind: operation.kind,
        startsAt: Date.parse(operation.startsAt),
        signedUp: operation.signups.length,
        seats: operation.roles.reduce((sum, slot) => sum + slot.capacity, 0),
      })),
    war: standings
      ? {
          rank: place >= 0 ? place + 1 : null,
          guilds: standings.length,
          kills: place >= 0 ? standings[place]!.kills : 0,
          deaths: place >= 0 ? standings[place]!.deaths : 0,
          weekEndsAt: start + WEEK_MS,
        }
      : null,
  };
}
