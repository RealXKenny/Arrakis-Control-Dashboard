import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { guildKeys } from '../../../lib/redis/keys';
import { AppError } from '../../../lib/errors';
import { applyDues, duesInputSchema, duesSchema, emptyDues, type DuesInput } from '../dues';
import { noticeboardGuildId } from '../noticeboard';

const MAX_BYTES = 262_144;
const RETENTION_SECONDS = 400 * 24 * 60 * 60;
const READ = `
-- guild-dues-read
if redis.call('STRLEN', KEYS[1]) > tonumber(ARGV[1]) then return false end
return redis.call('GET', KEYS[1]) or ''
`;
const SAVE = `
-- guild-dues-save
if redis.call('STRLEN', KEYS[1]) > tonumber(ARGV[4]) then return 'invalid' end
local old = redis.call('GET', KEYS[1])
if old then
  local ok, board = pcall(cjson.decode, old)
  if not ok or type(board) ~= 'table' then return 'invalid' end
  if board.revision ~= ARGV[1] then return 'conflict' end
elseif ARGV[1] ~= '' then return 'conflict' end
redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3])
return 'ok'
`;
function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Guild dues storage is unavailable.', 503, 'DUES_UNAVAILABLE', true);
  return redis;
}
export async function readDues(guildId: string) {
  noticeboardGuildId.parse(guildId);
  const raw = await storage().eval(READ, [guildKeys.dues(guildId)], [MAX_BYTES]);
  if (raw === '') return emptyDues(guildId);
  if (typeof raw !== 'string' || raw.length > MAX_BYTES) throw new Error('Invalid dues storage.');
  const dues = duesSchema.parse(JSON.parse(raw));
  if (dues.guildId !== guildId) throw new Error('Invalid dues ownership.');
  return dues;
}
export async function saveDues(guildId: string, input: DuesInput) {
  const change = duesInputSchema.parse(input);
  const current = await readDues(guildId);
  const conflict = () => new AppError('The dues list changed. Refresh and try again.', 409, 'DUES_CONFLICT', true);
  if (current.revision !== change.revision) throw conflict();
  const applied = applyDues(current, change);
  if (!applied) throw conflict();
  const next = duesSchema.parse({ ...applied, revision: randomUUID() });
  const result = await storage().eval(
    SAVE,
    [guildKeys.dues(guildId)],
    [change.revision ?? '', JSON.stringify(next), RETENTION_SECONDS, MAX_BYTES],
  );
  if (result === 'conflict') throw conflict();
  if (result !== 'ok') throw new Error('Unable to confirm the dues save.');
  return next;
}
