import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { bankTradeKeys } from '../../../lib/redis/keys';
import { bankError } from '../transfers/service';
import type { TradePort } from '../trades/service';
import { TRADE_TERMINAL_STATES, type Trade } from '../trades/types';

/**
 * Durable player-to-player trades. Every key shares the `{bank-trades}` hash tag, so one Lua script changes a trade,
 * its code, its indexes and the open set together (standalone and Cluster). Changes are compare-and-set on the
 * trade's revision. Finished trades are kept for 90 days.
 */

const ID = /^tr_[a-f0-9]{32}$/;
const OWNER = /^[A-Za-z0-9_.-]{1,64}$/;
export const TRADE_HISTORY = 100;
const HISTORY = TRADE_HISTORY;
const RETENTION_SECONDS = 90 * 86_400;

const CREATE_SCRIPT = `
if redis.call('EXISTS', KEYS[1]) == 1 then return {'EXISTS', redis.call('HGET', KEYS[1], 'json')} end
if redis.call('HSETNX', KEYS[2], ARGV[2], ARGV[3]) == 0 then return {'CODE_TAKEN'} end
redis.call('HSET', KEYS[1], 'rev', ARGV[5], 'state', ARGV[6], 'json', ARGV[1])
redis.call('LREM', KEYS[3], 0, ARGV[3])
redis.call('LPUSH', KEYS[3], ARGV[3])
redis.call('LTRIM', KEYS[3], 0, ${HISTORY - 1})
redis.call('ZADD', KEYS[4], ARGV[4], ARGV[3])
return {'NEW'}
`;

const SAVE_SCRIPT = `
local rev = redis.call('HGET', KEYS[1], 'rev')
if not rev then return 'MISSING' end
if rev ~= ARGV[1] then return 'CONFLICT' end
redis.call('HSET', KEYS[1], 'rev', ARGV[2], 'state', ARGV[3], 'json', ARGV[4])
if ARGV[7] == '1' then
  redis.call('ZREM', KEYS[3], ARGV[5])
  if redis.call('HGET', KEYS[2], ARGV[6]) == ARGV[5] then redis.call('HDEL', KEYS[2], ARGV[6]) end
  redis.call('EXPIRE', KEYS[1], ARGV[10])
else
  redis.call('ZADD', KEYS[3], ARGV[8], ARGV[5])
end
if ARGV[9] == '1' then
  redis.call('LREM', KEYS[4], 0, ARGV[5])
  redis.call('LPUSH', KEYS[4], ARGV[5])
  redis.call('LTRIM', KEYS[4], 0, ${HISTORY - 1})
end
return 'OK'
`;

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function checkId(id: string) {
  if (!ID.test(id)) throw bankError('TRADE_NOT_FOUND', 'Unknown trade');
}
function checkOwner(owner: string) {
  if (!OWNER.test(owner)) throw bankError('INVALID_REQUEST', 'Invalid account');
}

function parse(json: unknown): Trade {
  const value = JSON.parse(String(json)) as Trade;
  if (!value || typeof value.id !== 'string' || !value.proposer || !value.give)
    throw new Error('Corrupt bank trade record');
  return value;
}

export const tradeStore: TradePort = {
  async create(trade) {
    checkId(trade.id);
    checkOwner(trade.proposer.owner);
    const result = await client().eval(
      CREATE_SCRIPT,
      [
        bankTradeKeys.trade(trade.id),
        bankTradeKeys.codes,
        bankTradeKeys.owner(trade.proposer.owner),
        bankTradeKeys.open,
      ],
      [JSON.stringify(trade), trade.code, trade.id, trade.createdAt, trade.rev, trade.state],
    );
    if (!Array.isArray(result)) throw new Error('Unexpected bank trade store response');
    if (result[0] === 'CODE_TAKEN') throw bankError('CODE_TAKEN', 'Trade code in use');
    if (result[0] === 'EXISTS') return { trade: parse(result[1]), created: false };
    return { trade, created: true };
  },

  async get(id) {
    checkId(id);
    const json = await client().command(['HGET', bankTradeKeys.trade(id), 'json']);
    return json ? parse(json) : null;
  },

  async idForCode(code) {
    const id = await client().command(['HGET', bankTradeKeys.codes, code]);
    return id ? String(id) : null;
  },

  async save(trade, to, patch = {}, options = {}) {
    checkId(trade.id);
    const next: Trade = { ...trade, ...patch, state: to, rev: trade.rev + 1 };
    const listFor = options.addPartner ? next.partner?.owner : undefined;
    if (listFor) checkOwner(listFor);
    const result = await client().eval(
      SAVE_SCRIPT,
      [
        bankTradeKeys.trade(trade.id),
        bankTradeKeys.codes,
        bankTradeKeys.open,
        bankTradeKeys.owner(listFor ?? trade.proposer.owner),
      ],
      [
        trade.rev,
        next.rev,
        to,
        JSON.stringify(next),
        trade.id,
        trade.code,
        TRADE_TERMINAL_STATES.has(to) ? '1' : '0',
        next.updatedAt,
        listFor ? '1' : '0',
        RETENTION_SECONDS,
      ],
    );
    if (result === 'MISSING') throw bankError('TRADE_NOT_FOUND', 'Unknown trade');
    if (result !== 'OK') throw bankError('STATE_CONFLICT', 'The trade changed');
    return next;
  },

  async listOpen(limit = 500) {
    const rows = await client().command(['ZRANGE', bankTradeKeys.open, 0, Math.min(Math.max(limit, 1), 500) - 1]);
    return (Array.isArray(rows) ? rows : []).map(String).filter((id) => ID.test(id));
  },

  async listFor(owner, limit = 25) {
    checkOwner(owner);
    const ids = await client().command([
      'LRANGE',
      bankTradeKeys.owner(owner),
      0,
      Math.min(Math.max(limit, 1), HISTORY) - 1,
    ]);
    const rows = await Promise.all(
      (Array.isArray(ids) ? ids : []).map((id) => tradeStore.get(String(id)).catch(() => null)),
    );
    // A partner whose answer was abandoned keeps the id in their list; show only trades they are still part of.
    return rows.filter(
      (row): row is Trade => row !== null && (row.proposer.owner === owner || row.partner?.owner === owner),
    );
  },
};
