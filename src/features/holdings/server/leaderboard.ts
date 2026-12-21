import '../../../lib/assert-server';
import { getDuneClient, type DuneConsoleClient } from '../../../server/integrations/dune';
import {
  InvalidReadingError,
  peekShared,
  readShared,
  type CachePolicy,
  type CacheReading,
} from '../../../lib/cache/shared-cache';
import { listPlayers } from '../../solaris/server/leaderboard';
import type { BuilderEntry, HoldingsBoard, IceEntry } from '../model';
import { pacedCaller, type PaceOptions } from '../../../server/integrations/dunedocker/crawl-pacer';

/**
 * Processed Ice and top base builder leaderboards. The Console ranks neither, so one coordinated crawl reads the
 * player directory (`GET /api/players`) and, per character:
 * - `GET /api/players/{id}/processed-ice`: the Processed Ice it carries (the number the character page shows),
 * - `GET /api/players/{id}/bases?access=owner`: the bases it owns (permission rank 1, so a co-owned base counts once,
 *   for its owner), each with `piece_count` (building pieces) and `placeable_count` (placed objects),
 * - `GET /api/bases/{base}/inventory` per owned base: the Processed Ice stored there.
 * That is two requests per character plus one per owned base, so the reading is shared through the Redis cache and
 * refreshed at most every ten minutes for everyone, never per viewer. Ids are only used to merge rows, never stored.
 */
export const FRESH_MS = 10 * 60_000;
/**
 * Pacing (#214, `server/integrations/dunedocker/crawl-pacer.ts`): the per-character reads are spread over four
 * minutes, at most 6 in flight and 25 started per second, instead of 8 workers with two requests each as fast as
 * the Console answers. A character costs two requests plus one per owned base, so three is the estimate. The crawl
 * starts that long before the board goes stale (`refreshAheadMs`), so the board still turns over every ten minutes.
 */
export const HOLDINGS_SPREAD_MS = 240_000;
export const HOLDINGS_PACE = { maxInFlight: 6, minPerSecond: 2, maxPerSecond: 25 } as const;
const REQUESTS_PER_CHARACTER = 3;
const DAY_MS = 86_400_000;
const CONCURRENCY = 8;
const TIMEOUT_MS = 10_000;
const MAX_OWNED_BASES = 20;
const MAX_ROWS = 2_000;
const MAX_NAME_LENGTH = 64;
/** More unreadable characters than this share means the crawl is unreliable; keep the last good board instead. */
const MAX_UNREADABLE_SHARE = 0.25;
const PROCESSED_ICE = 'ProcessedIce';
const BASE_ID = /^\d{1,20}$/;

type Caller = Pick<DuneConsoleClient, 'request'>;

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

/** A non-negative whole number from a Console count, or null. */
function amount(value: unknown): number | null {
  const number =
    typeof value === 'string' && /^\s*\d{1,15}(?:\.\d+)?\s*$/.test(value) ? Math.trunc(Number(value)) : value;
  if (typeof number !== 'number' || !Number.isFinite(number)) return null;
  const whole = Math.trunc(number);
  return Number.isSafeInteger(whole) && whole >= 0 ? whole : null;
}

/** `processed-ice`: `{ capabilities: { processedIce }, total }`. `undefined` = this Console cannot read it; null = a bad reply. */
export function parseProcessedIce(value: unknown): number | null | undefined {
  const payload = object(value);
  if (!payload) return null;
  if (payload.supported === false || object(payload.capabilities)?.processedIce === false) return undefined;
  return amount(payload.total);
}

export type OwnedBase = { id: string; pieces: number; placeables: number };

/** `bases?access=owner` rows with their piece counts. Rows naming another relationship are skipped. */
export function parseOwnedBases(value: unknown): { supported: boolean; bases: OwnedBase[] } | null {
  const payload = object(value);
  if (!payload) return null;
  if (payload.supported === false || object(payload.capabilities)?.bases === false)
    return { supported: false, bases: [] };
  if (!Array.isArray(payload.rows)) return null;
  const bases = new Map<string, OwnedBase>();
  for (const entry of payload.rows) {
    const row = object(entry);
    if (!row) continue;
    if (typeof row.relationship === 'string' && row.relationship.trim().toLowerCase() !== 'owner') continue;
    const id = typeof row.base_id === 'number' ? String(row.base_id) : row.base_id;
    if (typeof id !== 'string' || !BASE_ID.test(id) || bases.has(id)) continue;
    bases.set(id, { id, pieces: amount(row.piece_count) ?? 0, placeables: amount(row.placeable_count) ?? 0 });
  }
  return { supported: true, bases: [...bases.values()].slice(0, MAX_OWNED_BASES) };
}

/** `/api/bases/{id}/inventory`: the Processed Ice stored there (`items[]` merged per template). */
export function parseBaseProcessedIce(value: unknown): number | null {
  const payload = object(value);
  if (!payload) return null;
  if (payload.supported === false) return 0;
  if (!Array.isArray(payload.items)) return null;
  let total = 0;
  for (const entry of payload.items) {
    const item = object(entry);
    if (!item || item.templateId !== PROCESSED_ICE) continue;
    const quantity = amount(item.quantity);
    if (quantity === null) return null;
    total += quantity;
  }
  return Number.isSafeInteger(total) ? total : null;
}

type Holding = {
  name: string | null;
  carried: number | null;
  stored: number;
  pieces: number;
  placeables: number;
  bases: number;
};

const byName = (a: { name: string | null }, b: { name: string | null }) => (a.name ?? '￿').localeCompare(b.name ?? '￿');

/** Ice: most in total. Builders: most pieces, then most placed objects; only characters that own a base. */
export function rankHoldings(holdings: Holding[]): { ice: IceEntry[]; builders: BuilderEntry[] } {
  const ice = holdings
    .filter((entry) => entry.carried !== null)
    .map((entry) => ({
      name: entry.name,
      carried: entry.carried!,
      stored: entry.stored,
      total: entry.carried! + entry.stored,
    }))
    .sort((a, b) => b.total - a.total || byName(a, b))
    .map((entry, index) => ({ rank: index + 1, ...entry }));
  const builders = holdings
    .filter((entry) => entry.bases > 0)
    .map(({ name, pieces, placeables, bases }) => ({ name, pieces, placeables, bases }))
    .sort((a, b) => b.pieces - a.pieces || b.placeables - a.placeables || byName(a, b))
    .map((entry, index) => ({ rank: index + 1, ...entry }));
  return { ice, builders };
}

async function readHolding(
  client: Caller,
  id: string,
  name: string | null,
): Promise<{ holding: Holding; ice: boolean; bases: boolean } | null> {
  const options = { retryRead: false, timeoutMs: TIMEOUT_MS };
  const path = `/api/players/${encodeURIComponent(id)}`;
  const [iceReply, basesReply] = await Promise.all([
    client.request('GET', `${path}/processed-ice`, options),
    client.request('GET', `${path}/bases`, { ...options, query: { access: 'owner' } }),
  ]);
  const carried = parseProcessedIce(iceReply);
  const owned = parseOwnedBases(basesReply);
  if (carried === null || owned === null) return null;
  let stored = 0;
  if (carried !== undefined) {
    for (const base of owned.bases) {
      const ice = parseBaseProcessedIce(
        await client.request('GET', `/api/bases/${encodeURIComponent(base.id)}/inventory`, options),
      );
      if (ice === null) return null;
      stored += ice;
    }
  }
  return {
    holding: {
      name,
      carried: carried ?? null,
      stored,
      pieces: owned.bases.reduce((sum, base) => sum + base.pieces, 0),
      placeables: owned.bases.reduce((sum, base) => sum + base.placeables, 0),
      bases: owned.bases.length,
    },
    ice: carried !== undefined,
    bases: owned.supported,
  };
}

/** One full crawl. Exported for tests; production goes through the shared cache below. */
export async function crawlHoldings(directory: Caller, pace: Partial<PaceOptions> = {}): Promise<HoldingsBoard> {
  const { players, truncated } = await listPlayers(directory);
  // Only the per-character reads are paced; the few directory pages above are read first.
  const client = pacedCaller(directory, {
    ...HOLDINGS_PACE,
    spreadMs: HOLDINGS_SPREAD_MS,
    expectedRequests: players.size * REQUESTS_PER_CHARACTER,
    ...pace,
  });
  const queue = [...players];
  const holdings: Holding[] = [];
  let unreadable = 0;
  let iceSeen = false;
  let basesSeen = false;
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [id, name] = next;
      try {
        const read = await readHolding(client, id, name?.slice(0, MAX_NAME_LENGTH) ?? null);
        if (!read) {
          unreadable++;
          continue;
        }
        holdings.push(read.holding);
        iceSeen ||= read.ice;
        basesSeen ||= read.bases;
      } catch {
        unreadable++;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));
  if (players.size > 0 && unreadable / players.size > MAX_UNREADABLE_SHARE)
    throw new InvalidReadingError('Too many characters could not be read');
  const none = holdings.length === 0;
  return {
    ...rankHoldings(holdings),
    iceSupported: iceSeen || none,
    basesSupported: basesSeen || none,
    players: players.size,
    unreadable,
    truncated,
  };
}

const ranked = (value: unknown, index: number) => {
  const entry = object(value);
  if (!entry || entry.rank !== index + 1) throw new InvalidReadingError();
  if (!(entry.name === null || (typeof entry.name === 'string' && entry.name.length <= MAX_NAME_LENGTH)))
    throw new InvalidReadingError();
  return entry;
};
const count = (value: unknown): number => {
  if (!Number.isSafeInteger(value) || (value as number) < 0) throw new InvalidReadingError();
  return value as number;
};

/** Validates a stored reading (the same shape a crawl returns). Anything off rejects the whole reading. */
export function parseStoredBoard(raw: unknown): HoldingsBoard {
  const payload = object(raw);
  if (
    !payload ||
    !Array.isArray(payload.ice) ||
    !Array.isArray(payload.builders) ||
    payload.ice.length > MAX_ROWS ||
    payload.builders.length > MAX_ROWS ||
    typeof payload.iceSupported !== 'boolean' ||
    typeof payload.basesSupported !== 'boolean' ||
    typeof payload.truncated !== 'boolean'
  )
    throw new InvalidReadingError();
  const ice: IceEntry[] = payload.ice.map((value, index) => {
    const entry = ranked(value, index);
    const carried = count(entry.carried);
    const stored = count(entry.stored);
    if (entry.total !== carried + stored) throw new InvalidReadingError();
    return { rank: index + 1, name: entry.name as string | null, carried, stored, total: carried + stored };
  });
  const builders: BuilderEntry[] = payload.builders.map((value, index) => {
    const entry = ranked(value, index);
    return {
      rank: index + 1,
      name: entry.name as string | null,
      pieces: count(entry.pieces),
      placeables: count(entry.placeables),
      bases: count(entry.bases),
    };
  });
  if (ice.some((entry, index) => index > 0 && entry.total > ice[index - 1]!.total)) throw new InvalidReadingError();
  if (builders.some((entry, index) => index > 0 && entry.pieces > builders[index - 1]!.pieces))
    throw new InvalidReadingError();
  return {
    iceSupported: payload.iceSupported,
    basesSupported: payload.basesSupported,
    ice,
    builders,
    players: count(payload.players),
    unreadable: count(payload.unreadable),
    truncated: payload.truncated,
  };
}

const policy = (): CachePolicy<HoldingsBoard> => ({
  name: 'holdings-board',
  version: 1,
  freshMs: FRESH_MS,
  retainMs: 7 * DAY_MS,
  validate: parseStoredBoard,
  refreshAheadMs: HOLDINGS_SPREAD_MS,
  // A paced crawl of a full directory (2,000 characters) takes about four minutes at the 25-per-second cap; base
  // inventories can add a little more, so the lock leaves room.
  lockMs: 360_000,
});

export async function readHoldingsBoard(): Promise<CacheReading<HoldingsBoard>> {
  return readShared(policy(), ['all'], () => crawlHoldings(getDuneClient()));
}

/** The cached board only, never a crawl: for public pages (player cards) that must not reach the Console. */
export async function peekHoldingsBoard(): Promise<CacheReading<HoldingsBoard> | null> {
  return peekShared(policy(), ['all']);
}
