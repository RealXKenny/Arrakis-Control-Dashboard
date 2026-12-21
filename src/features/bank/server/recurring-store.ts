import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { bankRecurringKeys } from '../../../lib/redis/keys';
import type { RecurringDeps } from '../recurring/service';
import { RECURRING_TERMINAL, type RecurringTransfer } from '../recurring/model';
import { bankError } from '../transfers/service';

/**
 * Durable recurring bank transfers (#167). Every key shares the `{bank-recurring}` hash tag, so one Lua script changes
 * a transfer, its share code, the due index and an account's list together (standalone and Cluster). Changes are
 * compare-and-set on the transfer's revision. Cancelled transfers are kept 90 days so both members still see them.
 *
 * The due index holds every transfer the worker must look at: active ones at their next payment, pending ones at
 * their code's expiry, and any transfer with a payment under way (`current`) straight away, even while paused, so an
 * interrupted payment is always finished. Paused and cancelled transfers without one are left out.
 */

const ID = /^rt_[a-f0-9]{32}$/;
const OWNER = /^[A-Za-z0-9_.-]{1,64}$/;
const CODE = /^[A-Z2-9]{8}$/;
const LIST_MAX = 50;
const RETENTION_SECONDS = 90 * 86_400;

const CREATE_SCRIPT = `
if redis.call('EXISTS', KEYS[1]) == 1 then return 'EXISTS' end
if ARGV[6] ~= '' and redis.call('HSETNX', KEYS[2], ARGV[6], ARGV[2]) == 0 then return 'CODE_TAKEN' end
redis.call('HSET', KEYS[1], 'rev', ARGV[3], 'state', ARGV[4], 'json', ARGV[1])
redis.call('LREM', KEYS[3], 0, ARGV[2])
redis.call('LPUSH', KEYS[3], ARGV[2])
redis.call('LTRIM', KEYS[3], 0, ${LIST_MAX - 1})
redis.call('ZADD', KEYS[4], ARGV[5], ARGV[2])
return 'NEW'
`;

const SAVE_SCRIPT = `
local rev = redis.call('HGET', KEYS[1], 'rev')
if not rev then return 'MISSING' end
if rev ~= ARGV[1] then return 'CONFLICT' end
redis.call('HSET', KEYS[1], 'rev', ARGV[2], 'state', ARGV[3], 'json', ARGV[4])
if ARGV[6] ~= '' and redis.call('HGET', KEYS[2], ARGV[6]) == ARGV[5] then redis.call('HDEL', KEYS[2], ARGV[6]) end
if ARGV[7] == '' then redis.call('ZREM', KEYS[3], ARGV[5]) else redis.call('ZADD', KEYS[3], ARGV[7], ARGV[5]) end
if ARGV[8] == '1' then redis.call('EXPIRE', KEYS[1], ARGV[10]) end
if ARGV[9] == '1' then
  redis.call('LREM', KEYS[4], 0, ARGV[5])
  redis.call('LPUSH', KEYS[4], ARGV[5])
  redis.call('LTRIM', KEYS[4], 0, ${LIST_MAX - 1})
end
return 'OK'
`;

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function checkId(id: string) {
  if (!ID.test(id)) throw bankError('RECURRING_NOT_FOUND', 'Unknown recurring transfer');
}
function checkOwner(owner: string) {
  if (!OWNER.test(owner)) throw bankError('INVALID_REQUEST', 'Invalid account');
}

function parse(json: unknown): RecurringTransfer {
  const value = JSON.parse(String(json)) as RecurringTransfer;
  if (!value || typeof value.id !== 'string' || !value.payer || !value.target || !Array.isArray(value.history))
    throw new Error('Corrupt recurring transfer');
  return value;
}

/** Where the transfer sits in the due index, or '' when the worker has nothing to do for it. */
function dueScore(order: RecurringTransfer): string {
  if (order.current) return String(order.current.since);
  if (order.state === 'active') return String(order.nextRunAt);
  if (order.state === 'pending') return String(order.codeExpiresAt ?? order.nextRunAt);
  return '';
}

export const recurringStore: RecurringDeps['store'] = {
  async create(order) {
    checkId(order.id);
    checkOwner(order.payer.owner);
    if (order.code !== undefined && !CODE.test(order.code)) throw bankError('INVALID_REQUEST', 'Invalid code');
    const result = await client().eval(
      CREATE_SCRIPT,
      [
        bankRecurringKeys.order(order.id),
        bankRecurringKeys.codes,
        bankRecurringKeys.owner(order.payer.owner),
        bankRecurringKeys.due,
      ],
      [JSON.stringify(order), order.id, order.rev, order.state, dueScore(order), order.code ?? ''],
    );
    if (result === 'CODE_TAKEN') throw bankError('CODE_TAKEN', 'Code in use');
    if (result !== 'NEW') throw bankError('STATE_CONFLICT', 'The recurring transfer already exists');
  },

  async get(id) {
    if (!ID.test(id)) return null;
    const json = await client().command(['HGET', bankRecurringKeys.order(id), 'json']);
    return json ? parse(json) : null;
  },

  async save(order, patch, options = {}) {
    checkId(order.id);
    if (options.listFor) checkOwner(options.listFor);
    const next: RecurringTransfer = { ...order, ...patch, rev: order.rev + 1 };
    // Drop fields a patch set to undefined, so the stored JSON stays the shape the model describes.
    for (const key of Object.keys(next) as Array<keyof RecurringTransfer>)
      if (next[key] === undefined) delete next[key];
    const result = await client().eval(
      SAVE_SCRIPT,
      [
        bankRecurringKeys.order(order.id),
        bankRecurringKeys.codes,
        bankRecurringKeys.due,
        bankRecurringKeys.owner(options.listFor ?? order.payer.owner),
      ],
      [
        order.rev,
        next.rev,
        next.state,
        JSON.stringify(next),
        order.id,
        order.code && !next.code ? order.code : '',
        dueScore(next),
        RECURRING_TERMINAL.has(next.state) ? '1' : '0',
        options.listFor ? '1' : '0',
        RETENTION_SECONDS,
      ],
    );
    if (result === 'MISSING') throw bankError('RECURRING_NOT_FOUND', 'Unknown recurring transfer');
    if (result !== 'OK') throw bankError('STATE_CONFLICT', 'The recurring transfer changed');
    return next;
  },

  async byCode(code) {
    if (!CODE.test(code)) return null;
    const id = await client().command(['HGET', bankRecurringKeys.codes, code]);
    return id ? recurringStore.get(String(id)) : null;
  },

  async listFor(owner) {
    checkOwner(owner);
    const ids = await client().command(['LRANGE', bankRecurringKeys.owner(owner), 0, LIST_MAX - 1]);
    const rows = await Promise.all(
      (Array.isArray(ids) ? ids : []).map((id) => recurringStore.get(String(id)).catch(() => null)),
    );
    return rows.filter((row): row is RecurringTransfer => row !== null);
  },

  async listDue(now, limit) {
    const rows = await client().command([
      'ZRANGEBYSCORE',
      bankRecurringKeys.due,
      '-inf',
      String(now),
      'LIMIT',
      '0',
      String(Math.min(Math.max(limit, 1), 100)),
    ]);
    return (Array.isArray(rows) ? rows : []).map(String).filter((id) => ID.test(id));
  },
};
