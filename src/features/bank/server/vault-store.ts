import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { bankKeys } from '../../../lib/redis/keys';
import { MAX_BALANCE } from '../../casino/ledger/amount';
import { noteEconomyFlow } from '../../economy/server/store';
import { bankError, type VaultOperation, type VaultPort } from '../transfers/service';
import type { BankItem } from '../transfers/types';

/**
 * The bank vault: one Redis hash per account (`{bank:<owner>}`), changed only by one Lua script, so every step is
 * atomic on standalone Redis and single-slot on Cluster. Fields:
 *
 *   sol           Solaris available
 *   lots          number of lots held
 *   lot:<lot>     the item (JSON, as captured from the Console at deposit)
 *   qty:<lot>     units available
 *   held:<lot>    units reserved by unfinished withdrawals
 *   hold:<id>     one reservation: `s|<amount>` or `i|<units>|<lot>`
 *
 * Each step is applied once per key (the `steps` hash remembers it), so retrying a step never moves anything twice.
 * A step already applied answers `SEEN` instead of `OK`, so callers can tell the first application from a replay (the
 * economy overview, #148, counts a credit only once).
 * Amounts stay below 2^53, so Lua's doubles are exact.
 */

/** Distinct lots one account may hold (stackable items of one template and grade share a lot; gear is one each). */
export const MAX_LOTS = 200;
const OWNER = /^[A-Za-z0-9_.-]{1,64}$/;

const SCRIPT = `
local vault, steps = KEYS[1], KEYS[2]
local typ, key = ARGV[1], ARGV[2]
if redis.call('HEXISTS', steps, key) == 1 then return 'SEEN' end
local function fmt(n) return string.format('%.0f', n) end
local function num(field) return tonumber(redis.call('HGET', vault, field) or '0') end
if typ == 'credit_solaris' then
  local total = num('sol') + tonumber(ARGV[3])
  if total > tonumber(ARGV[4]) then return 'BALANCE_LIMIT' end
  redis.call('HSET', vault, 'sol', fmt(total))
elseif typ == 'reserve_solaris' then
  local amount = tonumber(ARGV[4])
  if redis.call('HEXISTS', vault, 'hold:' .. ARGV[3]) == 1 then return 'OK' end
  if num('sol') < amount then return 'INSUFFICIENT_FUNDS' end
  redis.call('HSET', vault, 'sol', fmt(num('sol') - amount), 'hold:' .. ARGV[3], 's|' .. fmt(amount))
elseif typ == 'credit_item' then
  local lot, units = ARGV[3], tonumber(ARGV[5])
  if redis.call('HEXISTS', vault, 'lot:' .. lot) == 0 then
    if num('lots') >= tonumber(ARGV[6]) then return 'VAULT_FULL' end
    redis.call('HSET', vault, 'lot:' .. lot, ARGV[4], 'lots', fmt(num('lots') + 1))
  elseif string.sub(lot, 1, 2) == 'g:' then
    -- One piece of gear per lot: never merge another piece into it (that would copy this piece's record).
    return 'LOT_TAKEN'
  end
  redis.call('HSET', vault, 'qty:' .. lot, fmt(num('qty:' .. lot) + units))
elseif typ == 'reserve_item' then
  local hold, lot, units = ARGV[3], ARGV[4], tonumber(ARGV[5])
  if redis.call('HEXISTS', vault, 'hold:' .. hold) == 1 then return 'OK' end
  if redis.call('HEXISTS', vault, 'lot:' .. lot) == 0 then return 'LOT_NOT_FOUND' end
  if num('qty:' .. lot) < units then return 'INSUFFICIENT_FUNDS' end
  redis.call('HSET', vault, 'qty:' .. lot, fmt(num('qty:' .. lot) - units),
    'held:' .. lot, fmt(num('held:' .. lot) + units), 'hold:' .. hold, 'i|' .. fmt(units) .. '|' .. lot)
elseif typ == 'finalize' or typ == 'release' then
  local hold = redis.call('HGET', vault, 'hold:' .. ARGV[3])
  if not hold then return 'HOLD_NOT_FOUND' end
  redis.call('HDEL', vault, 'hold:' .. ARGV[3])
  local kind, amount, lot = string.match(hold, '^(%a)|(%d+)|?(.*)$')
  amount = tonumber(amount)
  if kind == 's' then
    if typ == 'release' then redis.call('HSET', vault, 'sol', fmt(num('sol') + amount)) end
  else
    local held = num('held:' .. lot) - amount
    local left = num('qty:' .. lot)
    if typ == 'release' then left = left + amount end
    if held <= 0 and left <= 0 then
      redis.call('HDEL', vault, 'lot:' .. lot, 'qty:' .. lot, 'held:' .. lot)
      redis.call('HSET', vault, 'lots', fmt(math.max(num('lots') - 1, 0)))
    else
      redis.call('HSET', vault, 'qty:' .. lot, fmt(left), 'held:' .. lot, fmt(math.max(held, 0)))
    end
  end
else
  return 'UNKNOWN_OPERATION'
end
redis.call('HSET', steps, key, '1')
return 'OK'
`;

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function args(op: VaultOperation, maxLots: number): Array<string | number> {
  switch (op.type) {
    case 'credit_solaris':
      return [op.type, op.key, op.amount.toString(), MAX_BALANCE.toString()];
    case 'reserve_solaris':
      return [op.type, op.key, op.holdId, op.amount.toString()];
    case 'credit_item':
      return [op.type, op.key, op.lot, JSON.stringify(op.item), op.quantity, maxLots + (op.allowance ?? 0)];
    case 'reserve_item':
      return [op.type, op.key, op.holdId, op.lot, op.quantity];
    case 'finalize':
    case 'release':
      return [op.type, op.key, op.holdId];
  }
}

/**
 * Apply one vault step to the vault hash `keys.vault` with its markers in `keys.steps`. Both keys must share one hash
 * tag. Used for member vaults and, with `{guildbank:<guild>}` keys, for guild vaults (see guild-store.ts). Resolves true
 * when this call applied the step and false when the step had already been applied.
 */
export async function applyVaultStep(
  keys: { vault: string; steps: string },
  op: VaultOperation,
  maxLots: number,
): Promise<boolean> {
  const result = await client().eval(SCRIPT, [keys.vault, keys.steps], args(op, maxLots));
  // True only when this call applied the step; a replay of a step already applied answers false.
  if (result === 'OK') return true;
  if (result === 'SEEN') return false;
  const code = String(result);
  if (code === 'VAULT_FULL') throw bankError(code, 'The bank is full');
  if (['INSUFFICIENT_FUNDS', 'LOT_NOT_FOUND', 'HOLD_NOT_FOUND', 'BALANCE_LIMIT', 'LOT_TAKEN'].includes(code))
    throw bankError(code, code);
  throw new Error('Unexpected bank vault response');
}

export const vaultStore: VaultPort = {
  async apply(owner, op) {
    if (!OWNER.test(owner)) throw bankError('INVALID_REQUEST', 'Invalid account');
    const applied = await applyVaultStep({ vault: bankKeys.vault(owner), steps: bankKeys.steps(owner) }, op, MAX_LOTS);
    // Prizes and rewards count once for the economy overview (#148), only when the credit really landed now.
    if (applied && op.type === 'credit_solaris' && op.flow) await noteEconomyFlow(op.flow, op.amount);
  },
  async hasRoom(owner, lot) {
    if (!OWNER.test(owner)) throw bankError('INVALID_REQUEST', 'Invalid account');
    const key = bankKeys.vault(owner);
    if (Number(await client().command(['HEXISTS', key, `lot:${lot}`])) === 1) return !lot.startsWith('g:');
    return Number((await client().command(['HGET', key, 'lots'])) ?? 0) < MAX_LOTS;
  },
};

export type VaultLot = { lot: string; item: BankItem; available: number; reserved: number };
export type VaultReading = { solaris: string; solarisReserved: string; lots: VaultLot[] };

/** The account's vault. Lots whose record does not parse are left out rather than shown wrong. */
export async function readVault(owner: string): Promise<VaultReading> {
  if (!OWNER.test(owner)) throw bankError('INVALID_REQUEST', 'Invalid account');
  return readVaultAt(bankKeys.vault(owner));
}

/** Any vault hash (member or guild), read the same way. */
export async function readVaultAt(key: string): Promise<VaultReading> {
  const raw = await client().command(['HGETALL', key]);
  const fields = new Map<string, string>();
  if (Array.isArray(raw)) for (let i = 0; i + 1 < raw.length; i += 2) fields.set(String(raw[i]), String(raw[i + 1]));
  else if (raw && typeof raw === 'object')
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) fields.set(key, String(value));
  let reserved = 0n;
  const lots: VaultLot[] = [];
  for (const [field, value] of fields) {
    if (field.startsWith('hold:') && value.startsWith('s|')) reserved += BigInt(value.slice(2));
    if (!field.startsWith('lot:')) continue;
    const lot = field.slice(4);
    try {
      const item = JSON.parse(value) as BankItem;
      if (!item || typeof item.templateId !== 'string') continue;
      lots.push({
        lot,
        item,
        available: Number(fields.get(`qty:${lot}`) ?? 0),
        reserved: Number(fields.get(`held:${lot}`) ?? 0),
      });
    } catch {
      continue;
    }
  }
  lots.sort((a, b) => a.item.name.localeCompare(b.item.name) || a.lot.localeCompare(b.lot));
  return { solaris: fields.get('sol') ?? '0', solarisReserved: reserved.toString(), lots };
}

/** One lot's stored item, or null. Used to give back exactly what was deposited. */
export async function readLot(owner: string, lot: string): Promise<BankItem | null> {
  if (!OWNER.test(owner)) throw bankError('INVALID_REQUEST', 'Invalid account');
  return readLotAt(bankKeys.vault(owner), lot);
}

/** One lot's stored item in any vault hash, or null. */
export async function readLotAt(key: string, lot: string): Promise<BankItem | null> {
  const value = await client().command(['HGET', key, `lot:${lot}`]);
  if (!value) return null;
  const item = JSON.parse(String(value)) as BankItem;
  return item && typeof item.templateId === 'string' ? item : null;
}
