import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { SETTINGS_HISTORY_KEEP, SETTINGS_HISTORY_LIMIT, type BotSettingsChange } from '../control';

/**
 * Bot settings history (#153): every module pause/resume and channel/role override changed on the Bot page, with who
 * changed it and the old and new value, newest first. A Redis list (`LPUSH` + `LTRIM` to 200 in one transaction), no
 * expiry, written only after the change itself was saved by its revision compare-and-set.
 *
 * The list lives in its own key, not inside the switches/settings documents: those are read with strict schemas by
 * every dashboard version, and adding a field would make an older dashboard read them as damaged (and drop every
 * pause and override) after a rollback. The trade-off is that a change and its history entry are two writes; when the
 * history write fails the change stays (it is also in the audit log) and the request reports the failure.
 */
const HISTORY_KEY = 'arrakis:bot-control:v1:history';
const SNOWFLAKE = /^\d{17,20}$/;

const entrySchema = z
  .object({
    id: z.string().uuid(),
    at: z.number().int().min(0),
    actor: z.string().regex(SNOWFLAKE),
    kind: z.enum(['module', 'setting']),
    target: z.string().min(1).max(80),
    // A channel list (#57) holds up to 25 ids: 25 x 20 digits plus commas.
    before: z.string().max(600).nullable(),
    after: z.string().max(600).nullable(),
    undoOf: z.string().uuid().nullable(),
  })
  .strict();

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Bot control storage is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

/** Adds one change to the top of the history. Throws when Redis refuses, so the caller can report it. */
export async function recordSettingsChange(
  input: Omit<BotSettingsChange, 'id' | 'at' | 'undoOf'> & { undoOf?: string | null; at?: number },
): Promise<BotSettingsChange> {
  const entry: BotSettingsChange = {
    id: randomUUID(),
    at: input.at ?? Date.now(),
    actor: input.actor,
    kind: input.kind,
    target: input.target,
    before: input.before,
    after: input.after,
    undoOf: input.undoOf ?? null,
  };
  const parsed = entrySchema.parse(entry) as BotSettingsChange;
  await storage().eval(
    "redis.call('LPUSH', KEYS[1], ARGV[1]) redis.call('LTRIM', KEYS[1], 0, tonumber(ARGV[2]) - 1) return 1",
    [HISTORY_KEY],
    [JSON.stringify(parsed), SETTINGS_HISTORY_KEEP],
  );
  return parsed;
}

/** The newest `limit` changes. Entries that do not parse are skipped, never shown half-read. */
export async function readSettingsHistory(limit = SETTINGS_HISTORY_LIMIT): Promise<BotSettingsChange[]> {
  const raw = await storage().command(['LRANGE', HISTORY_KEY, '0', String(Math.max(0, limit - 1))]);
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((value) => {
    try {
      const parsed = entrySchema.safeParse(JSON.parse(String(value)));
      return parsed.success ? [parsed.data as BotSettingsChange] : [];
    } catch {
      return [];
    }
  });
}

/** One kept change by id, or null when it has aged out of the history. */
export async function findSettingsChange(id: string): Promise<BotSettingsChange | null> {
  return (await readSettingsHistory(SETTINGS_HISTORY_KEEP)).find((entry) => entry.id === id) ?? null;
}
