import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { baseBackupKeys } from '../../../lib/redis/keys';
import { withTimeout } from '../../../lib/http/timeout';
import { AppError } from '../../../lib/errors';
import type { TemplateLibrary } from '../converter/types';
import seed from '../converter/templates.json';

/** A learned library this large means something is wrong; refuse to store it. */
const MAX_LIBRARY_BYTES = 4 * 1024 * 1024;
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
export async function loadLibrary(): Promise<TemplateLibrary> {
  if (memory && Date.now() - memory.at < MEMORY_MS) return memory.library;
  const redis = getRedisClient();
  let library = seedLibrary();
  if (redis) {
    try {
      const raw = await withTimeout(redis.get(baseBackupKeys.library), 8000);
      const parsed = typeof raw === 'string' && raw ? JSON.parse(raw) : null;
      if (isLibrary(parsed)) library = parsed;
    } catch {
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
