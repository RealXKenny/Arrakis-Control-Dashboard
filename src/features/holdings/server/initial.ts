import '../../../lib/assert-server';
import type { HoldingsReading } from '../model';
import { readHoldingsBoard } from './leaderboard';

/** Server-render the shared holdings board; a missing reading becomes the page's unavailable state, never zeros. */
export async function loadHoldings(): Promise<HoldingsReading | null> {
  try {
    const reading = await readHoldingsBoard();
    return { board: reading.data, fetchedAt: reading.fetchedAt, refreshFailed: reading.refreshFailed };
  } catch {
    return null;
  }
}
