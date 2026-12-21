import '../../../lib/assert-server';
import type { PlaytimeReading } from '../model';
import { FRESH_MS, readPlaytimeBoard } from './leaderboard';

/** Server-render the shared playtime board; a missing reading becomes the page's unavailable state, never zeros. */
export async function loadPlaytime(): Promise<PlaytimeReading | null> {
  try {
    const reading = await readPlaytimeBoard();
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
