import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { json } from '../../../server/http';
import { currentSession } from '../../auth/server/session';
import { HISTORY_WEEKS, isHistoryBoard, type RaceHistoryResponse } from '../model';
import { readRaceHistory } from './history';

/**
 * `GET /api/v2/race-history?board=solaris|dungeons|pvp|playtime` (#117). Members only, 30 reads per account per
 * minute. Serves the archived final results of past weeks (names, scores, prizes and payment status, never player
 * ids) straight from Redis; it never reaches the Console.
 */
export async function raceHistoryApi(request: Request): Promise<Response> {
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to view past weeks.', 401, 'UNAUTHORIZED', true);
  const board = new URL(request.url).searchParams.get('board');
  if (!isHistoryBoard(board)) throw new AppError('Invalid board.', 400, 'INVALID_QUERY', true);
  const limit = await checkRateLimit(`race-history:${session.user.id}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed)
    return json(
      { ok: false, error: 'Too many requests. Try again shortly.', code: 'RATE_LIMITED' },
      limit.storageUnavailable ? 503 : 429,
      { 'Retry-After': String(Math.max(1, limit.retryAfter)) },
    );
  try {
    const body: RaceHistoryResponse = {
      ok: true,
      board,
      weeks: await readRaceHistory(board),
      weeksKept: HISTORY_WEEKS,
    };
    return json(body);
  } catch {
    return json({ ok: false, error: 'Past weeks are temporarily unavailable.', code: 'UNAVAILABLE' }, 503);
  }
}
