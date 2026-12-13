import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json } from '../../../server/http';
import { currentSession } from '../../auth/server/session';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { streakReward, type StreakBoardResponse, type StreakPersonalResponse } from '../model';
import { claimStreakRewards, streakRewardsFor } from './rewards';
import {
  configuredStreakRewards,
  currentStreak,
  loadStreakBoard,
  publicStreakStandings,
  streakDay,
  streakDayEndsAt,
  streakStandings,
} from './streaks';

const VIEWS = new Set(['board', 'personal']);
const ID = /^[1-9]\d{0,19}$/;
const OWNER = /^[A-Za-z0-9_.-]{1,64}$/;

export type StreakMember = { userId: string; guildId: string; username: string; roleIds: readonly string[] };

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
  json({ ok: false, error: 'Login streaks are temporarily unavailable.', code: 'UNAVAILABLE' }, 503);

/** The member's own linked character ids (pawn and controller), checked freshly. Never taken from the request. */
export async function streakCharacterIds(member: StreakMember): Promise<{ linked: boolean; ids: Set<string> } | null> {
  const linked = await getLinkedPlayer(
    {
      guildId: member.guildId,
      channelId: 'dashboard',
      userId: member.userId,
      username: member.username,
      roleIds: [...member.roleIds],
      interactionId: `streaks-${Date.now()}`,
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

/** The public board: the running streak day, the reward ladder and the longest streaks still going. */
export async function streakBoardView(now = Date.now()): Promise<StreakBoardResponse> {
  const today = streakDay(now);
  const board = await loadStreakBoard();
  return {
    ok: true,
    day: { id: today, endsAt: streakDayEndsAt(now) },
    rewards: configuredStreakRewards(),
    bankOpen: getServerEnv().BANK_ENABLED,
    standings: publicStreakStandings(streakStandings(board, today)),
    updatedAt: board?.updatedAt ?? null,
  };
}

/** The member's own streak and rewards, for the website and the bot. */
export async function streakPersonalView(
  character: { linked: boolean; ids: ReadonlySet<string> },
  now = Date.now(),
): Promise<StreakPersonalResponse> {
  const rewards = configuredStreakRewards();
  if (!character.linked)
    return {
      ok: true,
      linked: false,
      streak: 0,
      best: 0,
      playedToday: false,
      nextReward: streakReward(rewards, 1),
      rewards: [],
    };
  const today = streakDay(now);
  const board = await loadStreakBoard();
  // Pawn and controller are one character; whichever id the directory reports carries the record.
  const mine = [...character.ids]
    .map((id) => board?.characters[id])
    .filter((entry) => entry !== undefined)
    .sort((a, b) => b.lastDay.localeCompare(a.lastDay))[0];
  const streak = currentStreak(mine, today);
  const playedToday = mine?.lastDay === today;
  return {
    ok: true,
    linked: true,
    streak,
    best: mine?.best ?? 0,
    playedToday,
    nextReward: streakReward(rewards, streak + 1),
    rewards: await streakRewardsFor(character.ids, now),
  };
}

async function sessionMember() {
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to view login streaks.', 401, 'UNAUTHORIZED', true);
  const member: StreakMember = {
    userId: session.user.id,
    guildId: session.guildId,
    username: session.user.username,
    roleIds: session.roleIds ?? [],
  };
  return member;
}

/** `GET /api/v2/login-streaks?view=board|personal`. Members only. */
export async function loginStreaksApi(request: Request): Promise<Response> {
  const member = await sessionMember();
  const view = new URL(request.url).searchParams.get('view') ?? 'board';
  if (!VIEWS.has(view)) throw new AppError('Invalid view.', 400, 'INVALID_QUERY', true);
  const blocked = await limited(`streaks:${view}:${member.userId}`, view === 'personal' ? 10 : 60);
  if (blocked) return blocked;
  try {
    if (view === 'board') return json(await streakBoardView());
    const character = await streakCharacterIds(member);
    if (!character) return unavailable();
    return json(await streakPersonalView(character));
  } catch (error) {
    if (error instanceof AppError) throw error;
    return unavailable();
  }
}

/** `POST /api/v2/login-streaks` `{ action: "claim" }`: credit every earned streak reward to the member's own bank. */
export async function loginStreaksMutation(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const member = await sessionMember();
  const blocked = await limited(`streaks:claim:${member.userId}`, 5);
  if (blocked) return blocked;
  const body: unknown = await request.json().catch(() => null);
  const action = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  if (action.action !== 'claim') throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  if (!OWNER.test(member.userId)) throw new AppError('Invalid account.', 403, 'FORBIDDEN', true);
  const character = await streakCharacterIds(member);
  if (!character) return unavailable();
  if (!character.linked)
    throw new AppError('Link your character before collecting streak rewards.', 409, 'NOT_LINKED', true);
  const result = await claimStreakRewards({ owner: member.userId, ids: character.ids });
  return json({ ok: true, ...result });
}
