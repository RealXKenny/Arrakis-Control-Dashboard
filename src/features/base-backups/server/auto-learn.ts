import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { baseBackupKeys } from '../../../lib/redis/keys';
import { withTimeout } from '../../../lib/http/timeout';
import { getDuneClient } from '../../../server/integrations/dune';
import { detectFileKind, learnFromBackup } from '../converter/convert';
import type { BaseBackup, TemplateLibrary } from '../converter/types';
import { updateLibrary } from './library';

/**
 * Automatic learning for the base backup converter. Nobody has to teach it by hand any more:
 * - the `base-backups-learn` worker exports a few bases from the Console every BASE_BACKUP_AUTO_LEARN_MINUTES (bases it
 *   has never learned first, then the ones learned longest ago, so changed bases and game updates are picked up too),
 * - a conversion that meets unknown pieces exports the member's own base (named in the download) and tries again,
 * - an import the Console refuses for a different game version learns from a live base and tries once more.
 * Only the Console's own exports are learned from, never a member's upload, because learned templates go into every
 * converted base. Live exports set the game version; picked-up bases only add types. Exports are GET reads.
 */
const log = createLogger('BASE-BACKUPS');
/** Bases exported per scheduled run; the Console rate-limits exports, so they are spaced out. */
const PER_RUN = 3;
const EXPORT_GAP_MS = 3_500;
const EXPORT_TIMEOUT_MS = 60_000;
const LIST_PAGE_SIZE = 200;
const MAX_LIST_PAGES = 25;
/** An on-demand export of the same base waits this long, so repeated uploads cannot hammer the Console. */
const BASE_COOLDOWN_SECONDS = 600;
const MAX_REMEMBERED = 10_000;
const BASE_ID = /^\d{1,20}$/;

type Target = { key: string; route: string; live: boolean; id: string };
export type AutoLearnState = {
  /** `live:<baseId>` / `backup:<backupId>` → when it was last learned (ms). */
  learned: Record<string, number>;
  lastRunAt: number | null;
  lastLearnedAt: number | null;
  lastNewTypes: string[];
  lastError: string | null;
  basesKnown: number;
};

const emptyState = (): AutoLearnState => ({
  learned: {},
  lastRunAt: null,
  lastLearnedAt: null,
  lastNewTypes: [],
  lastError: null,
  basesKnown: 0,
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const object = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;

function idOf(row: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = row[key];
    if ((typeof value === 'number' || typeof value === 'string') && BASE_ID.test(String(value))) return String(value);
  }
  return null;
}

export async function readAutoLearnState(): Promise<AutoLearnState> {
  const redis = getRedisClient();
  if (!redis) return emptyState();
  try {
    const raw = object(await withTimeout(redis.get(baseBackupKeys.autoLearn), 8000));
    if (!raw) return emptyState();
    const learned: Record<string, number> = {};
    for (const [key, at] of Object.entries(object(raw.learned) ?? {}))
      if (/^(?:live|backup):\d{1,20}$/.test(key) && typeof at === 'number') learned[key] = at;
    const number = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : null);
    return {
      learned,
      lastRunAt: number(raw.lastRunAt),
      lastLearnedAt: number(raw.lastLearnedAt),
      lastNewTypes: Array.isArray(raw.lastNewTypes)
        ? raw.lastNewTypes.filter((t): t is string => typeof t === 'string').slice(0, 50)
        : [],
      lastError: typeof raw.lastError === 'string' ? raw.lastError.slice(0, 200) : null,
      basesKnown: number(raw.basesKnown) ?? 0,
    };
  } catch {
    return emptyState();
  }
}

async function writeState(state: AutoLearnState) {
  const redis = getRedisClient();
  if (!redis) return;
  const learned = Object.entries(state.learned)
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_REMEMBERED);
  await withTimeout(redis.set(baseBackupKeys.autoLearn, { ...state, learned: Object.fromEntries(learned) }), 8000);
}

/** Every live base (`GET /api/bases`, `base_id`) and picked-up base (`GET /api/base-backups`, `id`) on the Console. */
async function listTargets(): Promise<Target[]> {
  const client = getDuneClient();
  const targets: Target[] = [];
  for (let page = 0; page < MAX_LIST_PAGES; page++) {
    const reply = object(
      await client.request('GET', '/api/bases', {
        query: { page, pageSize: LIST_PAGE_SIZE, sortColumn: 'base_id', sortDirection: 'asc' },
        timeoutMs: 30_000,
      }),
    );
    if (!reply || reply.supported === false) break;
    const rows = Array.isArray(reply.rows) ? reply.rows : [];
    for (const entry of rows) {
      const row = object(entry);
      const id = row && idOf(row, ['base_id', 'id']);
      if (id) targets.push({ key: `live:${id}`, route: `/api/bases/${id}/export-backup`, live: true, id });
    }
    const total = Number(reply.totalCount ?? rows.length);
    if (!rows.length || (page + 1) * LIST_PAGE_SIZE >= total) break;
  }
  try {
    const reply = object(await client.request('GET', '/api/base-backups', { timeoutMs: 30_000 }));
    if (reply && reply.supported !== false && Array.isArray(reply.rows))
      for (const entry of reply.rows) {
        const row = object(entry);
        const id = row && idOf(row, ['id', 'backupId']);
        if (id) targets.push({ key: `backup:${id}`, route: `/api/base-backups/${id}/export`, live: false, id });
      }
  } catch {
    // Picked-up bases are a bonus; live bases are enough to learn from.
  }
  return targets;
}

/** Never learned first, then the longest ago; live bases before picked-up ones at equal age. */
export function pickTargets<T extends { key: string; live: boolean }>(
  targets: T[],
  learned: Record<string, number>,
  count: number,
): T[] {
  return [...targets]
    .sort((a, b) => (learned[a.key] ?? 0) - (learned[b.key] ?? 0) || Number(b.live) - Number(a.live))
    .slice(0, count);
}

async function exportBackup(route: string): Promise<BaseBackup | null> {
  try {
    const reply = await getDuneClient().request('GET', route, { timeoutMs: EXPORT_TIMEOUT_MS, retryRead: false });
    // Ownerless bases answer 409 no_owner; anything that is not a backup is skipped.
    return detectFileKind(reply) === 'backup' ? (reply as BaseBackup) : null;
  } catch {
    return null;
  }
}

type Learned = { newTypes: string[]; versionChanged: boolean };

function merge(library: TemplateLibrary, backups: { backup: BaseBackup; live: boolean }[]) {
  const before = library.header?.game?.patchesChecksum ?? library.header?.game?.build ?? null;
  const newTypes: string[] = [];
  for (const { backup, live } of backups) {
    const result = learnFromBackup(backup, library, { updateHeader: live });
    library = result.library;
    newTypes.push(...result.newPlaceables, ...result.newPieces);
  }
  const after = library.header?.game?.patchesChecksum ?? library.header?.game?.build ?? null;
  return { library, result: { newTypes, versionChanged: before !== after } satisfies Learned };
}

/** Saves what the exported backups teach; null when another learner kept the library busy. */
async function learn(backups: { backup: BaseBackup; live: boolean }[]): Promise<Learned | null> {
  if (!backups.length) return { newTypes: [], versionChanged: false };
  return updateLibrary(async (library) => merge(library, backups));
}

/** One scheduled run: a few exports, learned in one library update. */
export async function runAutoLearn(now = Date.now()): Promise<Record<string, number>> {
  const minutes = getServerEnv().BASE_BACKUP_AUTO_LEARN_MINUTES ?? 30;
  if (minutes <= 0 || !getRedisClient()) return { enabled: 0 };
  const state = await readAutoLearnState();
  if (state.lastRunAt && now - state.lastRunAt < minutes * 60_000) return { enabled: 1, due: 0 };
  state.lastRunAt = now;
  await writeState(state);

  let targets: Target[];
  try {
    targets = await listTargets();
  } catch {
    state.lastError = 'The Console base list could not be read.';
    await writeState(state);
    return { enabled: 1, due: 1, listed: -1 };
  }
  state.basesKnown = targets.length;
  const known = new Set(targets.map((t) => t.key));
  for (const key of Object.keys(state.learned)) if (!known.has(key)) delete state.learned[key];

  const backups: { backup: BaseBackup; live: boolean }[] = [];
  let skipped = 0;
  for (const [index, target] of pickTargets(targets, state.learned, PER_RUN).entries()) {
    if (index) await sleep(EXPORT_GAP_MS);
    const backup = await exportBackup(target.route);
    // A base that cannot be exported still moves to the back of the line instead of blocking every run.
    state.learned[target.key] = Date.now();
    if (backup) backups.push({ backup, live: target.live });
    else skipped++;
  }
  const result = await learn(backups);
  if (result) {
    state.lastError =
      backups.length || !targets.length ? null : 'No base could be exported. Check bases:export-backup.';
    if (backups.length) state.lastLearnedAt = Date.now();
    if (result.newTypes.length) {
      state.lastNewTypes = result.newTypes.slice(0, 50);
      log.info(`Base backup converter learned ${result.newTypes.length} new piece type(s).`);
    }
    if (result.versionChanged) log.info('Base backup converter picked up a new game version.');
  }
  await writeState(state);
  return {
    enabled: 1,
    due: 1,
    listed: targets.length,
    exported: backups.length,
    skipped,
    newTypes: result?.newTypes.length ?? 0,
  };
}

/**
 * Learns from one live base right now (a member's own base with unknown pieces, or a version refresh). At most once
 * per base per ten minutes; returns null when it did not run.
 */
export async function learnFromLiveBase(baseId: string): Promise<Learned | null> {
  const redis = getRedisClient();
  if (!redis || !BASE_ID.test(baseId)) return null;
  try {
    const first = await withTimeout(
      redis.set(baseBackupKeys.baseLearned(baseId), String(Date.now()), { ex: BASE_COOLDOWN_SECONDS, nx: true }),
      8000,
    );
    if (first !== 'OK') return null;
  } catch {
    return null;
  }
  const backup = await exportBackup(`/api/bases/${baseId}/export-backup`);
  if (!backup) return null;
  const result = await learn([{ backup, live: true }]).catch(() => null);
  if (result) {
    const state = await readAutoLearnState();
    state.learned[`live:${baseId}`] = Date.now();
    state.lastLearnedAt = Date.now();
    if (result.newTypes.length) state.lastNewTypes = result.newTypes.slice(0, 50);
    await writeState(state).catch(() => undefined);
    if (result.newTypes.length)
      log.info(`Base backup converter learned ${result.newTypes.length} new piece type(s) from a member's base.`);
  }
  return result;
}

/** A live base to refresh the game version from: the given one if it exists, else the first the Console lists. */
export async function refreshGameVersion(preferredBaseId: string | null): Promise<Learned | null> {
  if (preferredBaseId && BASE_ID.test(preferredBaseId)) {
    const result = await learnFromLiveBase(preferredBaseId);
    if (result) return result;
  }
  try {
    const reply = object(
      await getDuneClient().request('GET', '/api/bases', {
        query: { page: 0, pageSize: 5, sortColumn: 'base_id', sortDirection: 'desc' },
        timeoutMs: 20_000,
      }),
    );
    for (const entry of Array.isArray(reply?.rows) ? reply.rows : []) {
      const row = object(entry);
      const id = row && idOf(row, ['base_id', 'id']);
      if (!id || id === preferredBaseId) continue;
      const result = await learnFromLiveBase(id);
      if (result) return result;
    }
  } catch {
    // Nothing to learn from right now; the schedule will catch up.
  }
  return null;
}
