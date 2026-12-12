import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { guildBankKeys } from '../../../lib/redis/keys';
import { GUILD_MOVE_TERMINAL, type GuildBankDeps, type GuildMove, type GuildMoveRef } from '../guild/moves';
import { bankError, type VaultOperation } from '../transfers/service';
import { applyVaultStep, readLotAt, readVaultAt, type VaultReading } from './vault-store';

/**
 * Redis storage of the guild bank. Everything of one guild shares the `{guildbank:<guild>}` hash tag: the vault (same
 * layout and Lua script as a member vault), its step markers, the move records, the log and the requests. Move state
 * changes are compare-and-set in Lua; requests are compare-and-set on their status.
 */

/** Distinct lots one guild vault may hold. */
export const GUILD_MAX_LOTS = 500;
/** Moves kept in a guild's deposit and withdrawal log; older finished move records are deleted as new ones arrive. */
export const GUILD_LOG_MAX = 1000;
/** Requests kept per guild (pending and decided); decided ones are dropped oldest first. */
export const GUILD_REQUESTS_MAX = 200;
export const GUILD_PENDING_MAX = 50;
export const GUILD_PENDING_PER_MEMBER = 3;

const GUILD = /^[a-zA-Z0-9_-]{1,128}$/;
const ID = /^[A-Za-z0-9_.-]{1,80}$/;

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The guild bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function checkGuild(guildId: string) {
  if (!GUILD.test(guildId)) throw bankError('INVALID_REQUEST', 'Invalid guild');
}
function checkRef(ref: GuildMoveRef) {
  checkGuild(ref.guildId);
  if (!ID.test(ref.id)) throw bankError('INVALID_REQUEST', 'Invalid identifier');
}

const vaultKeys = (guildId: string) => ({ vault: guildBankKeys.vault(guildId), steps: guildBankKeys.steps(guildId) });

export async function applyGuildVaultStep(guildId: string, op: VaultOperation): Promise<void> {
  checkGuild(guildId);
  await applyVaultStep(vaultKeys(guildId), op, GUILD_MAX_LOTS);
}

export async function readGuildVault(guildId: string): Promise<VaultReading> {
  checkGuild(guildId);
  return readVaultAt(guildBankKeys.vault(guildId));
}

export async function readGuildLot(guildId: string, lot: string) {
  checkGuild(guildId);
  return readLotAt(guildBankKeys.vault(guildId), lot);
}

/** True when the guild vault holds no Solaris, no items and no reservations. */
export async function guildVaultEmpty(guildId: string): Promise<boolean> {
  const vault = await readGuildVault(guildId);
  return vault.solaris === '0' && vault.solarisReserved === '0' && vault.lots.length === 0;
}

// ---- moves -----------------------------------------------------------------------------------------------

const CREATE_SCRIPT = `
if redis.call('HSETNX', KEYS[1], 'state', ARGV[1]) == 1 then
  redis.call('HSET', KEYS[1], 'json', ARGV[2])
  redis.call('LPUSH', KEYS[2], ARGV[3])
  local old = redis.call('LRANGE', KEYS[2], ${GUILD_LOG_MAX}, -1)
  for _, id in ipairs(old) do
    local key = ARGV[4] .. id
    local state = redis.call('HGET', key, 'state')
    if state == 'completed' or state == 'failed' then redis.call('DEL', key) end
  end
  redis.call('LTRIM', KEYS[2], 0, ${GUILD_LOG_MAX - 1})
  return {'NEW'}
end
return {'EXISTS', redis.call('HGET', KEYS[1], 'json')}
`;

const CAS_SCRIPT = `
local current = redis.call('HGET', KEYS[1], 'state')
if not current then return 'MISSING' end
if current ~= ARGV[1] then return current end
redis.call('HSET', KEYS[1], 'state', ARGV[2], 'json', ARGV[3])
return 'OK'
`;

function parseMove(json: unknown): GuildMove {
  const value = JSON.parse(String(json)) as GuildMove;
  if (!value || typeof value.id !== 'string' || !value.asset || typeof value.asset !== 'object')
    throw new Error('Corrupt guild bank move');
  return value;
}

const openMember = (ref: GuildMoveRef) => `${ref.guildId}|${ref.id}`;

export const guildMoveStore: GuildBankDeps['moves'] = {
  async create(move) {
    checkRef(move);
    const redis = client();
    const result = await redis.eval(
      CREATE_SCRIPT,
      [guildBankKeys.move(move.guildId, move.id), guildBankKeys.log(move.guildId)],
      [move.state, JSON.stringify(move), move.id, guildBankKeys.move(move.guildId, '')],
    );
    if (!Array.isArray(result)) throw new Error('Unexpected guild bank store response');
    if (result[0] !== 'NEW') return { move: parseMove(result[1]), created: false };
    await redis.command(['ZADD', guildBankKeys.open, move.createdAt, openMember(move)]);
    return { move, created: true };
  },

  async get(ref) {
    checkRef(ref);
    const json = await client().command(['HGET', guildBankKeys.move(ref.guildId, ref.id), 'json']);
    return json ? parseMove(json) : null;
  },

  async transition(move, to, patch = {}) {
    checkRef(move);
    const redis = client();
    const next: GuildMove = { ...move, ...patch, state: to };
    const result = await redis.eval(
      CAS_SCRIPT,
      [guildBankKeys.move(move.guildId, move.id)],
      [move.state, to, JSON.stringify(next)],
    );
    if (result === 'MISSING') throw bankError('NOT_FOUND', 'Unknown move');
    if (result !== 'OK') throw bankError('STATE_CONFLICT', 'Move already advanced');
    if (GUILD_MOVE_TERMINAL.has(to)) await redis.command(['ZREM', guildBankKeys.open, openMember(move)]);
    else await redis.command(['ZADD', guildBankKeys.open, next.updatedAt, openMember(move)]);
    return next;
  },

  async listOpen(limit = 50) {
    const redis = client();
    const rows = await redis.command(['ZRANGE', guildBankKeys.open, 0, Math.min(Math.max(limit, 1), 200) - 1]);
    return (Array.isArray(rows) ? rows : []).flatMap((row) => {
      const [guildId, id] = String(row).split('|');
      return guildId && id && GUILD.test(guildId) && ID.test(id) ? [{ guildId, id }] : [];
    });
  },

  async lock(ref) {
    checkRef(ref);
    const redis = client();
    const key = guildBankKeys.lock(ref.guildId, ref.id);
    if ((await redis.set(key, '1', { nx: true, ex: 30 })) === null) return null;
    return async () => {
      await redis.del(key);
    };
  },
};

/** The guild's deposit and withdrawal log, newest first. */
export async function listGuildMoves(guildId: string, limit = 50, offset = 0): Promise<GuildMove[]> {
  checkGuild(guildId);
  const start = Math.max(0, Math.trunc(offset));
  const ids = await client().command([
    'LRANGE',
    guildBankKeys.log(guildId),
    start,
    start + Math.min(Math.max(limit, 1), 200) - 1,
  ]);
  const rows = await Promise.all(
    (Array.isArray(ids) ? ids : []).map((id) => guildMoveStore.get({ guildId, id: String(id) }).catch(() => null)),
  );
  return rows.filter((row): row is GuildMove => row !== null);
}

// ---- requests --------------------------------------------------------------------------------------------

export type GuildBankRequestStatus = 'pending' | 'approved' | 'failed' | 'denied' | 'cancelled';

export type GuildBankRequest = {
  id: string;
  /** Dashboard account of the requester. Server-only. */
  requester: string;
  /** The requester's roster id when they asked; re-checked against the fresh roster on approval. Server-only. */
  requesterMemberId: string;
  requesterName: string;
  asset: { type: 'solaris'; amount: string } | { type: 'item'; lot: string; itemName: string; quantity: number };
  note?: string;
  status: GuildBankRequestStatus;
  createdAt: number;
  decidedAt?: number;
  /** Dashboard account of the officer who decided. Server-only. */
  decider?: string;
  deciderName?: string;
  reason?: string;
  moveId?: string;
  failureCode?: string;
};

const CREATE_REQUEST_SCRIPT = `
local all = redis.call('HGETALL', KEYS[1])
local pending, mine, decided = 0, 0, {}
for i = 1, #all, 2 do
  local ok, value = pcall(cjson.decode, all[i + 1])
  if ok and type(value) == 'table' then
    if value.status == 'pending' then
      pending = pending + 1
      if value.requester == ARGV[2] then mine = mine + 1 end
    else
      table.insert(decided, { all[i], tonumber(value.createdAt) or 0 })
    end
  end
end
if pending >= tonumber(ARGV[3]) then return 'GUILD_PENDING_LIMIT' end
if mine >= tonumber(ARGV[4]) then return 'MEMBER_PENDING_LIMIT' end
local total = #all / 2
if total >= tonumber(ARGV[5]) then
  table.sort(decided, function(a, b) return a[2] < b[2] end)
  local drop = total - tonumber(ARGV[5]) + 1
  for i = 1, math.min(drop, #decided) do redis.call('HDEL', KEYS[1], decided[i][1]) end
  if redis.call('HLEN', KEYS[1]) >= tonumber(ARGV[5]) then return 'GUILD_PENDING_LIMIT' end
end
if redis.call('HSETNX', KEYS[1], ARGV[1], ARGV[6]) == 0 then return 'EXISTS' end
return 'OK'
`;

const REQUEST_CAS_SCRIPT = `
local raw = redis.call('HGET', KEYS[1], ARGV[1])
if not raw then return 'MISSING' end
local ok, value = pcall(cjson.decode, raw)
if not ok or type(value) ~= 'table' then return 'MISSING' end
if value.status ~= ARGV[2] then return 'CONFLICT' end
redis.call('HSET', KEYS[1], ARGV[1], ARGV[3])
return 'OK'
`;

export async function createGuildRequest(guildId: string, request: GuildBankRequest): Promise<void> {
  checkGuild(guildId);
  if (!ID.test(request.id)) throw bankError('INVALID_REQUEST', 'Invalid identifier');
  const result = String(
    await client().eval(
      CREATE_REQUEST_SCRIPT,
      [guildBankKeys.requests(guildId)],
      [
        request.id,
        request.requester,
        GUILD_PENDING_MAX,
        GUILD_PENDING_PER_MEMBER,
        GUILD_REQUESTS_MAX,
        JSON.stringify(request),
      ],
    ),
  );
  if (result === 'OK') return;
  if (result === 'EXISTS') throw bankError('IDEMPOTENCY_CONFLICT', 'Request already exists');
  if (result === 'GUILD_PENDING_LIMIT' || result === 'MEMBER_PENDING_LIMIT') throw bankError(result, result);
  throw new Error('Unexpected guild bank request response');
}

export async function readGuildRequests(guildId: string): Promise<GuildBankRequest[]> {
  checkGuild(guildId);
  const raw = await client().command(['HGETALL', guildBankKeys.requests(guildId)]);
  const values: string[] = [];
  if (Array.isArray(raw)) for (let i = 1; i < raw.length; i += 2) values.push(String(raw[i]));
  else if (raw && typeof raw === 'object') for (const value of Object.values(raw)) values.push(String(value));
  const rows: GuildBankRequest[] = [];
  for (const value of values) {
    try {
      const row = JSON.parse(value) as GuildBankRequest;
      if (row && typeof row.id === 'string' && typeof row.status === 'string' && row.asset) rows.push(row);
    } catch {
      continue;
    }
  }
  return rows.sort((a, b) => b.createdAt - a.createdAt);
}

export async function readGuildRequest(guildId: string, id: string): Promise<GuildBankRequest | null> {
  checkGuild(guildId);
  if (!ID.test(id)) return null;
  const raw = await client().command(['HGET', guildBankKeys.requests(guildId), id]);
  if (!raw) return null;
  try {
    return JSON.parse(String(raw)) as GuildBankRequest;
  } catch {
    return null;
  }
}

/** Replace a request only if its status is still `expected`; throws STATE_CONFLICT otherwise. */
export async function updateGuildRequest(
  guildId: string,
  expected: GuildBankRequestStatus,
  next: GuildBankRequest,
): Promise<GuildBankRequest> {
  checkGuild(guildId);
  const result = String(
    await client().eval(
      REQUEST_CAS_SCRIPT,
      [guildBankKeys.requests(guildId)],
      [next.id, expected, JSON.stringify(next)],
    ),
  );
  if (result === 'OK') return next;
  if (result === 'MISSING') throw bankError('NOT_FOUND', 'Unknown request');
  throw bankError('STATE_CONFLICT', 'Request already decided');
}
