import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { CacheUnavailableError } from '../../../lib/cache/shared-cache';
import { currentSession } from '../../auth/server/session';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { assertSameOrigin, json } from '../../../server/http';
import type { DashboardSession } from '../../auth/server/session-store';
import type { WinnerPayment } from '../../solaris/model';
import { claimPrize, prizesFor, winnerPayments } from '../../solaris/server/prizes';
import { WEEK_MS, isWeekId, weekId, weekStart, weekEnd } from '../../solaris/server/weekly';
import { DUNGEON_ID_PATTERN, type DungeonWeeklyResponse } from '../model';
import { readDungeonBoard, readDungeonRuns, readPersonalBests, refreshSeconds, toFreshness } from './leaderboard';
import { dungeonStandings, loadDungeonWeek, publicDungeonStandings, type DungeonStanding } from './weekly';
import { weekPrizeView } from '../../race-prizes/server/store';

const VIEWS = new Set(['board', 'runs', 'personal', 'weekly']);

/** The member's own linked character, checked freshly through the Discord adapter. Never taken from the request. */
async function linkedCharacter(session: DashboardSession) {
  const linked = await getLinkedPlayer(
    {
      guildId: session.guildId,
      channelId: 'dashboard',
      userId: session.user.id,
      username: session.user.username,
      roleIds: session.roleIds ?? [],
      interactionId: `dungeons-${Date.now()}`,
      commandName: 'portal',
    },
    { timeout: 5000 },
  ).catch(() => null);
  if (!linked) return null;
  const pawnId = linked.pawnId == null ? '' : String(linked.pawnId);
  return { linked: Boolean(linked.linked) && /^\d{1,20}$/.test(pawnId), pawnId, onlineStatus: linked.onlineStatus };
}

/** This week's dungeon runs standings and last week's winners, with whether each prize has been paid. */
export async function dungeonWeeklyView(
  now = Date.now(),
): Promise<{ rows: DungeonStanding[]; body: DungeonWeeklyResponse }> {
  const start = weekStart(now);
  const [week, last] = await Promise.all([loadDungeonWeek(weekId(start)), loadDungeonWeek(weekId(start - WEEK_MS))]);
  const rows = week ? dungeonStandings(week) : [];
  const payments: Record<number, WinnerPayment> = last?.closed
    ? await winnerPayments('dungeons', last, now).catch(() => ({}))
    : {};
  return {
    rows,
    body: {
      ok: true,
      week: {
        id: weekId(start),
        startsAt: start,
        endsAt: weekEnd(start),
        updatedAt: week?.latestAt || null,
        standings: publicDungeonStandings(rows),
      },
      ...(await weekPrizeView('dungeons', weekId(start))),
      last: last?.closed
        ? {
            id: last.id,
            winners: last.closed.winners.map(({ place, name, runs, prize }) => ({
              place,
              name,
              runs,
              prize,
              payment: payments[place] ?? null,
            })),
          }
        : null,
    },
  };
}

function integer(value: string | null, max: number): number | null {
  if (value === null || value === '') return null;
  if (!/^\d{1,6}$/.test(value)) throw new AppError('Invalid filter.', 400, 'INVALID_QUERY', true);
  const parsed = Number(value);
  if (parsed > max) throw new AppError('Invalid filter.', 400, 'INVALID_QUERY', true);
  return parsed;
}

const unavailable = () =>
  json({ ok: false, error: 'Dungeon records are temporarily unavailable.', code: 'UNAVAILABLE' }, 503);

/**
 * `GET /api/v2/dungeons?view=board|runs|personal|weekly`. Members only. Board and run pages are shared readings served from
 * the cache; a browser asking more often than the refresh interval never reaches the Console. Personal bests resolve
 * the member's own linked character freshly on every request and are never accepted from a client-supplied id.
 */
export async function dungeonsApi(request: Request): Promise<Response> {
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to view dungeon records.', 401, 'UNAUTHORIZED', true);
  const params = new URL(request.url).searchParams;
  const view = params.get('view') ?? 'board';
  if (!VIEWS.has(view)) throw new AppError('Invalid view.', 400, 'INVALID_QUERY', true);

  const limit = await checkRateLimit(`dungeons:${view === 'personal' ? 'personal' : 'read'}:${session.user.id}`, {
    limit: view === 'personal' ? 10 : 60,
    windowMs: 60_000,
  });
  if (!limit.allowed)
    return json(
      { ok: false, error: 'Too many requests. Try again shortly.', code: 'RATE_LIMITED' },
      limit.storageUnavailable ? 503 : 429,
      { 'Retry-After': String(Math.max(1, limit.retryAfter)) },
    );

  try {
    if (view === 'weekly') return json((await dungeonWeeklyView()).body);
    if (view === 'personal') {
      const character = await linkedCharacter(session);
      if (!character) return unavailable();
      if (!character.linked)
        return json({ ok: true, linked: false, board: null, freshness: null, weekly: null, prizes: [] });
      const [reading, weekly, prizes] = await Promise.all([
        readPersonalBests(character.pawnId),
        dungeonWeeklyView().catch(() => null),
        prizesFor(character.pawnId, Date.now(), 'dungeons').catch(() => []),
      ]);
      const index = weekly ? weekly.rows.findIndex((row) => row.id === character.pawnId) : -1;
      const mine = weekly && index >= 0 ? { rank: index + 1, runs: weekly.rows[index]!.runs } : null;
      return json({
        ok: true,
        linked: true,
        board: reading.data,
        freshness: toFreshness(reading),
        weekly: mine,
        prizes,
      });
    }

    const board = await readDungeonBoard();
    if (view === 'board')
      return json({ ok: true, board: board.data, freshness: toFreshness(board), refreshSeconds: refreshSeconds() });

    const dungeonId = params.get('dungeonId');
    if (dungeonId && !DUNGEON_ID_PATTERN.test(dungeonId))
      throw new AppError('Invalid filter.', 400, 'INVALID_QUERY', true);
    const runs = await readDungeonRuns(
      {
        page: integer(params.get('page'), 1_000_000) ?? 0,
        dungeonId: dungeonId || null,
        difficulty: integer(params.get('difficulty'), 1_000_000),
      },
      board.data,
    );
    return json({ ok: true, runs: runs.data, freshness: toFreshness(runs) });
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof CacheUnavailableError) return unavailable();
    // Any upstream failure without a cached reading is an honest "unavailable", never zeros or an empty board.
    return unavailable();
  }
}

/** `POST /api/v2/dungeons` `{ action: "claim", weekId }`: collect a weekly dungeon prize for the member's own character. */
export async function dungeonsMutation(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to collect prizes.', 401, 'UNAUTHORIZED', true);
  const limit = await checkRateLimit(`dungeons:claim:${session.user.id}`, { limit: 5, windowMs: 60_000 });
  if (!limit.allowed)
    return json(
      { ok: false, error: 'Too many requests. Try again shortly.', code: 'RATE_LIMITED' },
      limit.storageUnavailable ? 503 : 429,
      { 'Retry-After': String(Math.max(1, limit.retryAfter)) },
    );
  const body: unknown = await request.json().catch(() => null);
  const action = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  if (action.action !== 'claim' || !isWeekId(action.weekId))
    throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  const character = await linkedCharacter(session);
  if (!character) return unavailable();
  if (!character.linked) throw new AppError('Link your character before collecting prizes.', 409, 'NOT_LINKED', true);
  const result = await claimPrize(action.weekId, character, session.user.id, Date.now(), 'dungeons');
  return json({ ok: true, ...result });
}
