import '../../../lib/assert-server';
import { summarizeCustomizations, summarizeResearch } from '../collections';
import { record } from '../../../lib/value';
import { getLinkedPlayer } from './linked-player';
import { getDuneClient } from '../../../server/integrations/dune';
import { NextResponse } from '../../../server/pages-api';
import { cookies } from '../../../server/cookies';
import { getBaseId, normalizeBaseStorage, normalizeBaseWater } from './helpers';
import { logger } from '../../../lib/logger';
import { getServerEnv } from '../../../config/env';
import { ReadCache } from '../../../lib/cache/read-cache';
import { saveSession, type DashboardSession } from '../../auth/server/session-store';
import { getSession } from '../../auth/server/session';
import { discordAvatar } from './avatar';
import { guildMemberId } from '../../guilds/member-identity';

const CONTROLLER_ID = /^[1-9]\d{0,18}$/;

/**
 * Deadlines for the profile fan-out. The transport default (20s, three tries) let one slow Console read hold a portal
 * page for a minute. Core sections get 10s and the usual retry; optional ones get one 8s try and are left out if late.
 */
const CORE_READ = { timeoutMs: 10_000 } as const;
const OPTIONAL_READ = { timeoutMs: 8_000, retryRead: false } as const;
const OPTIONAL_SECTIONS = new Set([
  'intel',
  'journey',
  'customizations',
  'research-items',
  'processed-ice',
  'solaris-coin',
]);

/**
 * Character stats that are not one `/api/players/{id}/<view>` read: dungeon runs (only the total is kept, not the
 * 500-run list), PvP combat from the Console's recorded history (`/api/players/combat`, this character only) and total
 * playtime (a column of the player directory). Each one is optional: a failed or unsupported read is left out.
 */
export async function loadExtraStats(
  playerId: string,
  controllerId: unknown,
  characterName: unknown,
  duneClient: { request: (method: string, route: string, options?: Record<string, unknown>) => Promise<unknown> },
): Promise<Record<string, unknown>> {
  const controller = controllerId == null ? '' : String(controllerId);
  const name = typeof characterName === 'string' ? characterName.trim().slice(0, 64) : '';
  const quiet = async (work: () => Promise<unknown>, endpoint: string) => {
    try {
      return await work();
    } catch (error) {
      logger.debug('Optional character stat unavailable', { endpoint, error });
      return null;
    }
  };
  const [dungeons, combat, directory] = await Promise.all([
    quiet(
      () => duneClient.request('GET', `/api/players/${encodeURIComponent(playerId)}/dungeons`, OPTIONAL_READ),
      'dungeons',
    ),
    CONTROLLER_ID.test(controller)
      ? quiet(
          () =>
            duneClient.request('GET', '/api/players/combat', {
              ...OPTIONAL_READ,
              query: { controllerId: controller, leaderboardLimit: 10, killsLimit: 10 },
            }),
          'combat',
        )
      : null,
    name
      ? quiet(
          () =>
            duneClient.request('GET', '/api/players', { ...OPTIONAL_READ, query: { q: name, page: 0, pageSize: 20 } }),
          'players',
        )
      : null,
  ]);
  const runs = record(dungeons);
  const fight = record(combat);
  const mine = Array.isArray(fight.leaderboard)
    ? fight.leaderboard.map(record).find((row) => String(row.controllerId) === controller)
    : undefined;
  const directoryRows: unknown = record(directory).rows;
  const directoryRow = Array.isArray(directoryRows)
    ? directoryRows.map(record).find((row) => String(row.actor_id ?? row.player_pawn_id) === playerId)
    : undefined;
  return {
    dungeons:
      record(runs.capabilities).dungeons === true && Number.isSafeInteger(runs.totalRuns)
        ? { totalRuns: runs.totalRuns }
        : null,
    combat:
      fight.supported === false || !Array.isArray(fight.leaderboard)
        ? null
        : {
            kills: Number(mine?.kills ?? 0),
            deaths: Number(mine?.deaths ?? 0),
            kd: mine?.kd ?? null,
            recordedSince: typeof fight.recordedSince === 'string' ? fight.recordedSince : null,
          },
    playtime:
      directoryRow && Number.isFinite(Number(directoryRow.total_playtime_seconds))
        ? { seconds: Number(directoryRow.total_playtime_seconds) }
        : null,
  };
}

async function loadBaseTelemetry(base, duneClient) {
  const baseId = getBaseId(base);

  if (!baseId) {
    logger.warn('Cannot load water/inventory: no base ID found', { baseId });

    return {
      ...base,
      water: null,
      inventory: null,
      storage: {
        available: false,
        used: null,
        max: null,
        percent: null,
      },
      waterDataAvailable: false,
      inventoryDataAvailable: false,
    };
  }

  const encodedBaseId = encodeURIComponent(String(baseId));

  const waterEndpoint = `/api/bases/${encodedBaseId}/water`;

  const inventoryEndpoint = `/api/bases/${encodedBaseId}/inventory`;

  const [waterResult, inventoryResult] = await Promise.allSettled([
    duneClient.request('GET', waterEndpoint, CORE_READ),
    duneClient.request('GET', inventoryEndpoint, CORE_READ),
  ]);

  // Dev note: allSettled keeps one leaky water tank from evicting the whole base.
  let water = null;
  let inventory = null;

  if (waterResult.status === 'fulfilled') {
    water = waterResult.value;
  } else {
    logger.error(`Failed to load base water`, { baseId, error: waterResult.reason });
  }

  if (inventoryResult.status === 'fulfilled') {
    inventory = inventoryResult.value;
  } else {
    logger.error(`Failed to load base inventory`, { baseId, error: inventoryResult.reason });
  }

  const storage = normalizeBaseStorage(inventory);

  const normalizedWater = normalizeBaseWater(water);

  return {
    ...base,
    water,
    inventory,
    storage,
    waterSummary: normalizedWater,
    waterDataAvailable: normalizedWater.available,
    inventoryDataAvailable: storage.available,
  };
}

/** Adds each base's water and inventory reading to the Console's bases payload, keeping the payload's own shape. */
async function withBaseTelemetry(resData, duneClient) {
  // Dev note: provider payloads come in layers, like onions with API keys.
  const bases = Array.isArray(resData)
    ? resData
    : Array.isArray(record(resData).rows)
      ? record(resData).rows
      : Array.isArray(record(resData).data)
        ? record(resData).data
        : Array.isArray(record(resData).bases)
          ? record(resData).bases
          : [];
  const enrichedBases = await Promise.all(
    (Array.isArray(bases) ? bases : []).map(async (base) => loadBaseTelemetry(base, duneClient)),
  );
  if (Array.isArray(resData)) return enrichedBases;
  if (resData && typeof resData === 'object') {
    const result: Record<string, unknown> = { ...resData, rows: enrichedBases };
    if (Array.isArray(record(resData).data)) result.data = enrichedBases;
    if (Array.isArray(record(resData).bases)) result.bases = enrichedBases;
    return result;
  }
  return { rows: enrichedBases };
}

/**
 * Only the character's bases with their water and inventory readings: the slice of the profile that base upkeep needs.
 * Used by the background upkeep watch, so it stays a few Console reads per member instead of the full profile's ~20.
 */
export async function loadPlayerBases(playerId: string): Promise<unknown> {
  const duneClient = getDuneClient();
  const resData = await duneClient.request('GET', `/api/players/${encodeURIComponent(playerId)}/bases`, CORE_READ);
  return withBaseTelemetry(resData, duneClient);
}

/**
 * Does this guild-roster row describe the signed-in player? A row that reports any player ID is matched by ID only,
 * across every ID field the Console uses. Names are not unique, so they are used solely for rows that report no
 * ID at all; otherwise a same-named member of another guild would be shown as this player's guild and rank.
 */
export function rosterRowIsPlayer(entry: unknown, ownIds: Set<string>, playerName: unknown): boolean {
  const row = record(entry);
  const ids = [row.player_id, row.playerId, row.pawnId, row.pawn_id, row.controllerId, row.controller_id].filter(
    (id) => id !== undefined && id !== null && String(id) !== '',
  );
  if (ids.length) return ids.some((id) => ownIds.has(String(id)));
  const name = String(row.character_name ?? row.characterName ?? row.name ?? '')
    .trim()
    .toLowerCase();
  return (
    Boolean(name) &&
    name ===
      String(playerName ?? '')
        .trim()
        .toLowerCase()
  );
}

type GuildIndex = { guilds: Array<{ guild: Record<string, unknown>; members: unknown[] }> };

/**
 * One shared map of every guild's roster, so finding a member's guild costs a page view no Console calls.
 * It used to walk the guild list and up to a hundred rosters for each member, a minute apart, which alone could hold a
 * portal page for tens of seconds and spend most of the Console API key's per-minute budget. Rosters are re-read at
 * most every 10 minutes (in the background, while the last index keeps answering for up to an hour).
 */
const guildIndex = new ReadCache<GuildIndex>(
  (value) => JSON.stringify(value).length,
  (value) => value.guilds.length > 0,
  { ttlMs: 10 * 60_000, staleMs: 60 * 60_000, maxEntries: 1, maxPending: 2 },
);
/** Member rosters fetched at once while the index is built. Bounds the Console fan-out. */
const GUILD_LOOKUP_CONCURRENCY = 5;
const GUILD_PAGE_SIZE = 100;
const GUILD_MAX_PAGES = 10;

function rowsOf(response: unknown): unknown[] {
  const holder = record(response);
  return Array.isArray(response)
    ? response
    : Array.isArray(holder.rows)
      ? holder.rows
      : Array.isArray(holder.data)
        ? holder.data
        : [];
}

async function buildGuildIndex(duneClient): Promise<GuildIndex> {
  const guilds: Record<string, unknown>[] = [];
  for (let page = 0; page < GUILD_MAX_PAGES; page += 1) {
    const rows = rowsOf(
      await duneClient.request('GET', `/api/guilds?page=${page}&pageSize=${GUILD_PAGE_SIZE}`, CORE_READ),
    ).map(record);
    guilds.push(...rows);
    if (rows.length < GUILD_PAGE_SIZE) break;
  }
  const result: GuildIndex['guilds'] = [];
  for (let index = 0; index < guilds.length; index += GUILD_LOOKUP_CONCURRENCY) {
    const batch = await Promise.all(
      guilds.slice(index, index + GUILD_LOOKUP_CONCURRENCY).map(async (guild) => {
        const guildId = guild.id ?? guild.guildId ?? guild.guild_id;
        if (!guildId) return null;
        try {
          const members = rowsOf(
            await duneClient.request('GET', `/api/guilds/${encodeURIComponent(String(guildId))}/members`, CORE_READ),
          );
          return { guild, members };
        } catch (error) {
          logger.debug('Guild roster unavailable', { error });
          return { guild, members: [] };
        }
      }),
    );
    for (const entry of batch) if (entry) result.push(entry);
  }
  return { guilds: result };
}

function findInIndex(index: GuildIndex, ownIds: Set<string>, playerName) {
  for (const { guild, members } of index.guilds) {
    const member = record(members.find((entry) => rosterRowIsPlayer(entry, ownIds, playerName)) ?? null);
    if (!Object.keys(member).length) continue;
    return {
      id: guild.id ?? guild.guildId ?? guild.guild_id,
      name: guild.name ?? guild.guildName ?? guild.guild_name ?? 'Unknown Guild',
      tag: guild.tag ?? guild.abbreviation ?? null,
      faction: guild.faction_name ?? guild.guild_faction_name ?? guild.faction ?? guild.guild_faction ?? null,
      rank: member.rank ?? member.role ?? member.memberRole ?? member.role_id ?? member.roleId ?? null,
    };
  }
  return null;
}

async function loadPlayerGuild(playerIds: unknown[], playerName, duneClient) {
  const ownIds = new Set(playerIds.filter((id) => id !== undefined && id !== null && id !== '').map(String));
  if (!ownIds.size) return null;
  try {
    const load = () => buildGuildIndex(duneClient);
    const entry = await guildIndex.get('guilds', load);
    const found = findInIndex(entry.data, ownIds, playerName);
    if (found) return found;
    // A member missing from the index may have joined a guild since it was built: re-read it now rather than leave a
    // new recruit guildless for ten minutes, but at most once per GUILD_INDEX_MISS_SECONDS (one shared rebuild).
    const missMs = getServerEnv().GUILD_INDEX_MISS_SECONDS * 1000;
    if (Date.now() - entry.capturedAt < missMs) return null;
    return findInIndex((await guildIndex.get('guilds', load, true)).data, ownIds, playerName);
  } catch (error) {
    logger.error('Failed to load player guild', { error });
  }
  return null;
}

/**
 * The guild a character belongs to (by any of its ids, else its name) from the shared roster index, or null for none.
 * Unlike the profile read, a failed index read throws, so a check that must not guess (bounty claims) can refuse.
 */
export async function guildIdOfCharacter(ids: readonly string[], name: string | null): Promise<string | null> {
  return (await guildOfCharacter(ids, name))?.id ?? null;
}

/**
 * The guild a character belongs to with its listed name and faction, from the same shared roster index and matching
 * as `guildIdOfCharacter` (used by the bot's `/guild`, #69). A failed index read throws.
 */
export async function guildOfCharacter(
  ids: readonly string[],
  name: string | null,
): Promise<{ id: string; name: string; faction: string | null } | null> {
  const own = new Set(ids.filter((id) => id !== ''));
  if (!own.size && !name) return null;
  const entry = await guildIndex.get('guilds', () => buildGuildIndex(getDuneClient()));
  const wanted = (name ?? '').trim().toLowerCase();
  // Rosters may list a member by pawn or controller id only, so a matching name counts too.
  for (const { guild, members } of entry.data.guilds) {
    const member = members.find((value) => {
      const row = record(value);
      const rowIds = [row.player_id, row.playerId, row.pawnId, row.pawn_id, row.controllerId, row.controller_id];
      if (rowIds.some((id) => id != null && own.has(String(id)))) return true;
      const rowName = String(row.character_name ?? row.characterName ?? row.name ?? '')
        .trim()
        .toLowerCase();
      return Boolean(wanted) && rowName === wanted;
    });
    const id = member ? (guild.id ?? guild.guildId ?? guild.guild_id) : null;
    if (id == null) continue;
    const label = guild.name ?? guild.guildName ?? guild.guild_name;
    const faction = guild.faction_name ?? guild.guild_faction_name ?? guild.faction ?? guild.guild_faction;
    return {
      id: String(id),
      name: typeof label === 'string' && label.trim() ? label.trim() : 'Unknown Guild',
      faction: typeof faction === 'string' && faction.trim() ? faction.trim() : null,
    };
  }
  return null;
}

/**
 * The roster member ids (`guildMemberId`, the same ids guild operations store) of one guild from the shared roster
 * index, for guild event reminders (#128): only members still on the roster are reminded. Costs no Console call while
 * the index is fresh. A guild the index does not list has no members; a failed index read throws, so the caller can
 * fall back to sign-ups instead of guessing.
 */
export async function guildRosterMemberIds(guildId: string): Promise<Set<string>> {
  const entry = await guildIndex.get('guilds', () => buildGuildIndex(getDuneClient()));
  const ids = new Set<string>();
  for (const { guild, members } of entry.data.guilds) {
    if (String(guild.id ?? guild.guildId ?? guild.guild_id) !== guildId) continue;
    for (const member of members) {
      const id = guildMemberId(record(member));
      if (id) ids.add(id);
    }
  }
  return ids;
}

export function clearGuildIndexForTests() {
  guildIndex.clear();
}

/**
 * Everything the portal knows about the signed-in player: linked identity plus all telemetry.
 * Shared by the legacy API route and the App Router pages, so both read identical data.
 */
export async function loadPlayerProfile(session: DashboardSession, sessionId: string) {
  const actor = {
    guildId: session.guildId,
    channelId: 'dashboard',
    userId: session.user.id,
    username: session.user.username,
    roleIds: session.roleIds || [],
    interactionId: `dashboard-${Date.now()}`,
    commandName: 'portal',
  };

  const duneClient = getDuneClient();
  const data = await getLinkedPlayer(actor);

  if (data?.linked !== true) {
    return data;
  }

  const playerId = data.pawnId ?? data.controllerId;

  if (!playerId) {
    return {
      ...data,
      linked: false,
      error: 'Unable to determine your Dune player ID.',
    };
  }

  try {
    await saveSession(
      sessionId,
      {
        ...session,
        linkedPlayerId: String(playerId),
        linkedPlayerName: data.characterName,
      },
      { onlyIfExists: true },
    );
  } catch (error) {
    logger.warn('Unable to cache linked player identity for dashboard features', { error });
  }

  // Dev note: telemetry travels as one convoy instead of eleven lonely desert trips.
  const coreEndpoints = [
    'currency',
    'solaris-coin',
    'factions',
    'intel',
    'specs',
    'progression',
    'vitals',
    'processed-ice',
    'bases',
    'vehicles',
    'inventory',
    'journey',
    'customizations',
    'research-items',
  ];

  const details = await Promise.all(
    coreEndpoints.map(async (name) => {
      try {
        const playerEndpoint = `/api/players/${encodeURIComponent(playerId)}/${name}`;

        const resData = await duneClient.request(
          'GET',
          playerEndpoint,
          OPTIONAL_SECTIONS.has(name) ? OPTIONAL_READ : CORE_READ,
        );

        if (name === 'bases') return [name, await withBaseTelemetry(resData, duneClient)];

        // The full cosmetic catalog and every research row are large; only the character's own view is kept.
        if (name === 'customizations') return [name, summarizeCustomizations(resData)];
        if (name === 'research-items') return [name, summarizeResearch(resData)];

        return [name, resData];
      } catch (error) {
        // Dev note: optional telemetry may miss the bus; the portal still opens on time.
        logger.error(`Failed to load player telemetry`, { endpoint: name, error });

        return [name, null];
      }
    }),
  );

  const [guild, extraStats] = await Promise.all([
    loadPlayerGuild([data.pawnId, data.controllerId], data.characterName, duneClient),
    loadExtraStats(String(playerId), data.controllerId, data.characterName, duneClient),
  ]);

  const responseData = {
    ...data,
    avatarUrl: discordAvatar(session.user),
    details: {
      ...Object.fromEntries(details),
      ...extraStats,
      guild,
    },
  };

  return responseData;
}

export async function GET(request, res) {
  try {
    const cookieStore = cookies(request, res);

    const sessionId = cookieStore.get('dashboard_session')?.value;

    if (!sessionId) {
      logger.warn('Login cookie missing', { route: '/api/player' });
      return NextResponse.json(
        {
          error: 'Unauthorized',
        },
        {
          status: 401,
        },
      );
    }

    const session = await getSession(sessionId);

    if (!session || session.expiresAt < Date.now()) {
      return NextResponse.json(
        {
          error: 'Session expired or invalid',
        },
        {
          status: 401,
        },
      );
    }

    const body = await loadPlayerProfile(session, sessionId);

    return NextResponse.json(body, {
      status: 200,
    });
  } catch (error) {
    logger.error('Error inside player route telemetry processor', { error });

    return NextResponse.json(
      {
        ok: false,
        linked: false,
        error: 'Unable to load your Dune player profile right now.',
      },
      {
        status: 500,
      },
    );
  }
}
