import { easternDay } from '../../../lib/time/eastern';

/**
 * Guild bank daily withdrawal limits (#104), browser-safe part.
 *
 * The guild Leader may set, per member and per Eastern day, how much Solaris and how many item units can be withdrawn
 * from the guild bank without anyone else's say-so. A withdrawal that would take a member past a limit is not refused:
 * it becomes a pending **over-limit request** that another manager (the Leader, or a rank with the Guild bank
 * permission, but never the member who asked) approves or declines. The guild bank log then shows who approved it.
 *
 * Who is limited: everyone who can withdraw directly (ranks with the Guild bank permission) except the Leader, who sets
 * the limits and so is never held by them. Ordinary members never withdraw directly; their requests always needed
 * approval and still do. With no limits saved, nothing changes from before #104.
 */

/** A request id prefix marking an over-limit withdrawal, so the log can label its move without a schema change. */
export const OVER_LIMIT_PREFIX = 'ol-';

/** Highest Solaris limit a leader can set: the most one transfer may move. */
export const MAX_SOLARIS_LIMIT = 1_000_000_000_000n;
/** Highest item-unit limit a leader can set. */
export const MAX_ITEMS_LIMIT = 1_000_000;

export type GuildBankLimits = {
  /** Solaris one member may withdraw per Eastern day without approval, as a whole-number string; null for no limit. */
  solarisPerDay: string | null;
  /** Item units one member may withdraw per Eastern day without approval; null for no limit. */
  itemsPerDay: number | null;
};

export const NO_GUILD_BANK_LIMITS: GuildBankLimits = { solarisPerDay: null, itemsPerDay: null };

/** What the signed-in manager has withdrawn today, and the limits that apply to them (null when none apply). */
export type GuildBankAllowance = {
  /** The Eastern day the counts are for, `YYYY-MM-DD`. */
  day: string;
  solarisUsed: string;
  itemsUsed: number;
};

/** The Eastern calendar day of a time, `YYYY-MM-DD`: limits reset at 12:00 AM Eastern Time for everyone. */
export const limitDay = easternDay;

/**
 * Validates a leader's limit input. Solaris is a whole-number string from 1 to {@link MAX_SOLARIS_LIMIT}; items a
 * whole number from 1 to {@link MAX_ITEMS_LIMIT}; null (or an empty string) means no limit.
 * @returns the canonical limits, or null when the input is invalid.
 */
export function parseGuildBankLimits(input: { solarisPerDay: unknown; itemsPerDay: unknown }): GuildBankLimits | null {
  let solaris: string | null = null;
  if (input.solarisPerDay !== null && input.solarisPerDay !== '') {
    if (typeof input.solarisPerDay !== 'string' || !/^\d{1,13}$/.test(input.solarisPerDay.trim())) return null;
    const value = BigInt(input.solarisPerDay.trim());
    if (value < 1n || value > MAX_SOLARIS_LIMIT) return null;
    solaris = value.toString();
  }
  let items: number | null = null;
  if (input.itemsPerDay !== null && input.itemsPerDay !== '') {
    if (typeof input.itemsPerDay !== 'number' || !Number.isSafeInteger(input.itemsPerDay)) return null;
    if (input.itemsPerDay < 1 || input.itemsPerDay > MAX_ITEMS_LIMIT) return null;
    items = input.itemsPerDay;
  }
  return { solarisPerDay: solaris, itemsPerDay: items };
}

/** True when a request or move id marks an over-limit withdrawal. */
export function isOverLimitRequest(requestId: string | null | undefined): boolean {
  return typeof requestId === 'string' && requestId.startsWith(OVER_LIMIT_PREFIX);
}
