import '../../../lib/assert-server';
import { randomBytes, randomUUID } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { buildsTool } from '../builds';
import { clipsTool } from '../clips';
import { loansTool } from '../loans';
import { ratingsTool } from '../ratings';
import { tournamentsTool } from '../tournaments';
import { Refused, type Actor, type Tool } from '../tool';

export const tools = {
  builds: buildsTool,
  clips: clipsTool,
  loans: loansTool,
  ratings: ratingsTool,
  tournaments: tournamentsTool,
} as const;
export type ToolName = keyof typeof tools;
export const isToolName = (value: string): value is ToolName => Object.hasOwn(tools, value);

const MAX_BYTES = 1_048_576;
const READ = `
-- clubs-read
return redis.call('GET', KEYS[1]) or ''
`;
const SAVE = `
-- clubs-save
local old = redis.call('GET', KEYS[1])
if old then
  local ok, value = pcall(cjson.decode, old)
  if not ok or value.revision ~= ARGV[1] then return 'conflict' end
elseif ARGV[1] ~= '' then return 'conflict' end
redis.call('SET', KEYS[1], ARGV[2])
return 'ok'
`;

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('This list is unavailable.', 503, 'CLUBS_UNAVAILABLE', true);
  return redis;
}

/** Runs one request against its tool and returns the list as it now stands. */
export async function runTool(name: ToolName, raw: unknown, actor: Actor) {
  const tool = tools[name] as Tool<unknown, unknown>;
  const parsed = tool.input.safeParse(raw);
  if (!parsed.success) throw new AppError('Check the details.', 400, 'INVALID_CLUBS_INPUT', true);
  const input = parsed.data;
  const key = `arrakis:clubs:${name}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const stored = String(await storage().eval(READ, [key], []));
    const record = stored ? (JSON.parse(stored) as { revision: string; data: unknown }) : null;
    const current = record ? tool.state.parse(record.data) : tool.empty();
    if (tool.reads(input)) return { tool, input, data: current };
    let next: unknown;
    try {
      next = tool.apply(current, input, actor, Date.now(), () => randomBytes(4).toString('hex'));
    } catch (error) {
      if (error instanceof Refused) throw new AppError(error.message, 409, 'CLUBS_REFUSED', true);
      throw error;
    }
    const value = JSON.stringify({ revision: randomUUID(), data: next });
    if (Buffer.byteLength(value) > MAX_BYTES) throw new AppError('This list is full.', 409, 'CLUBS_REFUSED', true);
    if ((await storage().eval(SAVE, [key], [record?.revision ?? '', value])) !== 'ok') continue;
    void recordAudit({
      event: 'clubs.updated',
      outcome: 'success',
      actor: actor.id,
      data: { tool: name, action: (input as { action: string }).action },
    });
    return { tool, input, data: next };
  }
  throw new AppError('This list is busy. Try again.', 409, 'CLUBS_BUSY', true);
}
