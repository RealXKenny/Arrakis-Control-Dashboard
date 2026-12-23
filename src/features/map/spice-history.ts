import { coriolisTimeline, nextRebootWipe } from './utils/coriolis';
import { spiceBySector, spiceSector, spiceSize, type SpiceField, type SpiceSector } from './spice';

/**
 * Deep Desert spice field history per wipe (#123). Browser-safe and pure.
 *
 * A cycle is the time between two Deep Desert wipes. The Deep Desert is wiped by the Coriolis storm (the Console's
 * `coriolisNextCycleAt`, or the weekly schedule when it reports none) and again by the Tuesday 4:00 AM Eastern reboot
 * (Kenny, 2026-12-12), so a cycle ends at whichever of the two comes first. The cycle id is that end time in
 * milliseconds; it is known from the first reading of the cycle on and never changes afterwards.
 *
 * The `spice-history` worker records every field id seen while a cycle runs, once, with its sector, size and the time
 * it was first seen. The page groups them by sector exactly like the live "Spice by sector" panel. The history keeps
 * the current cycle and the eight before it.
 */
export const SPICE_HISTORY_PAST_CYCLES = 8;
/** Distinct fields kept per cycle; a busy week has a few hundred, so this only stops a runaway reading. */
export const SPICE_HISTORY_MAX_FIELDS = 3_000;

/** The end (wipe) of the cycle running at `now`, in milliseconds. */
export function spiceCycleEnd(nextCycleAt: string | null, now: number): number {
  return Math.min(coriolisTimeline(nextCycleAt, now).wipeAt, nextRebootWipe(now));
}

/** A field as stored: `<sector>|<size>|<first seen ms>`, with empty parts for an unknown sector or size. */
export function encodeSpiceRecord(field: SpiceField, firstSeen: number): string {
  return `${field.sector ?? ''}|${field.size ?? ''}|${Math.round(firstSeen)}`;
}

export function decodeSpiceRecord(id: string, value: unknown): (SpiceField & { firstSeen: number }) | null {
  if (typeof value !== 'string') return null;
  const [sector, size, seen] = value.split('|');
  const firstSeen = Number(seen);
  if (!Number.isSafeInteger(firstSeen) || firstSeen <= 0) return null;
  return { id, sector: spiceSector(sector), size: spiceSize(size), firstSeen };
}

/** Gaps needed before a pace is worth showing. */
const PACE_MIN_GAPS = 3;

export type SpicePace = { lastNewAt: number; typicalMinutes: number };

/**
 * How often new fields have turned up in this cycle: the middle gap between the readings that found one. An estimate
 * from what was recorded, not a game timer; the game publishes no next spawn time. The first reading is left out,
 * because the fields it saw were already there.
 */
export function spicePace(fields: readonly { firstSeen: number }[]): SpicePace | null {
  const seen = [...new Set(fields.map((field) => field.firstSeen))].sort((a, b) => a - b).slice(1);
  const gaps = seen.slice(1).map((time, index) => time - seen[index]);
  if (gaps.length < PACE_MIN_GAPS) return null;
  gaps.sort((a, b) => a - b);
  const middle = Math.floor(gaps.length / 2);
  const median = gaps.length % 2 ? gaps[middle] : (gaps[middle - 1] + gaps[middle]) / 2;
  return { lastNewAt: seen[seen.length - 1], typicalMinutes: Math.max(1, Math.round(median / 60_000)) };
}

export type SpiceCycleSummary = {
  /** Cycle id: the wipe that ends it, in milliseconds. */
  id: number;
  /** ISO time of that wipe. */
  endsAt: string;
  current: boolean;
};

export type SpiceCycleView = SpiceCycleSummary & {
  /** Distinct fields recorded in the cycle (all sizes). */
  fields: number;
  large: number;
  sectors: SpiceSector[];
  /** Estimated pace of new fields, when the cycle has recorded enough of them. */
  pace: SpicePace | null;
  /** When the worker last recorded this cycle (ISO); a gap means the history may be incomplete. */
  lastRecordedAt: string | null;
};

/** The whole cycle from its stored hash: fields grouped by sector, richest first. Damaged entries are skipped. */
export function spiceCycleView(id: number, stored: Record<string, string>, now: number): SpiceCycleView {
  const fields: (SpiceField & { firstSeen: number })[] = [];
  for (const [key, value] of Object.entries(stored)) {
    if (key.startsWith('@')) continue;
    const field = decodeSpiceRecord(key, value);
    if (field) fields.push(field);
  }
  const last = Number(stored['@last']);
  return {
    id,
    endsAt: new Date(id).toISOString(),
    current: id > now,
    fields: fields.length,
    large: fields.filter((field) => field.size === 'large').length,
    sectors: spiceBySector(fields),
    pace: spicePace(fields),
    lastRecordedAt: Number.isSafeInteger(last) && last > 0 ? new Date(last).toISOString() : null,
  };
}

/** A cycle id from a query string: whole milliseconds within a sane range, else null. */
export function parseSpiceCycleId(value: string | null): number | null {
  if (!value || !/^\d{12,14}$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

/** What `/api/v2/map/spice-history` answers. */
export type SpiceHistoryResponse = {
  ok: true;
  /** Newest first; the running cycle, when recorded, is first and marked `current`. */
  cycles: SpiceCycleSummary[];
  /** The asked-for cycle, or null when none was asked for or it is no longer kept. */
  cycle: SpiceCycleView | null;
};
