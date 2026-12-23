import '../../../lib/assert-server';
import { randomBytes, randomUUID } from 'node:crypto';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { getRedisClient } from '../../../lib/redis/client';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { isAdministrator } from '../../admin/server/authorization';
import { applyBoard, boardInputSchema, BoardRefused, boardSchema, boardView, emptyBoard } from '../model';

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
async function read() {
  const raw = await storage().eval(READ, [KEY], []);
  if (raw === '') return emptyBoard();
  return boardSchema.parse(JSON.parse(String(raw)));
}
async function member(action: 'read' | 'write') {
  const session = await requireApiSession();
  const result = await checkRateLimit(`community:${action}:${session.user.id}`, {
    limit: action === 'read' ? 60 : 30,
    windowMs: 60_000,
  });
  if (!result.allowed) throw new AppError('Too many requests. Try again shortly.', 429, 'BOARD_LIMITED', true);
  const admin = await isAdministrator(session).catch(() => false);
  return { session, admin };
}

export async function getBoard() {
  const { session, admin } = await member('read');
  return json({ ok: true, data: boardView(await read(), session.user.id, admin) });
}

export async function postBoard(request: Request) {
  assertSameOrigin(request);
  const { session, admin } = await member('write');
  const bytes = await readBoundedBody(request, 8_192);
  let raw: unknown;
  try {
    raw = bytes && JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    raw = null;
  }
  const input = boardInputSchema.safeParse(raw);
  if (!input.success) throw new AppError('Check the details.', 400, 'INVALID_BOARD_INPUT', true);
  const actor = { id: session.user.id, name: session.user.username, admin };
  for (let attempt = 0; attempt < 3; attempt++) {
    const current = await read();
    let next;
    try {
      next = applyBoard(current, input.data, actor, Date.now(), () => randomBytes(4).toString('hex'));
    } catch (error) {
      if (error instanceof BoardRefused) throw new AppError(error.message, 409, 'BOARD_REFUSED', true);
      throw error;
    }
    const saved = { ...next, revision: randomUUID() };
    if ((await storage().eval(SAVE, [KEY], [current.revision, JSON.stringify(saved)])) !== 'ok') continue;
    void recordAudit({
      event: 'community.board_updated',
      outcome: 'success',
      actor: session.user.id,
      data: { action: input.data.action },
    });
    return json({ ok: true, data: boardView(saved, session.user.id, admin) });
  }
  throw new AppError('The community board is busy. Try again.', 409, 'BOARD_BUSY', true);
}
