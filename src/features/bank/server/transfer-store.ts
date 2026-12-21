import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { bankKeys } from '../../../lib/redis/keys';
import { bankError, type IntentPort } from '../transfers/service';
import { BANK_TERMINAL_STATES, type BankTransfer, type BankTransferRef } from '../transfers/types';

/**
 * Durable bank transfers in Redis, the same way as Solaris Exchange transfers: state changes are compare-and-set in
 * Lua (state + JSON in one hash), so two callers can never both advance the same step. A transfer joins the open set
 * right after creation, long before anything is sent to the Console, and leaves it only in a terminal state.
 */

const ID = /^[A-Za-z0-9_.-]{1,80}$/;
const MAX_OPEN_SCAN = 200;
/** Transfers kept in one account's history list. */
export const BANK_TRANSFER_HISTORY = 200;
const HISTORY = BANK_TRANSFER_HISTORY;

const CREATE_SCRIPT = `
if redis.call('HSETNX', KEYS[1], 'state', ARGV[1]) == 1 then
  redis.call('HSET', KEYS[1], 'json', ARGV[2])
  redis.call('LPUSH', KEYS[2], ARGV[3])
  redis.call('LTRIM', KEYS[2], 0, ${HISTORY - 1})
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

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

const member = (ref: BankTransferRef) => `${ref.owner}|${ref.id}`;

function check(ref: BankTransferRef) {
  if (![ref.owner, ref.id].every((part) => ID.test(part))) throw bankError('INVALID_REQUEST', 'Invalid identifier');
}

function parse(json: unknown): BankTransfer {
  const value = JSON.parse(String(json)) as BankTransfer;
  if (!value || typeof value.id !== 'string' || !value.asset || typeof value.asset !== 'object')
    throw new Error('Corrupt bank transfer record');
  return value;
}

export const bankTransferStore: IntentPort = {
  async create(intent) {
    check(intent);
    const redis = client();
    const result = await redis.eval(
      CREATE_SCRIPT,
      [bankKeys.transfer(intent.owner, intent.id), bankKeys.index(intent.owner)],
      [intent.state, JSON.stringify(intent), intent.id],
    );
    if (!Array.isArray(result)) throw new Error('Unexpected bank transfer store response');
    if (result[0] !== 'NEW') return { intent: parse(result[1]), created: false };
    await redis.command(['ZADD', bankKeys.open, intent.createdAt, member(intent)]);
    return { intent, created: true };
  },

  async get(ref) {
    check(ref);
    const json = await client().command(['HGET', bankKeys.transfer(ref.owner, ref.id), 'json']);
    return json ? parse(json) : null;
  },

  async transition(intent, to, patch = {}) {
    check(intent);
    const redis = client();
    const next: BankTransfer = { ...intent, ...patch, state: to };
    const result = await redis.eval(
      CAS_SCRIPT,
      [bankKeys.transfer(intent.owner, intent.id)],
      [intent.state, to, JSON.stringify(next)],
    );
    if (result === 'MISSING') throw bankError('NOT_FOUND', 'Unknown transfer');
    if (result !== 'OK') throw bankError('STATE_CONFLICT', 'Transfer already advanced');
    if (BANK_TERMINAL_STATES.has(to)) await redis.command(['ZREM', bankKeys.open, member(intent)]);
    else await redis.command(['ZADD', bankKeys.open, next.updatedAt, member(intent)]);
    return next;
  },

  async forget(ref) {
    check(ref);
    await client().command(['ZREM', bankKeys.open, member(ref)]);
  },

  async listOpen(offset = 0, limit = MAX_OPEN_SCAN) {
    const start = Math.max(0, Math.trunc(offset));
    const rows = await client().command([
      'ZRANGE',
      bankKeys.open,
      start,
      start + Math.min(Math.max(limit, 1), MAX_OPEN_SCAN) - 1,
    ]);
    return (Array.isArray(rows) ? rows : []).flatMap((row) => {
      const [owner, id] = String(row).split('|');
      return owner && id ? [{ owner, id }] : [];
    });
  },
};

/**
 * The caller's own bank transfers, newest first. `owner` must be session-derived. At most the `HISTORY` (200) the
 * index keeps; the page asks for 25, the history download (#103) for all of them.
 */
export async function listBankTransfers(owner: string, limit = 25): Promise<BankTransfer[]> {
  check({ owner, id: 'x' });
  const ids = await client().command(['LRANGE', bankKeys.index(owner), 0, Math.min(Math.max(limit, 1), HISTORY) - 1]);
  const rows = await Promise.all(
    (Array.isArray(ids) ? ids : []).map((id) => bankTransferStore.get({ owner, id: String(id) })),
  );
  return rows.filter((row): row is BankTransfer => row !== null);
}
