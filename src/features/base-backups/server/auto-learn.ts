import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { baseBackupKeys } from '../../../lib/redis/keys';
import { withTimeout } from '../../../lib/http/timeout';
import { getDuneClient } from '../../../server/integrations/dune';
import { DuneConsoleApiError } from '../../../server/integrations/dunedocker/transport';
import { detectFileKind, learnFromBackup } from '../converter/convert';
import type { BaseBackup, TemplateLibrary } from '../converter/types';
import { updateLibrary } from './library';
import { BASE_BACKUP_KEY_ACTIONS, KEY_SETUP, actionForRoute, missingActionMessage } from './key-scopes';

/**
 * Automatic learning for the base backup converter. Nobody has to teach it by hand any more:
 * - the `base-backups-learn` worker exports every base on the Console: bases it has never learned first, and every
 *   base again six hours after it was last learned, so changed bases and game updates are picked up too. Between those runs it checks the newest bases every tick, so a base placed a
 *   minute ago is learned within a few minutes instead of waiting for the next full run,
 * - a conversion that meets unknown pieces exports the member's own base (named in the download) and tries again,
 * - an import the Console refuses for a different game version learns from a live base and tries once more.
 * Only the Console's own exports are learned from, never a member's upload, because learned templates go into every
 * converted base. Live exports set the game version; picked-up bases only add types. Exports are GET reads.
 *
 * A base that cannot be exported is remembered with the reason (missing key scope, no owner, too large, timeout, ...)
 * and tried again later; it never counts as learned, and the admin page lists the reasons.
 */
const log = createLogger('BASE-BACKUPS');
/**
 * Every base is exported again this long after it was last learned, so changed bases and game updates are picked up.
 * Nothing is capped per run: a run exports every base that is due within its time budget, and the next tick carries
 * on with the rest.
 */
const REFRESH_AFTER_MS = 6 * 3_600_000;
/** The Console rate-limits exports, so they are spaced out. */
const EXPORT_GAP_MS = 3_500;
/**
 * A big base snapshot (every item it stores) can take the Console minutes: it runs about twenty statements, each
 * allowed up to ADMIN_BASE_BACKUP_STATEMENT_TIMEOUT_MS (120 s by default).
 */
const EXPORT_TIMEOUT_MS = 5 * 60_000;
/** Exports of big bases with full storage pass the 16 MiB cap of ordinary Console replies. */
const EXPORT_MAX_BYTES = 256 * 1024 * 1024;
/** No new export starts after this much of a run; the worker's own timeout covers this plus one export. */
const RUN_BUDGET_MS = 6 * 60_000;
/** The newest bases checked between full runs, to spot a base that was just placed. */
const NEW_BASE_PAGE_SIZE = 50;
const LIST_PAGE_SIZE = 200;
const MAX_LIST_PAGES = 25;
/** An on-demand export of the same base waits this long, so repeated uploads cannot hammer the Console. */
const BASE_COOLDOWN_SECONDS = 600;
/** A base that could not be exported is tried again after this long (a base without an owner after a day). */
const RETRY_FAILED_MS = 6 * 3_600_000;
const RETRY_UNOWNED_MS = 24 * 3_600_000;
const MAX_REMEMBERED = 10_000;
const BASE_ID = /^\d{1,20}$/;

export const EXPORT_FAILURES = {
  'missing-scope': `The Console API key lacks bases:export-backup. ${KEY_SETUP}`,
  'invalid-key': 'The Console refused the API key itself (DUNE_API_KEY is wrong, disabled or expired).',
  'no-owner': 'The base has no owner or was picked up, so the Console will not export it.',
  'not-found': 'The base no longer exists.',
  unsupported: 'This Console does not know the base backup export route (update the Console).',
  'rate-limited': 'The Console asked to slow down.',
  timeout: 'The export took longer than 5 minutes.',
  'too-large': 'The export was larger than 256 MiB.',
  unreachable: 'The Console could not be reached.',
  'not-a-backup': 'The Console answered with something that is not a base backup.',
  'console-error': 'The Console hit an error while exporting the base (see the Console message).',
  failed: 'The Console could not export the base.',
} as const;
export type ExportFailure = keyof typeof EXPORT_FAILURES;

/** Why one base could not be exported: our reason, plus the Console's HTTP status, code and message when it sent them. */
export type FailedExport = {
  at: number;
  reason: ExportFailure;
  status?: number | null;
  code?: string | null;
  detail?: string | null;
  /** On a 403: the permission the Console named, or the one the route needs. */
  action?: string | null;
};

type Target = { key: string; route: string; live: boolean; id: string };
export type AutoLearnState = {
  /** `live:<baseId>` / `backup:<backupId>` → when it was last learned (ms). */
  learned: Record<string, number>;
  /** Bases whose last export failed: when, and why. */
  failed: Record<string, FailedExport>;
  lastRunAt: number | null;
  lastLearnedAt: number | null;
  lastNewTypes: string[];
  lastError: string | null;
  basesKnown: number;
  /** Bases due (never learned, or learned over six hours ago) that the last run had no time for; ticks carry on. */
  pending: number;
};

const emptyState = (): AutoLearnState => ({
  learned: {},
  failed: {},
  lastRunAt: null,
  lastLearnedAt: null,
  lastNewTypes: [],
  lastError: null,
  basesKnown: 0,
  pending: 0,
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const object = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
const TARGET_KEY = /^(?:live|backup):\d{1,20}$/;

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
    const number = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : null);
    const learned: Record<string, number> = {};
    for (const [key, at] of Object.entries(object(raw.learned) ?? {}))
      if (TARGET_KEY.test(key) && typeof at === 'number') learned[key] = at;
    const failed: AutoLearnState['failed'] = {};
    for (const [key, value] of Object.entries(object(raw.failed) ?? {})) {
      const entry = object(value);
      const at = number(entry?.at);
      const reason = entry?.reason;
      if (TARGET_KEY.test(key) && at !== null && typeof reason === 'string' && reason in EXPORT_FAILURES)
        failed[key] = {
          at,
          reason: reason as ExportFailure,
          status: number(entry?.status),
          code: typeof entry?.code === 'string' ? entry.code.slice(0, 40) : null,
          detail: typeof entry?.detail === 'string' ? entry.detail.slice(0, 300) : null,
          action: typeof entry?.action === 'string' ? entry.action.slice(0, 60) : null,
        };
    }
    return {
      learned,
      failed,
      lastRunAt: number(raw.lastRunAt),
      lastLearnedAt: number(raw.lastLearnedAt),
      lastNewTypes: Array.isArray(raw.lastNewTypes)
        ? raw.lastNewTypes.filter((t): t is string => typeof t === 'string').slice(0, 50)
        : [],
      lastError: typeof raw.lastError === 'string' ? raw.lastError.slice(0, 400) : null,
      basesKnown: number(raw.basesKnown) ?? 0,
      pending: number(raw.pending) ?? 0,
    };
  } catch {
    return emptyState();
  }
}

async function writeState(state: AutoLearnState) {
  const redis = getRedisClient();
  if (!redis) return;
  const newest = <T>(entries: [string, T][], at: (value: T) => number) =>
    Object.fromEntries(entries.sort((a, b) => at(b[1]) - at(a[1])).slice(0, MAX_REMEMBERED));
  await withTimeout(
    redis.set(baseBackupKeys.autoLearn, {
      ...state,
      learned: newest(Object.entries(state.learned), (at) => at),
      failed: newest(Object.entries(state.failed), (entry) => entry.at),
    }),
    8000,
  );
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

/**
 * Which bases to export now: never tried first, then the ones tried longest ago. A base whose last export failed
 * waits RETRY_FAILED_MS (a day when it has no owner) before it is tried again. Live bases before picked-up ones at
 * equal age.
 */
export function pickTargets<T extends { key: string; live: boolean }>(
  targets: T[],
  learned: Record<string, number>,
  count: number,
  failed: AutoLearnState['failed'] = {},
  now = Date.now(),
): T[] {
  const lastTry = (key: string) => Math.max(learned[key] ?? 0, failed[key]?.at ?? 0);
  return targets
    .filter((target) => !waitingAfterFailure(target.key, learned, failed, now))
    .sort((a, b) => lastTry(a.key) - lastTry(b.key) || Number(b.live) - Number(a.live))
    .slice(0, count);
}

/** True while a failed export of this base still has to wait before it is tried again. */
function waitingAfterFailure(
  key: string,
  learned: Record<string, number>,
  failed: AutoLearnState['failed'],
  now: number,
) {
  const failure = failed[key];
  if (!failure || (learned[key] ?? 0) > failure.at) return false;
  return now - failure.at < (failure.reason === 'no-owner' ? RETRY_UNOWNED_MS : RETRY_FAILED_MS);
}

/**
 * What one run exports: every base never learned (never tried first), then, on a full run, every base learned more
 * than six hours ago (oldest first). Bases waiting after a failed export are left out either way.
 */
export function planRun<T extends { key: string; live: boolean }>(
  targets: T[],
  learned: Record<string, number>,
  failed: AutoLearnState['failed'] = {},
  options: { refresh: boolean; now?: number } = { refresh: true },
): T[] {
  const now = options.now ?? Date.now();
  const due = pickTargets(targets, learned, targets.length, failed, now);
  const fresh = due.filter((target) => learned[target.key] === undefined);
  const refresh = options.refresh
    ? due.filter((target) => learned[target.key] !== undefined && now - learned[target.key] >= REFRESH_AFTER_MS)
    : [];
  return [...fresh, ...refresh];
}

/** Why a Console export failed, from the status and the Console's own error code. */
export function exportFailure(error: unknown): ExportFailure {
  if (!(error instanceof DuneConsoleApiError)) return 'failed';
  if (error.code === 'response_too_large') return 'too-large';
  if (error.code === 'timeout') return 'timeout';
  if (error.code === 'network' || error.code === 'circuit_open') return 'unreachable';
  if (error.code === 'no_owner' || error.code === 'picked_up') return 'no-owner';
  if (error.code === 'unsupported') return 'unsupported';
  switch (error.status) {
    case 401:
      return 'invalid-key';
    case 403:
      // The key-scope refusal says "This API key is not permitted…"; the Console's other 403 ("Your account does not
      // have permission…") comes from a route it has no action for, i.e. a Console without base backup export.
      return error.detail && /account does not have permission/i.test(error.detail) ? 'unsupported' : 'missing-scope';
    case 404:
      return 'not-found';
    case 409:
      return 'no-owner';
    case 429:
      return 'rate-limited';
    case 501:
      return 'unsupported';
    case 500:
      return 'console-error';
    default:
      return 'failed';
  }
}

export type Exported =
  | { backup: BaseBackup }
  | {
      failure: ExportFailure;
      status: number | null;
      code: string | null;
      detail: string | null;
      action: string | null;
    };

/** The failure record and log line for one refused export. */
function failedExport(error: unknown, route: string): Extract<Exported, { failure: ExportFailure }> {
  const consoleError = error instanceof DuneConsoleApiError ? error : null;
  const failure = exportFailure(error);
  return {
    failure,
    action: failure === 'missing-scope' ? (consoleError?.action ?? actionForRoute('GET', route)) : null,
    status: consoleError?.status || null,
    code: consoleError?.code ?? null,
    detail: consoleError?.detail ?? (consoleError ? null : error instanceof Error ? error.message.slice(0, 300) : null),
  };
}

/** `HTTP 403 (missing bases:export-backup): This API key is not permitted…` style text for logs and the admin page. */
export function describeFailure(
  failure: Pick<FailedExport, 'status' | 'code' | 'detail'> & { action?: string | null },
): string | null {
  const parts = [
    failure.status ? `HTTP ${failure.status}` : null,
    failure.code ?? null,
    failure.action ? `(missing ${failure.action})` : null,
  ]
    .filter(Boolean)
    .join(' ');
  const text = [parts || null, failure.detail ?? null].filter(Boolean).join(': ');
  return text || null;
}

/** One Console base backup export, with a long deadline and a large reply cap. */
export async function exportBackup(route: string): Promise<Exported> {
  try {
    const reply = await getDuneClient().request('GET', route, {
      timeoutMs: EXPORT_TIMEOUT_MS,
      retryRead: false,
      maxResponseBytes: EXPORT_MAX_BYTES,
    });
    if (detectFileKind(reply) === 'backup') return { backup: reply as BaseBackup };
    const keys = reply && typeof reply === 'object' ? Object.keys(reply).slice(0, 8).join(', ') : typeof reply;
    return {
      failure: 'not-a-backup',
      status: 200,
      code: null,
      detail: `Reply fields: ${keys || 'none'}`,
      action: null,
    };
  } catch (error) {
    return failedExport(error, route);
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

/** A one-line summary of why exports failed, most common first. */
export function failureSummary(reasons: ExportFailure[]): string | null {
  if (!reasons.length) return null;
  const counts = new Map<ExportFailure, number>();
  for (const reason of reasons) counts.set(reason, (counts.get(reason) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([reason, count]) => `${count} × ${EXPORT_FAILURES[reason]}`)
    .join(' ');
}

function logFailure(key: string, failure: Extract<Exported, { failure: ExportFailure }>) {
  const answer = describeFailure(failure);
  log.warn(
    `Base backup export failed for ${key}: ${EXPORT_FAILURES[failure.failure]}${answer ? ` (Console: ${answer})` : ''}`,
  );
}

/** Why the base list (`GET /api/bases`, bases:read) could not be read, for the admin page and the log. */
export function listFailure(error: unknown): string {
  if (error instanceof DuneConsoleApiError) {
    if (error.status === 403) return missingActionMessage({ method: 'GET', path: '/api/bases' }, error.action);
    if (error.status === 401) return EXPORT_FAILURES['invalid-key'];
    const answer = describeFailure(error);
    return `The Console base list could not be read${answer ? ` (Console: ${answer})` : ''}.`;
  }
  return 'The Console base list could not be read (the Console could not be reached).';
}

/**
 * True when the newest live bases include one the converter has never learned or tried: a base placed since the last
 * run. One small Console list read; any failure answers false and the next full run catches up.
 */
async function hasNewBase(state: AutoLearnState): Promise<boolean> {
  try {
    const reply = object(
      await getDuneClient().request('GET', '/api/bases', {
        query: { page: 0, pageSize: NEW_BASE_PAGE_SIZE, sortColumn: 'base_id', sortDirection: 'desc' },
        timeoutMs: 20_000,
      }),
    );
    if (!reply || reply.supported === false) return false;
    for (const entry of Array.isArray(reply.rows) ? reply.rows : []) {
      const row = object(entry);
      const id = row && idOf(row, ['base_id', 'id']);
      if (id && state.learned[`live:${id}`] === undefined && !state.failed[`live:${id}`]) return true;
    }
  } catch {
    // The full run reports list failures; this check stays quiet.
  }
  return false;
}

/**
 * One worker tick. Every BASE_BACKUP_AUTO_LEARN_MINUTES a run exports every base never learned and every base learned
 * more than six hours ago. Between those, a tick carries on with bases the last run had no time for, or looks for a
 * newly placed base and, when it finds one, exports the bases never learned. Each base is learned as soon as
 * its export arrives, so a run cut short keeps what it already learned and big exports are not held in memory together.
 */
export async function runAutoLearn(now = Date.now()): Promise<Record<string, number>> {
  const minutes = getServerEnv().BASE_BACKUP_AUTO_LEARN_MINUTES ?? 30;
  if (minutes <= 0 || !getRedisClient()) return { enabled: 0 };
  const state = await readAutoLearnState();
  const scheduled = !state.lastRunAt || now - state.lastRunAt >= minutes * 60_000;
  if (!scheduled && state.pending <= 0 && !(await hasNewBase(state))) return { enabled: 1, due: 0 };
  if (scheduled) {
    state.lastRunAt = now;
    await writeState(state);
  }

  let targets: Target[];
  try {
    targets = await listTargets();
  } catch (error) {
    state.lastError = listFailure(error);
    log.warn(`Base backup learning could not list bases: ${state.lastError}`);
    await writeState(state);
    return { enabled: 1, due: 1, listed: -1 };
  }
  state.basesKnown = targets.length;
  const known = new Set(targets.map((t) => t.key));
  for (const key of Object.keys(state.learned)) if (!known.has(key)) delete state.learned[key];
  for (const key of Object.keys(state.failed)) if (!known.has(key)) delete state.failed[key];

  const plan = planRun(targets, state.learned, state.failed, { refresh: scheduled, now });
  const failures: ExportFailure[] = [];
  const newTypes: string[] = [];
  let exported = 0;
  let attempted = 0;
  let busy = false;
  const started = Date.now();
  for (const target of plan) {
    if (Date.now() - started > RUN_BUDGET_MS) break;
    if (attempted) await sleep(EXPORT_GAP_MS);
    attempted++;
    const reply = await exportBackup(target.route);
    if (!('backup' in reply)) {
      failures.push(reply.failure);
      state.failed[target.key] = {
        at: Date.now(),
        reason: reply.failure,
        status: reply.status,
        code: reply.code,
        detail: reply.detail,
        action: reply.action,
      };
      logFailure(target.key, reply);
      await writeState(state);
      // A refused key fails every export the same way; no point asking for the rest now.
      if (reply.failure === 'missing-scope' || reply.failure === 'invalid-key') break;
      continue;
    }
    exported++;
    // Dev note: only a base that actually made it into the library counts as learned.
    const result = await learn([{ backup: reply.backup, live: target.live }]).catch(() => null);
    if (!result) {
      busy = true;
      continue;
    }
    state.learned[target.key] = Date.now();
    delete state.failed[target.key];
    state.lastLearnedAt = Date.now();
    if (result.newTypes.length) {
      newTypes.push(...result.newTypes);
      state.lastNewTypes = newTypes.slice(-50);
      log.info(`Base backup converter learned ${result.newTypes.length} new piece type(s) from ${target.key}.`);
    }
    if (result.versionChanged) log.info('Base backup converter picked up a new game version.');
    await writeState(state);
  }
  // Bases due that this run had no time for (or could not save): the next tick carries on with them.
  state.pending = planRun(targets, state.learned, state.failed, { refresh: true, now: Date.now() }).length;
  if (failures.some((reason) => reason === 'missing-scope' || reason === 'invalid-key')) state.pending = 0;
  state.lastError = failureSummary(failures) ?? (busy ? 'The converter was busy; trying again next run.' : null);
  await writeState(state);
  return {
    enabled: 1,
    due: 1,
    listed: targets.length,
    exported,
    failed: failures.length,
    newTypes: newTypes.length,
    pending: state.pending,
  };
}

/**
 * Learns from one live base right now (a member's own base with unknown pieces, or a version refresh). At most once
 * per base per ten minutes; returns null when it did not run or the export failed.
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
  const key = `live:${baseId}`;
  const reply = await exportBackup(`/api/bases/${baseId}/export-backup`);
  if (!('backup' in reply)) {
    const state = await readAutoLearnState();
    state.failed[key] = {
      at: Date.now(),
      reason: reply.failure,
      status: reply.status,
      code: reply.code,
      detail: reply.detail,
      action: reply.action,
    };
    await writeState(state).catch(() => undefined);
    logFailure(key, reply);
    return null;
  }
  const result = await learn([{ backup: reply.backup, live: true }]).catch(() => null);
  if (result) {
    const state = await readAutoLearnState();
    state.learned[key] = Date.now();
    delete state.failed[key];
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

/** For the admin page: learned and failed counts, and how many failed for each reason. */
export function autoLearnSummary(state: AutoLearnState) {
  const reasons: Partial<Record<ExportFailure, number>> = {};
  for (const { reason } of Object.values(state.failed)) reasons[reason] = (reasons[reason] ?? 0) + 1;
  return {
    basesKnown: state.basesKnown,
    basesLearned: Object.keys(state.learned).length,
    basesFailed: Object.keys(state.failed).length,
    failures: Object.entries(reasons)
      .sort((a, b) => b[1] - a[1])
      .map(([reason, count]) => ({ reason: EXPORT_FAILURES[reason as ExportFailure], count })),
    lastRunAt: state.lastRunAt ? new Date(state.lastRunAt).toISOString() : null,
    lastLearnedAt: state.lastLearnedAt ? new Date(state.lastLearnedAt).toISOString() : null,
    lastNewTypes: state.lastNewTypes,
    lastError: state.lastError,
    /** The Console API key actions base backups need, and how to set them. */
    keyActions: [...BASE_BACKUP_KEY_ACTIONS],
    keySetup: KEY_SETUP,
    /** The newest failures with what the Console itself answered, so an administrator sees the real status and text. */
    recentFailures: Object.entries(state.failed)
      .sort((a, b) => b[1].at - a[1].at)
      .slice(0, 5)
      .map(([key, failure]) => ({
        base: key,
        at: new Date(failure.at).toISOString(),
        reason: EXPORT_FAILURES[failure.reason],
        console: describeFailure(failure),
      })),
  };
}
