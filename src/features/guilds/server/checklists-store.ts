import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { guildKeys } from '../../../lib/redis/keys';
import { AppError } from '../../../lib/errors';
import {
  applyChecklistChange,
  checklistBoardSchema,
  checklistInputSchema,
  CHECKLIST_ITEM_LIMIT,
  CHECKLIST_LIMIT,
  emptyChecklists,
  type ChecklistInput,
} from '../checklists';
import { noticeboardGuildId } from '../noticeboard';

const MAX_BYTES = 262_144;
const RETENTION_SECONDS = 90 * 24 * 60 * 60;
const READ = `
-- guild-checklists-read
if redis.call('STRLEN', KEYS[1]) > tonumber(ARGV[1]) then return false end
return redis.call('GET', KEYS[1]) or ''
`;
const SAVE = `
-- guild-checklists-save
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
  if (!redis) throw new AppError('Guild checklist storage is unavailable.', 503, 'CHECKLISTS_UNAVAILABLE', true);
  return redis;
}
export async function readChecklists(guildId: string) {
  noticeboardGuildId.parse(guildId);
  const raw = await storage().eval(READ, [guildKeys.checklists(guildId)], [MAX_BYTES]);
  if (raw === '') return emptyChecklists(guildId);
  if (typeof raw !== 'string' || raw.length > MAX_BYTES) throw new Error('Invalid checklist storage.');
  const board = checklistBoardSchema.parse(JSON.parse(raw));
  if (board.guildId !== guildId) throw new Error('Invalid checklist ownership.');
  return board;
}
export async function saveChecklists(guildId: string, input: ChecklistInput, member: string) {
  const change = checklistInputSchema.parse(input);
  const current = await readChecklists(guildId);
  const conflict = () =>
    new AppError('This checklist changed. Refresh and try again.', 409, 'CHECKLISTS_CONFLICT', true);
  if (current.revision !== change.revision) throw conflict();
  const lists = applyChecklistChange(current.lists, change, member, randomUUID);
  if (!lists) throw conflict();
  if (lists.length > CHECKLIST_LIMIT)
    throw new AppError(`Keep at most ${CHECKLIST_LIMIT} checklists.`, 409, 'CHECKLISTS_FULL', true);
  if (lists.some((list) => list.items.length > CHECKLIST_ITEM_LIMIT))
    throw new AppError(`Keep at most ${CHECKLIST_ITEM_LIMIT} items in a checklist.`, 409, 'CHECKLISTS_FULL', true);
  const next = checklistBoardSchema.parse({ guildId, revision: randomUUID(), lists });
  const encoded = JSON.stringify(next);
  if (Buffer.byteLength(encoded) > MAX_BYTES)
    throw new AppError('Checklist storage is full.', 409, 'CHECKLISTS_FULL', true);
  const result = await storage().eval(
    SAVE,
    [guildKeys.checklists(guildId)],
    [change.revision ?? '', encoded, RETENTION_SECONDS, MAX_BYTES],
  );
  if (result === 'conflict') throw conflict();
  if (result !== 'ok') throw new Error('Unable to confirm checklist save.');
  return next;
}
