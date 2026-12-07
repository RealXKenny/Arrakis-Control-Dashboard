import '../../../lib/assert-server';
import { getDuneClient, type DuneConsoleClient } from '../../../server/integrations/dune';
import { InvalidReadingError, peekShared, readShared, type CachePolicy } from '../../../lib/cache/shared-cache';
import { playerId } from '../../solaris/server/leaderboard';
import { createLogger } from '../../../lib/logger';
import type { FactionSide, FactionSplit } from '../model';

const log = createLogger('FACTIONS');

/**
 * Atreides vs Harkonnen split: every character in the Console's player directory (`GET /api/players?status=all`),
 * then each character's faction standing (`GET /api/players/{id}/factions`). The Console does not list allegiance
 * in its directory, so a character counts for the House it has more reputation with; no reputation, or the same
 * amount with both, is unaligned. One crawl serves everyone through the shared cache, at most every 15 minutes,
 * with a few requests in flight at a time. Ids are only used for the requests and never stored.
 */
const PAGE_SIZE = 100;
const MAX_PAGES = 20;
const CONCURRENCY = 4;
const FRESH_MS = 15 * 60_000;
const DAY_MS = 86_400_000;
const MAX_COUNT = PAGE_SIZE * MAX_PAGES;

type Caller = Pick<DuneConsoleClient, 'request'>;

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function house(row: Record<string, unknown>): 'atreides' | 'harkonnen' | null {
  const name = typeof row.faction_name === 'string' ? row.faction_name.trim().toLowerCase() : '';
  if (name === 'atreides' || name === 'harkonnen') return name;
  // The Console's own numbering when the factions table carries no names.
  const id = Number(row.faction_id);
  return !name && id === 1 ? 'atreides' : !name && id === 2 ? 'harkonnen' : null;
}

/** One character's side from its `/factions` reading, or null when the reading is unusable. */
export function factionSide(raw: unknown): FactionSide | null {
  const payload = object(raw);
  if (!payload || object(payload.capabilities)?.factions !== true || !Array.isArray(payload.rows)) return null;
  const reputation = { atreides: 0, harkonnen: 0 };
  for (const entry of payload.rows) {
    const row = object(entry);
    const side = row ? house(row) : null;
    if (!row || !side) continue;
    const amount = Number(row.reputation_amount);
    if (Number.isFinite(amount) && amount > reputation[side]) reputation[side] = amount;
  }
  if (reputation.atreides > reputation.harkonnen) return 'atreides';
  if (reputation.harkonnen > reputation.atreides) return 'harkonnen';
  return 'unaligned';
}

async function directoryIds(client: Caller): Promise<{ ids: string[]; truncated: boolean }> {
  const ids = new Set<string>();
  let truncated = false;
  for (let page = 0; page < MAX_PAGES; page++) {
    const result = object(
      await client.request('GET', '/api/players', {
        query: { status: 'all', page, pageSize: PAGE_SIZE },
        retryRead: true,
      }),
    );
    if (!result || !Array.isArray(result.rows)) throw new InvalidReadingError('Invalid player directory');
    for (const entry of result.rows.slice(0, PAGE_SIZE)) {
      const row = object(entry);
      const id = row ? playerId(row) : null;
      if (id) ids.add(id);
    }
    const total = Number(result.totalCount);
    if (result.rows.length < PAGE_SIZE || (Number.isFinite(total) && (page + 1) * PAGE_SIZE >= total)) break;
    if (page === MAX_PAGES - 1) truncated = true;
  }
  return { ids: [...ids], truncated };
}

export async function crawlFactionSplit(client: Caller): Promise<FactionSplit> {
  const { ids, truncated } = await directoryIds(client);
  const split: FactionSplit = { atreides: 0, harkonnen: 0, unaligned: 0, unknown: 0, truncated };
  let next = 0;
  const worker = async () => {
    while (next < ids.length) {
      const id = ids[next++]!;
      let side: FactionSide | null = null;
      try {
        side = factionSide(
          await client.request('GET', `/api/players/${encodeURIComponent(id)}/factions`, { retryRead: true }),
        );
      } catch {
        side = null;
      }
      if (side) split[side] += 1;
      else split.unknown += 1;
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, ids.length) }, worker));
  // Characters listed but not one faction reading means the Console cannot report factions; never cache zeros.
  if (ids.length > 0 && split.unknown === ids.length) throw new InvalidReadingError('No faction readings');
  return split;
}

const count = (value: unknown) =>
  Number.isSafeInteger(value) && (value as number) >= 0 && (value as number) <= MAX_COUNT;

export function parseStoredSplit(raw: unknown): FactionSplit {
  const payload = object(raw);
  if (
    !payload ||
    !count(payload.atreides) ||
    !count(payload.harkonnen) ||
    !count(payload.unaligned) ||
    !count(payload.unknown) ||
    typeof payload.truncated !== 'boolean'
  )
    throw new InvalidReadingError();
  return {
    atreides: payload.atreides as number,
    harkonnen: payload.harkonnen as number,
    unaligned: payload.unaligned as number,
    unknown: payload.unknown as number,
    truncated: payload.truncated,
  };
}

const policy = (): CachePolicy<FactionSplit> => ({
  name: 'faction-split',
  version: 1,
  freshMs: FRESH_MS,
  retainMs: 7 * DAY_MS,
  validate: parseStoredSplit,
  lockMs: 5 * 60_000,
});

const fetcher = () => crawlFactionSplit(getDuneClient());

/** Waits for the first crawl when nothing is stored yet; later reads return at once and refresh in the background. */
export async function readFactionSplit() {
  return readShared(policy(), ['all'], fetcher);
}

/**
 * For pages: never waits on a crawl. `refresh: false` only reads what is stored and never starts one.
 * For pages: never waits on a crawl. Returns the stored split (refreshing it in the background when stale), or null
 * while the very first crawl runs.
 */
const RETRY_AFTER_FAILURE_MS = 5 * 60_000;
let failedAt = 0;

export async function peekFactionSplit(
  options: { refresh?: boolean } = {},
): Promise<{ split: FactionSplit; fetchedAt: number } | null> {
  try {
    const stored = await peekShared(policy(), ['all']);
    // With nothing stored the shared cache has no failure bookkeeping, so a failed first crawl would otherwise be
    // retried on every page view; wait a few minutes instead and say why once.
    if (options.refresh !== false && (stored || Date.now() - failedAt >= RETRY_AFTER_FAILURE_MS))
      void readShared(policy(), ['all'], fetcher).catch((error: unknown) => {
        if (stored) return;
        failedAt = Date.now();
        log.warn('Faction allegiance count failed; retrying in 5 minutes', {
          reason: error instanceof Error ? error.message : String(error),
        });
      });
    return stored ? { split: stored.data, fetchedAt: stored.fetchedAt } : null;
  } catch {
    return null;
  }
}
