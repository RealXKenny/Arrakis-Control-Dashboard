import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json } from '../../../server/http';
import { currentSession } from '../../auth/server/session';
import type { DashboardSession } from '../../auth/server/session-store';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { isWeekId, WEEK_MS, weekId, weekStart, weekEnd } from '../../solaris/server/weekly';
import { isRaceBoard, type RaceBoard, type RacePayment, type RaceWeeklyResponse } from '../model';
import { claimRacePrize, racePayments, racePrizesFor } from './prizes';
import { loadRaceWeek, publicRaceStandings, raceStandings, type RaceRow } from './race';
import { weekPrizeView } from '../../race-prizes/server/store';

const VIEWS = new Set(['weekly', 'personal']);
const ID = /^[1-9]\d{0,19}$/;

async function limited(key: string, limit: number) {
  const result = await checkRateLimit(key, { limit, windowMs: 60_000 });
  if (result.allowed) return null;
  return json(
    { ok: false, error: 'Too many requests. Try again shortly.', code: 'RATE_LIMITED' },
    result.storageUnavailable ? 503 : 429,
    { 'Retry-After': String(Math.max(1, result.retryAfter)) },
  );
}

const unavailable = () =>
  json({ ok: false, error: 'The weekly race is temporarily unavailable.', code: 'UNAVAILABLE' }, 503);

/** The member's own linked character ids (pawn and controller), checked freshly. Never taken from the request. */
export async function linkedIds(session: DashboardSession): Promise<{ linked: boolean; ids: Set<string> } | null> {
  const linked = await getLinkedPlayer(
    {
      guildId: session.guildId,
      channelId: 'dashboard',
      userId: session.user.id,
      username: session.user.username,
      roleIds: session.roleIds ?? [],
      interactionId: `races-${Date.now()}`,
      commandName: 'portal',
    },
    { timeout: 5000 },
  ).catch(() => null);
  if (!linked) return null;
  const ids = new Set(
    [linked.pawnId, linked.controllerId]
      .map((value) => (value == null ? '' : String(value)))
      .filter((id) => ID.test(id)),
  );
  return { linked: Boolean(linked.linked) && ids.size > 0, ids };
}

/** This week's standings and last week's winners for one race, with whether each prize was collected. */
export async function raceWeeklyView(
  board: RaceBoard,
  now = Date.now(),
): Promise<{ rows: RaceRow[]; body: RaceWeeklyResponse }> {
  const start = weekStart(now);
  const [week, last] = await Promise.all([
    loadRaceWeek(board, weekId(start)),
    loadRaceWeek(board, weekId(start - WEEK_MS)),
  ]);
  const rows = week ? raceStandings(week) : [];
  const payments: Record<number, RacePayment> = last?.closed ? await racePayments(board, last).catch(() => ({})) : {};
  return {
    rows,
    body: {
      ok: true,
      board,
      week: {
        id: weekId(start),
        startsAt: start,
        endsAt: weekEnd(start),
        updatedAt: week?.latestAt || null,
        standings: publicRaceStandings(rows),
      },
      ...(await weekPrizeView(board, weekId(start))),
      bankOpen: getServerEnv().BANK_ENABLED,
      last: last?.closed
        ? {
            id: last.id,
            winners: last.closed.winners.map(({ place, name, score, prize }) => ({
              place,
              name,
              score,
              prize,
              payment: payments[place] ?? null,
            })),
          }
        : null,
    },
  };
}

function boardOf(request: Request): RaceBoard {
  const board = new URL(request.url).searchParams.get('board');
  if (!isRaceBoard(board)) throw new AppError('Invalid board.', 400, 'INVALID_QUERY', true);
  return board;
}

/** `GET /api/v2/weekly-races?board=pvp|playtime&view=weekly|personal`. Members only. */
export async function weeklyRacesApi(request: Request): Promise<Response> {
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to view the weekly race.', 401, 'UNAUTHORIZED', true);
  const board = boardOf(request);
  const view = new URL(request.url).searchParams.get('view') ?? 'weekly';
  if (!VIEWS.has(view)) throw new AppError('Invalid view.', 400, 'INVALID_QUERY', true);
  const blocked = await limited(`races:${view}:${session.user.id}`, view === 'personal' ? 10 : 60);
  if (blocked) return blocked;
  try {
    if (view === 'weekly') return json((await raceWeeklyView(board)).body);
    const character = await linkedIds(session);
    if (!character) return unavailable();
    if (!character.linked) return json({ ok: true, linked: false, weekly: null, prizes: [] });
    const [weekly, prizes] = await Promise.all([
      raceWeeklyView(board).catch(() => null),
      racePrizesFor(board, character.ids).catch(() => []),
    ]);
    const index = weekly ? weekly.rows.findIndex((row) => character.ids.has(row.id)) : -1;
    const mine = weekly && index >= 0 ? { rank: index + 1, score: weekly.rows[index]!.score } : null;
    return json({ ok: true, linked: true, weekly: mine, prizes });
  } catch (error) {
    if (error instanceof AppError) throw error;
    return unavailable();
  }
}

/** `POST /api/v2/weekly-races?board=…` `{ action: "claim", weekId }`: credit a won prize to the member's own bank. */
export async function weeklyRacesMutation(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to collect prizes.', 401, 'UNAUTHORIZED', true);
  const board = boardOf(request);
  const blocked = await limited(`races:claim:${session.user.id}`, 5);
  if (blocked) return blocked;
  const body: unknown = await request.json().catch(() => null);
  const action = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  if (action.action !== 'claim' || !isWeekId(action.weekId))
    throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  const owner = session.user.id;
  if (!/^[A-Za-z0-9_.-]{1,64}$/.test(owner)) throw new AppError('Invalid account.', 403, 'FORBIDDEN', true);
  const character = await linkedIds(session);
  if (!character) return unavailable();
  if (!character.linked) throw new AppError('Link your character before collecting prizes.', 409, 'NOT_LINKED', true);
  const result = await claimRacePrize({ board, week: action.weekId, owner, ids: character.ids });
  return json({ ok: true, ...result });
}
