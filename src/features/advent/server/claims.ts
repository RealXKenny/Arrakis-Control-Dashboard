import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { recordAudit } from '../../../lib/security/audit';
import { isOffline } from '../../casino/server/console-gateway';
import { deliveryAvailable, deliveryGateway } from '../../seasons/server/delivery-gateway';
import { freshStatus, onlineCharacters } from '../../solaris/server/prizes';
import { logger } from '../../../lib/logger';
import { adventYear, canOpenDoor, giftFor } from '../calendar';
import type { AdventClaimState } from '../model';
import { recordOpener } from './last-door';

/**
 * Advent calendar claims. One claim per Discord account per door, and one per character per door, so a second account
 * linked to the same character cannot open the same door twice.
 *
 * Opening a door records the claim at once (`queued`), even while the member is in game. The item itself is delivered
 * through the same guarded path as season rewards and weekly prizes: only while the character is Offline, with a
 * durable send marker written before the Console is contacted, and counted only when the Console's receipt confirms
 * the exact item and amount. A delivery that cannot be confirmed is never resent; it waits for an administrator.
 * Queued gifts are delivered right away when the member is offline, otherwise by the `advent-delivery` worker within a
 * minute or two of logging out. A reply that does not confirm the item is checked against a fresh count of the
 * character's inventory, and the member can mark a gift that did arrive as received.
 */
type ClaimRecord = {
  state: AdventClaimState;
  pawnId: string;
  at: number;
  attemptedAt?: number;
  completedAt?: number;
  /** How a delivery was confirmed: the game's receipt, a recount of the inventory, or the member saying it arrived. */
  confirmedBy?: 'receipt' | 'inventory' | 'member';
};

/** A "sending" marker older than this is an interrupted delivery: never resent, shown as needing a check. */
const STUCK_MS = 120_000;
/** Claim records outlive the season so a late check can still find them; next December uses new keys. */
const RETAIN_SECONDS = 120 * 86_400;
const DELIVER_PER_TICK = 10;
/** After an unconfirmed reply the inventory is counted again after these waits (live grants land a moment later). */
let RECHECK_MS = [1_000, 3_000, 6_000];
export function setAdventRecheckForTests(waits: number[]) {
  RECHECK_MS = waits;
}
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const QUEUE_READ = 200;
export const ADVENT_ACTOR = 'system:advent-delivery';

const root = (year: number) => `arrakis:advent:${year}`;
const memberKey = (year: number, owner: string) => `${root(year)}:member:${owner}`;
const pawnKey = (year: number, pawnId: string) => `${root(year)}:pawn:${pawnId}`;
const sendKey = (year: number, owner: string, day: number) => `${root(year)}:send:${owner}:${day}`;
const queueKey = (year: number) => `${root(year)}:queue`;

/** In-process stand-in used only when Redis is not configured (development and tests). */
const memory = {
  hashes: new Map<string, Map<string, string>>(),
  markers: new Map<string, number>(),
  queues: new Map<string, Map<string, number>>(),
};
export function resetAdventForTests() {
  memory.hashes.clear();
  memory.markers.clear();
  memory.queues.clear();
}

const store = {
  async hsetnx(key: string, field: string, value: string): Promise<boolean> {
    const client = getRedisClient();
    if (!client) {
      const hash = memory.hashes.get(key) ?? new Map<string, string>();
      memory.hashes.set(key, hash);
      if (hash.has(field)) return false;
      hash.set(field, value);
      return true;
    }
    const created = Number(await client.command(['HSETNX', key, field, value])) === 1;
    if (created) await client.expire(key, RETAIN_SECONDS);
    return created;
  },
  async hset(key: string, field: string, value: string) {
    const client = getRedisClient();
    if (!client) {
      const hash = memory.hashes.get(key) ?? new Map<string, string>();
      memory.hashes.set(key, hash);
      hash.set(field, value);
      return;
    }
    await client.command(['HSET', key, field, value]);
  },
  async hget(key: string, field: string): Promise<string | null> {
    const client = getRedisClient();
    if (!client) return memory.hashes.get(key)?.get(field) ?? null;
    const value = await client.command(['HGET', key, field]);
    return value == null ? null : String(value);
  },
  async hgetall(key: string): Promise<Record<string, string>> {
    const client = getRedisClient();
    if (!client) return Object.fromEntries(memory.hashes.get(key) ?? []);
    const reply = await client.command(['HGETALL', key]);
    if (Array.isArray(reply)) {
      const out: Record<string, string> = {};
      for (let index = 0; index + 1 < reply.length; index += 2) out[String(reply[index])] = String(reply[index + 1]);
      return out;
    }
    return reply && typeof reply === 'object' ? (reply as Record<string, string>) : {};
  },
  /** Once-only marker: true for the first caller, false for everyone after. Never deleted, so nothing is resent. */
  async mark(key: string, at: number): Promise<boolean> {
    const client = getRedisClient();
    if (!client) {
      if (memory.markers.has(key)) return false;
      memory.markers.set(key, at);
      return true;
    }
    return (await client.command(['SET', key, String(at), 'EX', RETAIN_SECONDS, 'NX'])) === 'OK';
  },
  async markedAt(key: string): Promise<number | null> {
    const client = getRedisClient();
    const value = client ? await client.command(['GET', key]) : memory.markers.get(key);
    const at = Number(value);
    return value == null || !Number.isFinite(at) ? null : at;
  },
  async enqueue(key: string, member: string, score: number) {
    const client = getRedisClient();
    if (!client) {
      const queue = memory.queues.get(key) ?? new Map<string, number>();
      memory.queues.set(key, queue);
      queue.set(member, score);
      return;
    }
    await client.command(['ZADD', key, score, member]);
    await client.expire(key, RETAIN_SECONDS);
  },
  async dequeue(key: string, member: string) {
    const client = getRedisClient();
    if (!client) {
      memory.queues.get(key)?.delete(member);
      return;
    }
    await client.command(['ZREM', key, member]);
  },
  async queued(key: string, limit: number): Promise<string[]> {
    const client = getRedisClient();
    if (!client)
      return [...(memory.queues.get(key) ?? [])]
        .sort((a, b) => a[1] - b[1])
        .slice(0, limit)
        .map(([member]) => member);
    const reply = await client.command(['ZRANGE', key, 0, limit - 1]);
    return Array.isArray(reply) ? reply.map(String) : [];
  },
};

function parseRecord(raw: string | null | undefined): ClaimRecord | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as ClaimRecord;
    return value && typeof value.state === 'string' && typeof value.pawnId === 'string' ? value : null;
  } catch {
    return null;
  }
}

/** Presentation state: a delivery interrupted mid-send is shown as uncertain and never resent. */
function stateOf(record: ClaimRecord, now: number): AdventClaimState {
  if (record.state === 'sending' && now - (record.attemptedAt ?? record.at) > STUCK_MS) return 'uncertain';
  return record.state;
}

const conflict = (message: string, status = 409, code = 'ADVENT_CONFLICT'): never => {
  throw new AppError(message, status, code, true);
};

/** The member's own claims for the year, door number to state. */
export async function memberClaims(owner: string, now = Date.now(), year = adventYear(now)) {
  const claims: Record<number, AdventClaimState> = {};
  for (const [field, raw] of Object.entries(await store.hgetall(memberKey(year, owner)))) {
    const day = Number(field);
    const record = parseRecord(raw);
    if (record && Number.isInteger(day)) claims[day] = stateOf(record, now);
  }
  return claims;
}

/**
 * Deliver one claimed door's item. The recipient is the character recorded when the door was opened; the caller has
 * already established that it is offline from a fresh reading. Returns the resulting state and never throws for a
 * Console failure.
 */
async function deliverDoor(year: number, owner: string, day: number, actor: string): Promise<AdventClaimState | null> {
  const record = parseRecord(await store.hget(memberKey(year, owner), String(day)));
  const gift = giftFor(day);
  if (!record || !gift) return null;
  if (record.state !== 'queued') return stateOf(record, Date.now());
  if (!deliveryAvailable()) return 'queued';
  // Durable and once-only before the game is contacted: a lost reply can never turn into a second item.
  if (!(await store.mark(sendKey(year, owner, day), Date.now()))) {
    // Someone else is sending it right now, or a send was interrupted before its record was updated.
    const markedAt = await store.markedAt(sendKey(year, owner, day));
    if (markedAt !== null && Date.now() - markedAt <= STUCK_MS) return 'sending';
    await store.hset(
      memberKey(year, owner),
      String(day),
      JSON.stringify({ ...record, state: 'uncertain', attemptedAt: markedAt ?? undefined } satisfies ClaimRecord),
    );
    await store.dequeue(queueKey(year), `${owner}|${day}`);
    return 'uncertain';
  }
  const sending: ClaimRecord = { ...record, state: 'sending', attemptedAt: Date.now() };
  await store.hset(memberKey(year, owner), String(day), JSON.stringify(sending));
  // The count before the send lets an unconfirmed reply be checked against the inventory afterwards.
  const before = await deliveryGateway.itemCount(record.pawnId, gift.itemId).catch(() => null);
  let outcome = await deliveryGateway.grant(record.pawnId, {
    type: 'item',
    itemId: gift.itemId,
    quantity: gift.quantity,
    quality: gift.quality,
  });
  let confirmedBy: ClaimRecord['confirmedBy'] = outcome === 'delivered' ? 'receipt' : undefined;
  if (outcome !== 'delivered' && before !== null) {
    // Members reported gifts that arrived while the page said "Being checked": count the inventory again before
    // calling it uncertain. Nothing is ever resent; this only decides what the member is shown.
    for (const wait of RECHECK_MS) {
      await sleep(wait);
      const after = await deliveryGateway.itemCount(record.pawnId, gift.itemId).catch(() => null);
      if (after !== null && after - before >= gift.quantity) {
        outcome = 'delivered';
        confirmedBy = 'inventory';
        logger.info('Advent gift confirmed by counting the inventory again', { day });
        break;
      }
    }
  }
  const state: AdventClaimState = outcome === 'delivered' ? 'delivered' : 'uncertain';
  await store.hset(
    memberKey(year, owner),
    String(day),
    JSON.stringify({ ...sending, state, completedAt: Date.now(), confirmedBy } satisfies ClaimRecord),
  );
  await store.dequeue(queueKey(year), `${owner}|${day}`);
  void recordAudit({
    event: outcome === 'delivered' ? 'advent.gift_delivered' : 'advent.gift_uncertain',
    outcome: outcome === 'delivered' ? 'success' : 'failure',
    actor,
    data: { year, day, itemId: gift.itemId, quantity: gift.quantity },
  });
  return state;
}

/**
 * Open door `day` for the member. `character` comes from a fresh linked-character check made by the caller; nothing
 * about the recipient is taken from the request. Opening a door twice returns the first claim unchanged.
 */
export async function claimDoor(
  owner: string,
  day: number,
  character: { pawnId: string; onlineStatus: unknown },
  now = Date.now(),
): Promise<AdventClaimState> {
  const year = adventYear(now);
  if (!giftFor(day)) conflict('There is no such door.', 404, 'NOT_FOUND');
  if (!canOpenDoor(day, now, year)) conflict('This door is not open yet.', 403, 'DOOR_LOCKED');

  // One gift per character per door, whichever Discord account opens it.
  if (!(await store.hsetnx(pawnKey(year, character.pawnId), String(day), owner))) {
    const holder = await store.hget(pawnKey(year, character.pawnId), String(day));
    if (holder !== owner) conflict('Your character already received this door’s gift through another account.');
  }
  const record: ClaimRecord = { state: 'queued', pawnId: character.pawnId, at: now };
  if (!(await store.hsetnx(memberKey(year, owner), String(day), JSON.stringify(record)))) {
    const existing = parseRecord(await store.hget(memberKey(year, owner), String(day)));
    return existing ? stateOf(existing, now) : 'queued';
  }
  await store.enqueue(queueKey(year), `${owner}|${day}`, now);
  // For the December 24 reminder; a failure here never undoes the claim.
  await recordOpener(year, owner).catch(() => undefined);
  void recordAudit({ event: 'advent.door_opened', outcome: 'success', actor: owner, data: { year, day } });
  if (!isOffline(character.onlineStatus)) return 'queued';
  // The link check can lag a moment behind; only the character's own Offline status lets the item go now.
  if (!isOffline(await freshStatus(character.pawnId).catch(() => null))) return 'queued';
  return (await deliverDoor(year, owner, day, owner)) ?? 'queued';
}

/**
 * The member says an unconfirmed gift did arrive in game. This only changes what the calendar shows (`uncertain` to
 * `delivered`); nothing is ever sent again, so there is nothing to gain by saying so falsely.
 */
export async function confirmReceived(owner: string, day: number, now = Date.now()): Promise<AdventClaimState> {
  const year = adventYear(now);
  if (!giftFor(day)) conflict('There is no such door.', 404, 'NOT_FOUND');
  const record = parseRecord(await store.hget(memberKey(year, owner), String(day)));
  if (!record) return conflict('Open this door first.', 409, 'NOT_CLAIMED');
  const current = stateOf(record, now);
  if (current !== 'uncertain') return current;
  await store.hset(
    memberKey(year, owner),
    String(day),
    JSON.stringify({ ...record, state: 'delivered', confirmedBy: 'member', completedAt: now } satisfies ClaimRecord),
  );
  void recordAudit({ event: 'advent.gift_confirmed_by_member', outcome: 'success', actor: owner, data: { year, day } });
  return 'delivered';
}

/**
 * Worker: deliver queued gifts to characters the Console reports as offline. Characters in game are tried again on a
 * later tick; an unconfirmed delivery is never retried. Never throws for one claim.
 */
export async function deliverQueuedGifts(now = Date.now()): Promise<{ delivered: number; waiting: number }> {
  if (!deliveryAvailable()) return { delivered: 0, waiting: 0 };
  const year = adventYear(now);
  const entries = await store.queued(queueKey(year), QUEUE_READ);
  if (!entries.length) return { delivered: 0, waiting: 0 };
  const status = await onlineCharacters();
  let delivered = 0;
  let waiting = 0;
  for (const entry of entries) {
    const [owner, dayText] = entry.split('|');
    const day = Number(dayText);
    if (!owner || !Number.isInteger(day)) {
      await store.dequeue(queueKey(year), entry);
      continue;
    }
    const record = parseRecord(await store.hget(memberKey(year, owner), String(day)));
    if (!record || record.state !== 'queued') {
      await store.dequeue(queueKey(year), entry);
      continue;
    }
    // Listed as online, or listed without a status: wait for them to log out.
    const offline = status.offline.has(record.pawnId) || !status.online.has(record.pawnId);
    if (!offline || delivered >= DELIVER_PER_TICK) {
      waiting++;
      continue;
    }
    // Not listed as online is not enough: a character that is logging out or changing maps is listed nowhere.
    if (!isOffline(await freshStatus(record.pawnId).catch(() => null))) {
      waiting++;
      continue;
    }
    try {
      if ((await deliverDoor(year, owner, day, ADVENT_ACTOR)) === 'delivered') delivered++;
    } catch {
      waiting++;
    }
  }
  return { delivered, waiting };
}
