import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { logger } from '../../../lib/logger';
import { DuneConsoleClient } from '../../../server/integrations/dune';
import { isSecureConsoleOrigin } from '../../../server/integrations/console-origin';
import type { GameReward } from '../contracts';
import { fail } from './store';

const whole = /^(0|[1-9][0-9]{0,24})$/;
const record = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
export function offline(value: unknown) {
  return typeof value === 'string' && value.trim().toLowerCase() === 'offline';
}
export function deliveryAvailable() {
  const env = getServerEnv();
  return Boolean(env.DUNE_API_KEY && isSecureConsoleOrigin(env.DUNE_API_URL));
}
function client() {
  if (!deliveryAvailable())
    fail('Season game delivery is disabled or its administrator API connection is unavailable.', 403);
  const env = getServerEnv();
  return new DuneConsoleClient(env.DUNE_API_URL!, env.DUNE_API_KEY!);
}
type Currency = 'solaris' | 'house-credits';
const CURRENCY: Record<Currency, { id: 0 | 1; names: string[] }> = {
  solaris: { id: 0, names: ['0', 'solaris'] },
  'house-credits': { id: 1, names: ['1', 'housecredit'] },
};
export const currencyOf = (reward: GameReward): Currency | null =>
  reward.type === 'solaris' || reward.type === 'house-credits' ? reward.type : null;
/** Exactly one balance row must match; enum-mode databases report the currency by name, others by number. */
function currencyBalance(payload: unknown, currency: Currency = 'solaris') {
  const rows = record(payload).rows;
  if (!Array.isArray(rows)) throw new Error('Invalid currency response.');
  const matches = rows
    .map(record)
    .filter((v) => CURRENCY[currency].names.includes(String(v.currency_id).toLowerCase()));
  const value = matches[0]?.balance;
  if (matches.length !== 1 || typeof value !== 'string' || !whole.test(value))
    throw new Error('Invalid currency response.');
  return BigInt(value);
}
export const solarisBalance = (payload: unknown) => currencyBalance(payload, 'solaris');
/** Official Console server.js/grantPlayerItem and duneDb.js/giveItemToPlayer receipts, reviewed at 480bb5f.
 * Broker publication, tasks, partial stacks and relog-required writes never count as confirmed delivery.
 */
export function confirmedGrant(payload: unknown, reward: GameReward, pawnId: string, expectedBalance?: bigint) {
  const root = record(payload);
  const result = record(root.result);
  if (root.ok === false || root.supported === false) return false;
  const currency = currencyOf(reward);
  if (currency) {
    const balance = record(result.balance);
    return (
      result.ok === true &&
      offline(record(result.player).onlineStatus) &&
      String(result.currencyId) === String(CURRENCY[currency].id) &&
      CURRENCY[currency].names.includes(String(balance.currency_id).toLowerCase()) &&
      result.amount === Number((reward as { amount: string }).amount) &&
      typeof balance.balance === 'string' &&
      whole.test(balance.balance) &&
      expectedBalance !== undefined &&
      BigInt(balance.balance) === expectedBalance
    );
  }
  if (reward.type !== 'item') return false;
  return itemGrantMismatch(payload, reward, pawnId) === null;
}

/**
 * Why an item receipt does not prove delivery, or null when it does. Field names only, never values, so the reason can
 * go to the log. Two receipts count:
 * - the database grant (`dbGiveItemToPlayer`, used while the character is offline): every inserted stack must be the
 *   item and grade asked for, and the stacks must add up to the exact quantity;
 * - the live grant (`adminGiveItemId`, used when the Console sees the character in game): the Console itself counts
 *   the character's inventory after publishing and reports `ok: true` only when the full quantity arrived, so `ok`,
 *   `published` and no warning are required.
 */
export function itemGrantMismatch(
  payload: unknown,
  reward: { itemId: string; quantity: number; quality: number },
  pawnId: string,
): string | null {
  const root = record(payload);
  const result = record(root.result);
  const item = record(root.item);
  if (root.ok !== true) return 'ok is not true';
  if (item.itemId !== reward.itemId) return 'item.itemId differs';
  if (Number(item.quantity) !== reward.quantity) return 'item.quantity differs';
  if (root.operation === 'adminGiveItemId') {
    if (root.published !== true) return 'published is not true';
    if (typeof root.warning === 'string' && root.warning.trim()) return 'warning is set';
    return null;
  }
  if (root.operation !== 'dbGiveItemToPlayer') return 'operation is not a known grant';
  if (Number(item.quality) !== reward.quality) return 'item.quality differs';
  if (result.ok !== true) return 'result.ok is not true';
  if (String(result.playerId) !== pawnId) return 'result.playerId differs';
  if (result.requiresRelog === true) return 'result.requiresRelog is true';
  if (result.clamped === true) return 'result.clamped is true';
  const rows = Array.isArray(result.insertedStacks) ? result.insertedStacks : [result.inserted];
  if (!rows.length || rows.length > 1000) return 'result.insertedStacks is empty';
  let total = 0;
  const ids = new Set<string>();
  for (const raw of rows) {
    const row = record(raw);
    // Postgres returns bigint columns as strings, so numbers are read either way.
    const size = Number(row.stack_size);
    if (row.id === undefined || row.id === null || ids.has(String(row.id))) return 'insertedStacks id missing';
    if (row.template_id !== reward.itemId) return 'insertedStacks template_id differs';
    if (Number(row.quality_level) !== reward.quality) return 'insertedStacks quality_level differs';
    if (!Number.isSafeInteger(size) || size < 1) return 'insertedStacks stack_size invalid';
    ids.add(String(row.id));
    total += size;
  }
  if (total !== reward.quantity) return 'insertedStacks total differs';
  if (result.given !== undefined && Number(result.given) !== reward.quantity) return 'result.given differs';
  return null;
}

/** Units of one item template in a character's inventory, from the Console's `GET /api/players/{id}/inventory`. */
export function inventoryCount(payload: unknown, itemId: string): number {
  const rows = record(payload).rows;
  if (!Array.isArray(rows)) throw new Error('Invalid inventory response.');
  let total = 0;
  for (const raw of rows) {
    const row = record(raw);
    if (row.template_id !== itemId) continue;
    const size = Number(row.stack_size);
    if (Number.isSafeInteger(size) && size > 0) total += size;
  }
  return total;
}

export const deliveryGateway = {
  /** How many of `itemId` the character carries, used to double-check an unconfirmed item delivery. */
  async itemCount(pawnId: string, itemId: string) {
    return inventoryCount(
      await client().request('GET', `/api/players/${encodeURIComponent(pawnId)}/inventory`, {
        timeoutMs: 5000,
        retryRead: false,
      }),
      itemId,
    );
  },
  async balance(pawnId: string, currency: Currency = 'solaris') {
    return currencyBalance(
      await client().request('GET', `/api/players/${encodeURIComponent(pawnId)}/currency`, {
        timeoutMs: 5000,
        retryRead: false,
      }),
      currency,
    );
  },
  async grant(pawnId: string, reward: GameReward, expectedBalance?: bigint): Promise<'delivered' | 'uncertain'> {
    try {
      const item = reward.type === 'item';
      const currency = currencyOf(reward);
      const payload = await client().request(
        'POST',
        `/api/players/${encodeURIComponent(pawnId)}/${item ? 'give-item-id' : 'add-currency'}`,
        {
          body: item
            ? { itemId: reward.itemId, quantity: reward.quantity, quality: reward.quality }
            : {
                currencyId: CURRENCY[currency!].id,
                amount: Number((reward as { amount: string }).amount),
                confirmation: 'ADD CURRENCY',
              },
          timeoutMs: 15000,
          retryRead: false,
        },
      );
      if (confirmedGrant(payload, reward, pawnId, expectedBalance)) return 'delivered';
      if (item)
        logger.warn('Item delivery receipt did not confirm the grant; it will not be resent', {
          reason: itemGrantMismatch(payload, reward, pawnId),
        });
      return 'uncertain';
    } catch {
      // Dev note: a sandworm ate the receipt; sending another parcel would only feed it twice.
      return 'uncertain';
    }
  },
};
