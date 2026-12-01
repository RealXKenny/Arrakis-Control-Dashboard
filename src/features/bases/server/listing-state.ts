import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import type { BaseSummary } from '../schema';

/**
 * Marketplace lifecycle and moderation (#22), kept beside the listings rather than inside them so legacy V1 and
 * current V2 listings work the same way and nothing about a listing's quota accounting changes.
 *
 * - `renewed`: hash listing id -> epoch ms of the owner's last renewal. A listing expires
 *   `MARKETPLACE_LISTING_DAYS` after the later of publication and renewal (0 turns expiry off).
 * - `moderation`: hash listing id -> JSON `{ status: 'hidden' | 'removed', reason, at }`. Hidden and removed
 *   listings disappear for everyone except their owner (who sees why) and moderators. The data stays, so a moderator
 *   can restore it and the owner can still delete it to free their quota.
 */
const NS = 'arrakis:{bm}:v2';
export const listingStateKeys = { renewed: `${NS}:renewed`, moderation: `${NS}:moderation` };
export const EXPIRY_REMINDER_DAYS = 7;
const DAY = 86_400_000;

export type ModerationState = { status: 'hidden' | 'removed'; reason: string; at: string };
export type ListingState = {
  moderation: ModerationState | null;
  expiresAt: number | null;
  expired: boolean;
};
export type ListingStates = { renewed: Map<string, number>; moderation: Map<string, ModerationState> };

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Marketplace storage is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function pairs(value: unknown): Array<[string, string]> {
  if (!Array.isArray(value)) return [];
  const out: Array<[string, string]> = [];
  for (let index = 0; index + 1 < value.length; index += 2) out.push([String(value[index]), String(value[index + 1])]);
  return out;
}

function parseModeration(raw: string): ModerationState | null {
  try {
    const value = JSON.parse(raw) as ModerationState;
    return (value.status === 'hidden' || value.status === 'removed') && typeof value.reason === 'string' ? value : null;
  } catch {
    return null;
  }
}

/** Both hashes are bounded by the listing cap (500), so one read each is fine. */
export async function readListingStates(): Promise<ListingStates> {
  const redis = getRedisClient();
  if (!redis) return { renewed: new Map(), moderation: new Map() };
  const [renewed, moderation] = await Promise.all([
    redis.command(['HGETALL', listingStateKeys.renewed]),
    redis.command(['HGETALL', listingStateKeys.moderation]),
  ]);
  return {
    renewed: new Map(
      pairs(renewed)
        .map(([id, at]) => [id, Number(at)] as const)
        .filter(([, at]) => Number.isFinite(at)),
    ),
    moderation: new Map(
      pairs(moderation).flatMap(([id, raw]) => {
        const parsed = parseModeration(raw);
        return parsed ? [[id, parsed] as const] : [];
      }),
    ),
  };
}

export function lifetimeDays(): number {
  return getServerEnv().MARKETPLACE_LISTING_DAYS;
}

export function listingState(
  summary: Pick<BaseSummary, 'id' | 'publishedAt'>,
  states: ListingStates,
  now = Date.now(),
): ListingState {
  const days = lifetimeDays();
  const since = Math.max(Date.parse(summary.publishedAt) || 0, states.renewed.get(summary.id) ?? 0);
  const expiresAt = days > 0 ? since + days * DAY : null;
  return {
    moderation: states.moderation.get(summary.id) ?? null,
    expiresAt,
    expired: expiresAt !== null && expiresAt <= now,
  };
}

/** Publicly listed: not hidden, not removed and not expired. */
export function publiclyVisible(state: ListingState): boolean {
  return !state.moderation && !state.expired;
}

export async function renewListing(id: string, now = Date.now()): Promise<void> {
  await client().command(['HSET', listingStateKeys.renewed, id, now]);
}

export async function setListingModeration(id: string, state: ModerationState | null): Promise<void> {
  if (state) await client().command(['HSET', listingStateKeys.moderation, id, JSON.stringify(state)]);
  else await client().command(['HDEL', listingStateKeys.moderation, id]);
}

/** Called when a listing is deleted, so a recycled ID never inherits state. */
export async function forgetListingState(id: string): Promise<void> {
  const redis = getRedisClient();
  if (!redis) return;
  await redis.command(['HDEL', listingStateKeys.renewed, id]).catch(() => undefined);
  await redis.command(['HDEL', listingStateKeys.moderation, id]).catch(() => undefined);
}
