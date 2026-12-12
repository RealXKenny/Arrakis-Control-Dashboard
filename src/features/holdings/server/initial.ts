import '../../../lib/assert-server';
import type { HoldingsReading } from '../model';
import { FRESH_MS, readHoldingsBoard } from './leaderboard';

/** Server-render the shared holdings board; a missing reading becomes the page's unavailable state, never zeros. */
export async function loadHoldings(): Promise<HoldingsReading | null> {
  try {
    const reading = await readHoldingsBoard();
    return {
      board: reading.data,
      fetchedAt: reading.fetchedAt,
      state: reading.state,
      refreshFailed: reading.refreshFailed,
      refreshMs: FRESH_MS,
      checkedAt: Date.now(),
    };
  } catch {
    return null;
  }
}
