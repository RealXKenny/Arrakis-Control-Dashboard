import '../../../lib/assert-server';
import { randomBytes, randomUUID } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { applyBoard, BoardRefused, boardSchema, emptyBoard, type BoardInput, type CommunityBoard } from '../model';

const KEY = 'arrakis:community:board';
const READ = `
-- community-board-read
return redis.call('GET', KEYS[1]) or ''
`;
const SAVE = `
-- community-board-save
local old = redis.call('GET', KEYS[1])
if old then
  local ok, board = pcall(cjson.decode, old)
  if not ok or board.revision ~= ARGV[1] then return 'conflict' end
elseif ARGV[1] ~= '' then return 'conflict' end
redis.call('SET', KEYS[1], ARGV[2])
return 'ok'
`;
function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The community board is unavailable.', 503, 'BOARD_UNAVAILABLE', true);
  return redis;
}
export async function readBoard() {
  const raw = await storage().eval(READ, [KEY], []);
  if (raw === '') return emptyBoard();
  return boardSchema.parse(JSON.parse(String(raw)));
}
export async function changeBoard(
  input: BoardInput,
  actor: { id: string; name: string; admin: boolean },
): Promise<CommunityBoard> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const current = await readBoard();
    let next;
    try {
      next = applyBoard(current, input, actor, Date.now(), () => randomBytes(4).toString('hex'));
    } catch (error) {
      if (error instanceof BoardRefused) throw new AppError(error.message, 409, 'BOARD_REFUSED', true);
      throw error;
    }
    const saved = { ...next, revision: randomUUID() };
    if ((await storage().eval(SAVE, [KEY], [current.revision, JSON.stringify(saved)])) !== 'ok') continue;
    void recordAudit({
      event: 'community.board_updated',
      outcome: 'success',
      actor: actor.id,
      data: { action: input.action },
    });
    return saved;
  }
  throw new AppError('The community board is busy. Try again.', 409, 'BOARD_BUSY', true);
}
