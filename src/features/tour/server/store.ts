import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { tourKeys } from '../../../lib/redis/keys';
import { TOUR_OUTCOMES, TOUR_VERSION, type TourOutcome } from '../steps';

/**
 * Storage for the first-visit tour (#121): whether a member has finished or skipped the current tour version.
 *
 * "Not seen" is the absence of the member's field in `tourKeys.seen`, never a stored value, so every account that
 * existed before the tour shipped starts unseen with no migration or backfill. Recording "seen" is an idempotent
 * HSET (last write wins): two tabs finishing at once both store "seen", which is the only thing that matters.
 */

/** What is stored per member. `step` is how far they got (for skipped tours), bounded by the step count. */
export const tourRecordSchema = z
  .object({
    version: z.number().int().min(1).max(1_000),
    outcome: z.enum(TOUR_OUTCOMES),
    step: z.number().int().min(0).max(100),
    at: z.string().datetime(),
  })
  .strict();
export type TourRecord = z.infer<typeof tourRecordSchema>;

export type TourState = {
  /** True once the member finished or skipped this tour version (or a later one). */
  seen: boolean;
  /** The stored record, if any, so the client can say "You skipped the tour" if it ever wants to. */
  record: TourRecord | null;
};

function unavailable() {
  return new AppError('The tour is unavailable right now.', 503, 'TOUR_UNAVAILABLE', true);
}
function storage() {
  const redis = getRedisClient();
  if (!redis) throw unavailable();
  return redis;
}

/**
 * The member's tour state. A damaged or oversized field reads as "seen" rather than throwing: the worst outcome of
 * a wrong "seen" is a tour that has to be opened from the menu, while a wrong "unseen" would pop it up on every
 * page load for someone who already dismissed it. A Redis outage still throws (503), and the client then shows
 * nothing, for the same reason.
 */
export async function readTourState(owner: string): Promise<TourState> {
  const raw = await storage().command(['HGET', tourKeys.seen, owner]);
  if (raw === null || raw === undefined) return { seen: false, record: null };
  const text = String(raw);
  if (text.length > 512) return { seen: true, record: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { seen: true, record: null };
  }
  const record = tourRecordSchema.safeParse(parsed);
  if (!record.success) return { seen: true, record: null };
  return { seen: record.data.version >= TOUR_VERSION, record: record.data };
}

/** Records that the member finished or skipped the current tour version. Idempotent. */
export async function recordTourSeen(
  owner: string,
  outcome: TourOutcome,
  step: number,
  now = new Date(),
): Promise<TourState> {
  const record = tourRecordSchema.parse({ version: TOUR_VERSION, outcome, step, at: now.toISOString() });
  await storage().command(['HSET', tourKeys.seen, owner, JSON.stringify(record)]);
  return { seen: true, record };
}
