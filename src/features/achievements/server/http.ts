import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json } from '../../../server/http';
import { currentSession } from '../../auth/server/session';
import { linkedIds } from '../../weekly-races/server/http';
import { isDiscordAchievementId, type AchievementsResponse } from '../model';
import { achievementsFor, claimAchievement } from './service';

const ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const OWNER = /^[A-Za-z0-9_.-]{1,64}$/;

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
  json({ ok: false, error: 'Achievements are temporarily unavailable.', code: 'UNAVAILABLE' }, 503);

/** `GET /api/v2/achievements`: the member's own achievements and rewards. Members only. */
export async function achievementsApi(): Promise<Response> {
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to view your achievements.', 401, 'UNAUTHORIZED', true);
  const owner = session.user.id;
  if (!OWNER.test(owner)) throw new AppError('Invalid account.', 403, 'FORBIDDEN', true);
  const blocked = await limited(`achievements:view:${owner}`, 20);
  if (blocked) return blocked;
  try {
    // A failed link check still shows Discord achievements; game milestones then read as not linked.
    const character = await linkedIds(session);
    const linked = Boolean(character?.linked);
    const body: AchievementsResponse = {
      ok: true,
      linked,
      bankOpen: getServerEnv().BANK_ENABLED,
      achievements: await achievementsFor(owner, linked ? character : null),
    };
    return json(body);
  } catch (error) {
    if (error instanceof AppError) throw error;
    return unavailable();
  }
}

/** `POST /api/v2/achievements` `{ action: "claim", id }`: credit an earned reward to the member's own bank. */
export async function achievementsMutation(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to collect rewards.', 401, 'UNAUTHORIZED', true);
  const owner = session.user.id;
  if (!OWNER.test(owner)) throw new AppError('Invalid account.', 403, 'FORBIDDEN', true);
  const blocked = await limited(`achievements:claim:${owner}`, 10);
  if (blocked) return blocked;
  const body: unknown = await request.json().catch(() => null);
  const action = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  if (action.action !== 'claim' || typeof action.id !== 'string' || !ID.test(action.id))
    throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  const id = action.id;
  // Discord achievements need no character; game milestones need a fresh link check.
  let character: { ids: Set<string> } | null = null;
  if (!isDiscordAchievementId(id)) {
    const linked = await linkedIds(session);
    if (!linked) return unavailable();
    if (!linked.linked)
      throw new AppError('Link your character before collecting game achievements.', 409, 'NOT_LINKED', true);
    character = linked;
  }
  const result = await claimAchievement({ id, owner, character });
  return json({ ok: true, ...result });
}
