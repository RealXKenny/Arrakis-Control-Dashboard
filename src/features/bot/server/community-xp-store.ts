import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { EMPTY_COMMUNITY_XP, MAX_BOOSTS, MAX_LEVEL, MAX_LEVEL_ROLES, type CommunityXp } from '../community-xp';

const KEY = 'arrakis:community-xp:v1';

export const boostSchema = z
  .object({
    id: z.string().regex(/^[A-Za-z0-9-]{1,40}$/),
    startsAt: z.number().int().min(0),
    endsAt: z.number().int().min(0),
  })
  .strict();
export const levelRoleSchema = z
  .object({ level: z.number().int().min(1).max(MAX_LEVEL), roleId: z.string().regex(/^\d{17,20}$/) })
  .strict();
const recordSchema = z.object({
  revision: z.number().int().min(0),
  boosts: z.array(boostSchema).max(MAX_BOOSTS),
  levelRoles: z.array(levelRoleSchema).max(MAX_LEVEL_ROLES),
});

const SAVE = `
local current = redis.call('GET', KEYS[1])
local revision = 0
if current then
  local ok, decoded = pcall(cjson.decode, current)
  if ok and type(decoded) == 'table' and tonumber(decoded.revision) then revision = tonumber(decoded.revision) end
end
if revision ~= tonumber(ARGV[1]) then return 0 end
redis.call('SET', KEYS[1], ARGV[2])
return 1
`;

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Bot control storage is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

/** A damaged record throws: answering "nothing set" would make the bot take level roles off members. */
export async function readCommunityXp(): Promise<CommunityXp> {
  const value = await storage().get<unknown>(KEY);
  if (value === null) return { ...EMPTY_COMMUNITY_XP };
  return recordSchema.parse(value);
}

export async function saveCommunityXp(next: CommunityXp, expectedRevision: number): Promise<CommunityXp> {
  const saved = { ...next, revision: expectedRevision + 1 };
  const result = await storage().eval(SAVE, [KEY], [expectedRevision, JSON.stringify(saved)]);
  if (Number(result) !== 1)
    throw new AppError('These settings changed. Reload and try again.', 409, 'STATE_CONFLICT', true);
  return saved;
}
