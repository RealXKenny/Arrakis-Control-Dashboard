/**
 * Bounty board (browser-safe types). Members post Solaris bounties on other players' characters. The Solaris are held
 * in the poster's player bank (escrow) until a recorded PvP kill of the target pays them to the killer's bank, or the
 * bounty runs out and they go back. Names only, never Console ids or other members' accounts.
 */

/** Smallest bounty, in Solaris. */
export const BOUNTY_MIN = 1_000;
/** Bounties a member may have running at once. */
export const BOUNTY_MAX_ACTIVE = 5;
/** Days a bounty stays up before it is refunded. */
export const BOUNTY_DAYS = 7;
/** Hours the killer has to collect a won bounty before it goes back on the board. */
export const BOUNTY_CLAIM_HOURS = 24;
/** Hours after collecting a bounty on a target before the same hunter can collect another kill of that target. */
export const BOUNTY_COOLDOWN_HOURS = 24;

/**
 * open      on the board, waiting for a kill
 * won       a recorded kill of the target; waiting for the killer to collect
 * claimed   paid into the killer's bank
 * expired   ran out; the Solaris went back to the poster
 * cancelled taken down by the poster or staff; the Solaris went back to the poster
 */
export type PublicBountyState = 'open' | 'won' | 'claimed' | 'expired' | 'cancelled';

export type PublicBounty = {
  id: string;
  targetName: string;
  amount: string;
  state: PublicBountyState;
  createdAt: number;
  expiresAt: number;
  /** The recorded kill (won and claimed). */
  kill: { at: number; killerName: string | null } | null;
  claimedAt: number | null;
  /** Posted by the signed-in member. */
  mine: boolean;
  /** Only for the poster themselves and staff; everyone else sees bounties anonymously. */
  posterName: string | null;
  /** The signed-in member's linked character made the recorded kill, so they can collect it. */
  collectable: boolean;
  /**
   * When the bounty finished (#127): collected, or refunded to the poster. Null while it is still running, and for
   * `expired`/`cancelled` while the refund is still being made.
   */
  endedAt: number | null;
  /** Why an expired or cancelled bounty ended. Only for the poster themselves and staff; null for everyone else. */
  endReason: BountyEndReason | null;
};

/**
 * expired  ran out after {@link BOUNTY_DAYS} days
 * poster   taken down by the poster
 * staff    removed by staff
 * system   ended by the dashboard, for example when the bank could not hold the Solaris
 */
export type BountyEndReason = 'expired' | 'poster' | 'staff' | 'system';

/** Filters of the poster's bounty history (#127). */
export const BOUNTY_HISTORY_FILTERS = ['all', 'claimed', 'expired', 'cancelled'] as const;
export type BountyHistoryFilter = (typeof BOUNTY_HISTORY_FILTERS)[number];

const ENDED: ReadonlySet<PublicBountyState> = new Set(['claimed', 'expired', 'cancelled']);

/**
 * The poster's finished bounties (collected, ran out or taken down), most recently ended first, for one filter.
 * Bounties whose refund is still being made sort first, since they ended last.
 */
export function bountyHistory(mine: readonly PublicBounty[], filter: BountyHistoryFilter = 'all'): PublicBounty[] {
  return mine
    .filter((bounty) => ENDED.has(bounty.state) && (filter === 'all' || bounty.state === filter))
    .sort((a, b) => (b.endedAt ?? Infinity) - (a.endedAt ?? Infinity) || b.createdAt - a.createdAt);
}

/** How many finished bounties each history filter holds. */
export function bountyHistoryCounts(mine: readonly PublicBounty[]): Record<BountyHistoryFilter, number> {
  const counts: Record<BountyHistoryFilter, number> = { all: 0, claimed: 0, expired: 0, cancelled: 0 };
  for (const bounty of mine) {
    if (!ENDED.has(bounty.state)) continue;
    counts.all += 1;
    counts[bounty.state as Exclude<BountyHistoryFilter, 'all'>] += 1;
  }
  return counts;
}

export type BountyBoardResponse = {
  ok: true;
  /** Whether bounties can be posted and collected right now (`BANK_ENABLED`). */
  bankOpen: boolean;
  /** Whether the member's character is linked (needed to post and collect). */
  linked: boolean;
  /** Staff (administrators) see poster names and can take bounties down. */
  staff: boolean;
  /** Bounties on the board now (open or won), highest first. */
  board: PublicBounty[];
  /** Most recent paid bounties. */
  recent: PublicBounty[];
  /** The member's own bounties, newest first: running ones and the history (up to 50). */
  mine: PublicBounty[];
  limits: { min: number; maxActive: number; days: number; claimHours: number; cooldownHours: number };
};

export type BountyTargetsResponse = { ok: true; targets: string[] };

/** Total Solaris on one target across its open bounties. */
export function bountyTotals(
  bounties: readonly PublicBounty[],
): Array<{ targetName: string; total: string; count: number }> {
  const totals = new Map<string, { targetName: string; total: bigint; count: number }>();
  for (const bounty of bounties) {
    if (bounty.state !== 'open' && bounty.state !== 'won') continue;
    const key = bounty.targetName.toLowerCase();
    const known = totals.get(key) ?? { targetName: bounty.targetName, total: 0n, count: 0 };
    known.total += BigInt(bounty.amount);
    known.count += 1;
    totals.set(key, known);
  }
  return [...totals.values()]
    .sort((a, b) => (b.total > a.total ? 1 : b.total < a.total ? -1 : a.targetName.localeCompare(b.targetName)))
    .map((row) => ({ targetName: row.targetName, total: row.total.toString(), count: row.count }));
}
