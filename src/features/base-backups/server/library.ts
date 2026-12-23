import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import { baseBackupKeys } from '../../../lib/redis/keys';
import { withTimeout } from '../../../lib/http/timeout';
import { AppError } from '../../../lib/errors';
import type { TemplateLibrary } from '../converter/types';
import seed from '../converter/templates.json';

/** A learned library this large means something is wrong; refuse to store it. */
const MAX_LIBRARY_BYTES = 16 * 1024 * 1024;
/** Longest a learner may hold the library; a run that dies keeps it no longer than this. */
const LOCK_SECONDS = 120;
const MEMORY_MS = 60_000;

let memory: { library: TemplateLibrary; at: number } | null = null;

function isLibrary(value: unknown): value is TemplateLibrary {
  const v = value as TemplateLibrary;
  return (
    !!v &&
    typeof v === 'object' &&
    v.libraryVersion === 1 &&
    !!v.placeables &&
    typeof v.placeables === 'object' &&
    !!v.pieces &&
    typeof v.pieces === 'object' &&
    Array.isArray(v.learnedFrom)
  );
}

/** The seed shipped with the dashboard, learned from one real backup of this server. */
export function seedLibrary(): TemplateLibrary {
  return JSON.parse(JSON.stringify(seed)) as TemplateLibrary;
}

/**
 * The template library: what administrators taught the converter (Redis), else the shipped seed. Kept in memory for
 * a minute so a burst of conversions reads Redis once.
 */
export async function loadLibrary(options: { fresh?: boolean } = {}): Promise<TemplateLibrary> {
  if (!options.fresh && memory && Date.now() - memory.at < MEMORY_MS) return memory.library;
  const redis = getRedisClient();
  let library = seedLibrary();
  if (redis) {
    try {
      const raw = await withTimeout(redis.get(baseBackupKeys.library), 8000);
      // The client already decodes JSON, so the stored library normally arrives as an object, not as text.
      const parsed = typeof raw === 'string' && raw ? JSON.parse(raw) : raw;
      if (isLibrary(parsed)) library = parsed;
    } catch (error) {
      // A learner must never save the seed over what was learned because one read failed.
      if (options.fresh) throw error;
      // Dev note: Redis took a nap, so the seed library mans the totem until it wakes.
    }
  }
  memory = { library, at: Date.now() };
  return library;
}

export async function saveLibrary(library: TemplateLibrary): Promise<void> {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Converter storage is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  const text = JSON.stringify(library);
  if (text.length > MAX_LIBRARY_BYTES) throw new AppError('The template library is full.', 413, 'LIBRARY_FULL', true);
  await withTimeout(redis.set(baseBackupKeys.library, text), 12000);
  memory = { library, at: Date.now() };
}

const RELEASE = "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end return 0";

/**
 * Learns under one Redis lock: reads the stored library fresh, lets `change` merge into it and saves the result, so
 * the schedule, a member's conversion and an administrator never drop each other's new types. Returns null when
 * another learner holds the lock for longer than `waitMs`.
 */
export async function updateLibrary<T>(
  change: (library: TemplateLibrary) => Promise<{ library: TemplateLibrary; result: T }>,
  waitMs = 15_000,
): Promise<T | null> {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Converter storage is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  const token = randomUUID();
  const until = Date.now() + waitMs;
  for (;;) {
    const taken = await withTimeout(redis.set(baseBackupKeys.learnLock, token, { ex: LOCK_SECONDS, nx: true }), 8000);
    if (taken === 'OK') break;
    if (Date.now() >= until) return null;
    // Dev note: one Mentat at the drafting table; the other waits with the tea.
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  try {
    const { library, result } = await change(await loadLibrary({ fresh: true }));
    await saveLibrary(library);
    return result;
  } finally {
    await redis.eval(RELEASE, [baseBackupKeys.learnLock], [token]).catch(() => undefined);
  }
}

/** What the converter can rebuild today, for the page and the admin screen. */
export function librarySummary(library: TemplateLibrary) {
  return {
    placeables: Object.keys(library.placeables).sort(),
    pieces: Object.keys(library.pieces).sort(),
    learnedFrom: library.learnedFrom.slice(-20).reverse(),
    consoleVersion: typeof library.header?.console?.version === 'string' ? library.header.console.version : null,
    gameBuild: typeof library.header?.game?.build === 'string' ? library.header.game.build : null,
  };
}

/** Tests only. */
export function resetLibraryMemory() {
  memory = null;
}
