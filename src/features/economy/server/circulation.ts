import '../../../lib/assert-server';
import type { StoredBoard } from '../../solaris/server/leaderboard';
import { peekSolarisBoard } from '../../solaris/server/leaderboard';
import { noteCirculation } from './store';

/**
 * Solari in circulation for the economy overview (#148): the sum of every character's balance on the Solaris
 * leaderboard (banked Solari Credit + Solaris coins + coins stored at owned bases), as the board's coordinated crawl
 * last read it. Bank vaults and casino wallets are not included: they are dashboard holdings, shown as movements.
 *
 * Only an existing reading is used (`peekSolarisBoard`), so this never starts a Console crawl of its own.
 */
export function boardTotal(board: StoredBoard): { solari: string; players: number } {
  let total = 0n;
  for (const row of board.rows) if (/^\d{1,24}$/.test(row.balance)) total += BigInt(row.balance);
  return { solari: total.toString(), players: board.rows.length };
}

/** Records the current board's total for its reading's day. Returns 0 when no board has been read yet. */
export async function recordCirculation(): Promise<{ recorded: number }> {
  const reading = await peekSolarisBoard();
  if (!reading) return { recorded: 0 };
  const total = boardTotal(reading.data);
  return { recorded: (await noteCirculation({ ...total, at: reading.fetchedAt })) ? 1 : 0 };
}
