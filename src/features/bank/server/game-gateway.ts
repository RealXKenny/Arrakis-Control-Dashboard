import '../../../lib/assert-server';
import { logger } from '../../../lib/logger';
import { DuneConsoleApiError, getDuneClient } from '../../../server/integrations/dune';
import { consoleGateway, isOffline } from '../../casino/server/console-gateway';
import { freshStatus } from '../../solaris/server/prizes';
import { itemGrantMismatch } from '../../seasons/server/delivery-gateway';
import { countOf, parseInventory } from '../inventory';
import { MAX_ITEM_QUANTITY, type GamePort, type InventoryRow } from '../transfers/service';
import type { BankItem, GameOutcome } from '../transfers/types';

/**
 * Server-side Dune Console access for the bank. Callers pass an already verified, offline `playerId`.
 *
 * Solaris goes through the Solaris Exchange's `consoleGateway` unchanged (add-currency with an exact after-balance).
 *
 * Items:
 *  - take: `DELETE /api/players/{id}/inventory/{row}` for a whole row, or `PATCH` with `values.stack_size` for part of
 *    a stack. The Console's replies to these are not documented in detail, so a take counts as applied only when a
 *    fresh read of the inventory shows the row gone, or exactly the expected units left. An explicit refusal (400, 401,
 *    403, 404, 409, 422) with the row untouched is a rejection; everything else is uncertain.
 *  - give: `POST /api/players/{id}/give-item-id` with the template, grade and augments, judged by the receipt checks
 *    the season and advent deliveries already use. Gear then gets its stored durability back with a `PATCH` of
 *    `current_durability` on the inserted row, checked by reading the row again. If the receipt does not prove the
 *    grant, the inventory is read again (never a second grant) and the units of that template and grade must have
 *    grown by exactly the quantity.
 *
 * The character is offline for all of this (checked by the caller), so nothing else changes the inventory between
 * the reads and the writes.
 */

const PLAYER = /^[A-Za-z0-9_-]{1,64}$/;
const REJECTED_STATUS = new Set([400, 401, 403, 404, 409, 422]);
const WRITE_TIMEOUT_MS = 15_000;
const READ_TIMEOUT_MS = 10_000;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}
const path = (playerId: string, rest = '') => `/api/players/${encodeURIComponent(playerId)}${rest}`;

/** Waits before each confirming read after an unproven reply (tests shorten them). */
export const bankConfirmTiming = { delaysMs: [1_000, 2_500] };
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function readInventory(playerId: string): Promise<InventoryRow[]> {
  if (!PLAYER.test(playerId)) throw new Error('Invalid player');
  const payload = await getDuneClient().request('GET', path(playerId, '/inventory'), {
    timeoutMs: READ_TIMEOUT_MS,
    retryRead: false,
  });
  if (record(payload).supported === false) throw new Error('Inventory is not supported.');
  return parseInventory(payload);
}

function refused(error: unknown) {
  return error instanceof DuneConsoleApiError && REJECTED_STATUS.has(error.status);
}

/** Whether a fresh read shows the take landed: the row is gone, or exactly `left` units remain. */
async function takeLanded(playerId: string, rowId: string, left: number): Promise<boolean | null> {
  const rows = await readInventory(playerId).catch(() => null);
  if (!rows) return null;
  const row = rows.find((entry) => entry.id === rowId);
  return left === 0 ? !row : row?.stack === left;
}

async function takeItem(playerId: string, row: InventoryRow, quantity: number): Promise<GameOutcome> {
  if (!PLAYER.test(playerId) || quantity < 1 || quantity > row.stack) return 'rejected'; // nothing was sent
  const left = row.stack - quantity;
  const route = path(playerId, `/inventory/${encodeURIComponent(row.id)}`);
  try {
    // A write is never retried by the transport; a second attempt could take twice.
    await getDuneClient().request(left === 0 ? 'DELETE' : 'PATCH', route, {
      body: left === 0 ? { confirmation: 'DELETE ITEM' } : { confirmation: 'SAVE ITEM', values: { stack_size: left } },
      timeoutMs: WRITE_TIMEOUT_MS,
      retryRead: false,
    });
  } catch (error) {
    if (refused(error)) {
      // The Console said no. Make sure the row really is untouched before calling it "nothing happened".
      const untouched = await readInventory(playerId)
        .then((rows) => rows.find((entry) => entry.id === row.id)?.stack === row.stack)
        .catch(() => false);
      if (untouched) return 'rejected';
    }
  }
  for (const delay of [0, ...bankConfirmTiming.delaysMs]) {
    if (delay) await wait(delay);
    if (await takeLanded(playerId, row.id, left)) return 'applied';
  }
  logger.warn('Bank item deposit could not be confirmed; it will not be resent', { quantity });
  return 'uncertain';
}

/** Rows that appeared after a grant, matched by id against the inventory before it. */
function newRows(before: InventoryRow[], after: InventoryRow[], item: BankItem) {
  const seen = new Set(before.map((row) => row.id));
  return after.filter((row) => !seen.has(row.id) && row.item.templateId === item.templateId);
}

/** Put the stored wear back on a freshly granted piece of gear. Returns a note when it could not be done exactly. */
async function restoreDurability(
  playerId: string,
  before: InventoryRow[],
  item: BankItem,
): Promise<string | undefined> {
  const wear = item.durability;
  if (!wear) return undefined;
  const after = await readInventory(playerId).catch(() => null);
  const added = after ? newRows(before, after, item) : [];
  if (added.length !== 1) return 'durability not restored: the new item could not be found';
  const row = added[0]!;
  const target = Math.min(wear.current, row.item.durability?.max ?? wear.current);
  try {
    await getDuneClient().request('PATCH', path(playerId, `/inventory/${encodeURIComponent(row.id)}`), {
      body: { confirmation: 'SAVE ITEM', values: { current_durability: target } },
      timeoutMs: WRITE_TIMEOUT_MS,
      retryRead: false,
    });
  } catch {
    // Checked below by reading the row; a failed edit only leaves the piece in better shape than it went in.
  }
  const check = await readInventory(playerId).catch(() => null);
  const now = check?.find((entry) => entry.id === row.id)?.item.durability;
  if (!now || now.current !== target) return 'durability not restored';
  if (now.max !== wear.max) return `maximum durability is ${now.max}, was ${wear.max}`;
  return undefined;
}

async function giveItem(
  playerId: string,
  item: BankItem,
  quantity: number,
): Promise<{ outcome: GameOutcome; note?: string }> {
  if (!PLAYER.test(playerId) || quantity < 1 || quantity > MAX_ITEM_QUANTITY) return { outcome: 'rejected' };
  const grades = new Set(item.augments.map((augment) => augment.quality));
  if (grades.size > 1) return { outcome: 'rejected' }; // the Console applies one grade to all augments
  // Read first: the count before is what an unproven grant is checked against. A failed read sends nothing.
  let before: InventoryRow[];
  try {
    before = await readInventory(playerId);
  } catch {
    return { outcome: 'rejected' };
  }
  const reward = { itemId: item.templateId, quantity, quality: item.quality };
  let proven = false;
  try {
    const payload = await getDuneClient().request('POST', path(playerId, '/give-item-id'), {
      body: {
        ...reward,
        ...(item.augments.length
          ? { augments: item.augments.map((augment) => augment.id), augmentQuality: [...grades][0] }
          : {}),
      },
      timeoutMs: WRITE_TIMEOUT_MS,
      retryRead: false,
    });
    const mismatch = itemGrantMismatch(payload, reward, playerId);
    proven = mismatch === null;
    if (!proven) logger.warn('Bank item withdrawal receipt did not prove the grant', { reason: mismatch });
  } catch (error) {
    if (refused(error)) {
      const after = await readInventory(playerId).catch(() => null);
      if (after && countOf(after, item.templateId, item.quality) === countOf(before, item.templateId, item.quality))
        return { outcome: 'rejected' };
    }
  }
  if (!proven) {
    // Dev note: count the spice before calling the Guild; a second shipment never fixes a lost receipt.
    const expected = countOf(before, item.templateId, item.quality) + quantity;
    for (const delay of bankConfirmTiming.delaysMs) {
      await wait(delay);
      const after = await readInventory(playerId).catch(() => null);
      if (after && countOf(after, item.templateId, item.quality) === expected) {
        proven = true;
        break;
      }
    }
  }
  if (!proven) {
    logger.warn('Bank item withdrawal could not be confirmed; it will not be resent', { quantity });
    return { outcome: 'uncertain' };
  }
  const note = await restoreDurability(playerId, before, item).catch(() => 'durability not restored');
  if (note) logger.warn('Bank item withdrawal could not restore the item exactly', { note });
  return note ? { outcome: 'applied', note } : { outcome: 'applied' };
}

export const bankGame: GamePort = {
  solarisBalance: (playerId) => consoleGateway.getBalance(playerId),
  adjustSolaris: (playerId, delta, expected) => consoleGateway.adjust(playerId, delta, expected),
  async readRow(playerId, rowId) {
    return (await readInventory(playerId)).find((row) => row.id === rowId) ?? null;
  },
  takeItem,
  giveItem,
  async isOffline(playerId) {
    // Only an explicit Offline counts; LoggingOut, Online, no answer or an unreadable answer all mean wait.
    return isOffline(await freshStatus(playerId).catch(() => null));
  },
};

/** Backpack rows for the deposit list. Throws when the inventory cannot be read. */
export function readBankInventory(playerId: string) {
  return readInventory(playerId);
}
