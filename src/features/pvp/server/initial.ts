import '../../../lib/assert-server';
import type { PvpReading } from '../model';
import { readPvpBoard } from './leaderboard';

/** Server-render the shared PvP board; a missing reading becomes the page's unavailable state, never zeros. */
export async function loadPvp(): Promise<PvpReading | null> {
  try {
    const reading = await readPvpBoard();
    return { board: reading.data, fetchedAt: reading.fetchedAt, refreshFailed: reading.refreshFailed };
  } catch {
    return null;
  }
}
