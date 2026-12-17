/**
 * Weekly community jackpot (#126). Browser-safe: the view the casino page renders and the pure arithmetic shared by
 * the server store and its tests.
 *
 * A small share of every settled casino round's opening wager (`CASINO_JACKPOT_SHARE_BPS`, basis points) goes into
 * the pot of the week the round settled in, and the round earns its player one ticket. Weeks are the same Monday
 * 00:00 UTC weeks as the weekly races, so a week ends on Sunday evening in the Americas. When the week ends the
 * `casino-jackpot` worker draws one ticket at random and credits the whole pot to that player's bank. The pot only
 * grows together with a ticket, so every week with a pot has a winner; a week nobody played has nothing to draw.
 *
 * The share comes out of what the house keeps; a player's odds and payouts at the tables never change.
 */

/** Highest share an operator can set: 10% of each opening wager. */
export const JACKPOT_MAX_SHARE_BPS = 1_000;

/** The pot share of one opening wager: `wager * bps / 10000`, rounded down to whole Solaris. */
export function jackpotShare(wager: bigint, bps: number): bigint {
  if (wager <= 0n || !Number.isInteger(bps) || bps <= 0) return 0n;
  return (wager * BigInt(Math.min(bps, JACKPOT_MAX_SHARE_BPS))) / 10_000n;
}

export type JackpotEntry = { owner: string; tickets: number };

/**
 * Picks the winning entry for ticket number `ticket` (0 <= ticket < total tickets). Entries are ordered by owner id so
 * the same tickets and number always give the same winner, which the audit record lets anyone re-check.
 */
export function pickJackpotWinner(entries: readonly JackpotEntry[], ticket: number): JackpotEntry | null {
  const sorted = entries
    .filter((entry) => Number.isInteger(entry.tickets) && entry.tickets > 0)
    .sort((a, b) => (a.owner < b.owner ? -1 : a.owner > b.owner ? 1 : 0));
  let passed = 0;
  for (const entry of sorted) {
    passed += entry.tickets;
    if (ticket < passed) return entry;
  }
  return null;
}

export type JackpotLastDraw = {
  /** The week that was drawn (`YYYY-MM-DD`, its Monday). */
  week: string;
  /** Whole Solaris, as text. */
  pot: string;
  tickets: number;
  drawnAt: number;
  /** True only for the member reading the view, never naming anyone else. */
  youWon: boolean;
  /** For the winner: whether the pot is in their bank yet (it waits while the bank is closed or full). */
  paid: boolean;
};

export type JackpotView = {
  /** False when the operator has not set a share; the page then shows nothing. */
  enabled: boolean;
  /** Basis points of each opening wager that go into the pot. */
  shareBps: number;
  week: { id: string; endsAt: number; pot: string; tickets: number; yourTickets: number };
  last: JackpotLastDraw | null;
};
