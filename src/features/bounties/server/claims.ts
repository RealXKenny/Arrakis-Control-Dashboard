import '../../../lib/assert-server';
import type { Bounty } from './engine';
import { bountyStore } from './store';

/**
 * Collected bounties for the bot's public "bounty claimed" posts (#73): every bounty paid out in the last day, oldest
 * first, from the same "recently collected" list the bounty board shows. The bot posts each `id` once.
 *
 * Only what the public board already shows is sent: the target's and hunter's character names, the amount and when it
 * was paid. The poster stays anonymous (the board hides posters from everyone but themselves and staff), and no Discord
 * or Console ids leave the server.
 */
export const CLAIM_FEED_WINDOW_MS = 24 * 60 * 60_000;
/** The board's "recently collected" list holds 25; a busier day than that only posts the newest 25. */
const RECENT_LIMIT = 25;

export type BountyClaim = {
  id: string;
  targetName: string;
  /** The killer's character name as the Console recorded it; null when the Console did not name them. */
  hunterName: string | null;
  amount: string;
  claimedAt: string;
};

/** Paid bounties within the window, oldest first, so the bot posts them in the order they happened. */
export function claimsFrom(bounties: readonly Bounty[], now: number): BountyClaim[] {
  return bounties
    .filter(
      (bounty): bounty is Bounty & { claimedAt: number } =>
        bounty.state === 'claimed' &&
        typeof bounty.claimedAt === 'number' &&
        now - bounty.claimedAt <= CLAIM_FEED_WINDOW_MS,
    )
    .sort((a, b) => a.claimedAt - b.claimedAt)
    .map((bounty) => ({
      id: bounty.id,
      targetName: bounty.target.name,
      hunterName: bounty.kill?.killerName ?? null,
      amount: bounty.amount,
      claimedAt: new Date(bounty.claimedAt).toISOString(),
    }));
}

/** The feed itself: the board's recently collected list, filtered to the window. Throws when Redis is unavailable. */
export async function bountyClaimFeed(now = Date.now()): Promise<BountyClaim[]> {
  return claimsFrom(await bountyStore.listRecent(RECENT_LIMIT), now);
}
