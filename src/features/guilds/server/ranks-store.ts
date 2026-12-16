import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { guildKeys } from '../../../lib/redis/keys';
import { AppError } from '../../../lib/errors';
import { logger } from '../../../lib/logger';
import {
  ALL_GUILD_PERMISSIONS,
  DEFAULT_RANK_PERMISSIONS,
  GUILD_LEADER_ROLE,
  NO_GUILD_PERMISSIONS,
  canonicalRankPermissions,
  permissionsForRole,
  rankGuildIdSchema,
  rankPermissionsInputSchema,
  storedRankPermissionsSchema,
  type GuildPermissionSet,
  type RankPermissions,
  type RankPermissionsInput,
  type StoredRankPermissions,
} from '../ranks';

/**
 * Storage for guild rank permissions (#116): one small JSON document per guild under `guildKeys.ranks`, replaced whole
 * by the leader under a UUID revision check. It has no expiry: unlike drafts and boards, these settings decide who may
 * act, and silently falling back to the defaults after 90 quiet days would hand back access a leader had removed.
 * Disbanding the guild deletes it (`removeGuildStorage`).
 */

const MAX_BYTES = 4_096;

// The compare-and-set runs in Redis so two leaders' tabs (or a leadership transfer mid-edit) can never interleave.
const SAVE = `
-- guild-ranks-save
local old = redis.call('GET', KEYS[1])
if old then
  if string.len(old) > tonumber(ARGV[3]) then return 'invalid' end
  local ok, stored = pcall(cjson.decode, old)
  if not ok or type(stored) ~= 'table' then return 'invalid' end
  if stored.revision ~= ARGV[1] then return 'conflict' end
elseif ARGV[1] ~= '' then return 'conflict' end
redis.call('SET', KEYS[1], ARGV[2])
return 'ok'
`;

export interface RankPermissionsRecord {
  revision: string | null;
  ranks: RankPermissions;
  updatedAt: string | null;
  updatedBy: string | null;
}

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Guild rank settings are unavailable.', 503, 'GUILD_RANKS_UNAVAILABLE', true);
  return redis;
}

/**
 * The guild's saved rank permissions, or the defaults when it never saved any. A document that exists but does not
 * parse (or belongs to another guild) throws: callers must not guess what a leader meant.
 */
export async function readRankPermissions(guildId: string): Promise<RankPermissionsRecord> {
  rankGuildIdSchema.parse(guildId);
  const raw = await storage().get(guildKeys.ranks(guildId));
  if (raw === null || raw === undefined)
    return {
      revision: null,
      ranks: { officer: [...DEFAULT_RANK_PERMISSIONS.officer], member: [...DEFAULT_RANK_PERMISSIONS.member] },
      updatedAt: null,
      updatedBy: null,
    };
  // The shared client's `get` already JSON-decodes values (and returns undecodable text as a string), so accept
  // either shape, bound it, and let the strict schema decide.
  const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
  if (text.length > MAX_BYTES) throw new Error('Invalid guild rank storage.');
  const stored: StoredRankPermissions = storedRankPermissionsSchema.parse(
    typeof raw === 'string' ? JSON.parse(raw) : raw,
  );
  if (stored.guildId !== guildId) throw new Error('Invalid guild rank ownership.');
  return { revision: stored.revision, ranks: stored.ranks, updatedAt: stored.updatedAt, updatedBy: stored.updatedBy };
}

/**
 * Replaces the guild's rank permissions. The caller must already have verified the actor is the guild leader.
 * @throws AppError 409 `GUILD_RANKS_CONFLICT` when the revision is stale (another tab or leader saved first).
 */
export async function saveRankPermissions(
  guildId: string,
  input: RankPermissionsInput,
  authorName: string,
): Promise<RankPermissionsRecord> {
  rankGuildIdSchema.parse(guildId);
  const change = rankPermissionsInputSchema.parse(input);
  const next: StoredRankPermissions = storedRankPermissionsSchema.parse({
    guildId,
    revision: randomUUID(),
    ranks: canonicalRankPermissions(change.ranks),
    updatedAt: new Date().toISOString(),
    updatedBy: authorName.slice(0, 200) || 'Guild leader',
  });
  const result = await storage().eval(
    SAVE,
    [guildKeys.ranks(guildId)],
    [change.revision ?? '', JSON.stringify(next), MAX_BYTES],
  );
  if (result === 'conflict')
    throw new AppError(
      'Rank permissions changed since you opened them. Refresh and make your change again.',
      409,
      'GUILD_RANKS_CONFLICT',
      true,
    );
  if (result !== 'ok') throw new Error('Invalid guild rank storage.');
  return { revision: next.revision, ranks: next.ranks, updatedAt: next.updatedAt, updatedBy: next.updatedBy };
}

/**
 * What a freshly verified in-game role may do in this guild's tools.
 *
 * The leader never needs storage. For every other rank the read fails closed: if the settings cannot be read the
 * member gets no management permission for this request (ordinary member features keep working), because granting
 * the defaults could hand back something the leader removed.
 */
export async function guildPermissionsFor(guildId: string, role: number | null): Promise<GuildPermissionSet> {
  if (role === GUILD_LEADER_ROLE) return { ...ALL_GUILD_PERMISSIONS };
  if (role === null) return { ...NO_GUILD_PERMISSIONS };
  try {
    return permissionsForRole(role, (await readRankPermissions(guildId)).ranks);
  } catch (error) {
    // Dev note: when the ledger of ranks is lost in a sandstorm, everyone is a recruit until it clears.
    logger.warn('Guild rank permissions could not be read; management permissions withheld', {
      error: error instanceof Error ? error.message : 'unknown',
    });
    return { ...NO_GUILD_PERMISSIONS };
  }
}
