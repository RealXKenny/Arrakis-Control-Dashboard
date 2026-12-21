import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { NextResponse } from '../../../server/pages-api';
import { streakCharacterIds, streakPersonalView } from '../../login-streaks/server/http';
import { claimStreakRewards } from '../../login-streaks/server/rewards';
import { configuredStreakRewards, streakDay, streakDayEndsAt } from '../../login-streaks/server/streaks';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';

/**
 * Daily login streaks from Discord (`POST /api/v1/bot/streaks`, #72): the bot's `/daily`. The streak is the website's
 * own (a character seen in the game on a streak day keeps it going, see `login-streaks/server/streaks.ts`), so Discord
 * and the dashboard always show the same count. `view` reads the member's streak and earned rewards; `collect` credits
 * every uncollected streak day into their player bank with the same once-per-character-and-day claim markers as the
 * website's Collect button, so a day can never be paid twice whichever side collects it.
 *
 * The bot names only the member who ran the command; their linked character is looked up fresh, never taken from the
 * request.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const member = {
  userId: z.string().regex(SNOWFLAKE),
  guildId: z.string().regex(SNOWFLAKE),
  username: z.string().max(100).default(''),
  roles: z.array(z.string().regex(SNOWFLAKE)).max(50).default([]),
};
const schema = z.union([
  z.object({ ...member, action: z.literal('view') }).strict(),
  z.object({ ...member, action: z.literal('collect') }).strict(),
]);

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

function streaksUrl(): string | null {
  const appUrl = getServerEnv().APP_URL;
  return appUrl ? new URL('/playtime?tab=streak', appUrl).toString() : null;
}

/** The running streak day, the reward ladder and whether rewards can be collected, alongside the member's own view. */
function context(now: number) {
  return {
    day: { id: streakDay(now), endsAt: streakDayEndsAt(now) },
    ladder: configuredStreakRewards(),
    bankOpen: getServerEnv().BANK_ENABLED === true,
  };
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:streaks', limit: 240 });
  if (refused) return refused;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return answer({ status: 'invalid', error: 'Invalid streak request.' }, 400);
  const input = parsed.data;
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return answer(
      { status: 'refused', code: 'WRONG_GUILD', error: 'Login streaks are only on the community server.' },
      403,
    );
  try {
    if (await readRestriction(input.userId))
      return answer({ status: 'refused', code: 'RESTRICTED', error: 'Your dashboard access is restricted.' }, 403);
    const character = await streakCharacterIds({
      userId: input.userId,
      guildId: input.guildId,
      username: input.username,
      roleIds: input.roles,
    });
    if (!character) return answer({ status: 'unavailable', error: 'Login streaks are temporarily unavailable.' }, 503);
    if (input.action === 'view') {
      const now = Date.now();
      const streak = await streakPersonalView(character, now);
      return answer({ status: 'ok', streak: withoutEnvelope(streak), ...context(now), url: streaksUrl() });
    }
    if (!character.linked)
      return answer(
        { status: 'refused', code: 'NOT_LINKED', error: 'Link your character before collecting streak rewards.' },
        409,
      );
    const collected = await claimStreakRewards({ owner: input.userId, ids: character.ids });
    const now = Date.now();
    const streak = await streakPersonalView(character, now);
    return answer({
      status: 'ok',
      collected: { days: collected.days, amount: collected.amount, full: collected.full },
      streak: withoutEnvelope(streak),
      ...context(now),
      url: streaksUrl(),
    });
  } catch (error) {
    if (error instanceof AppError && error.expose && error.statusCode < 500)
      return answer({ status: 'refused', code: error.code, error: error.message }, error.statusCode);
    return answer({ status: 'unavailable', error: 'Login streaks are temporarily unavailable.' }, 503);
  }
}

/** The personal view without its own `ok` flag, nested under `streak`. */
function withoutEnvelope<T extends { ok: true }>(view: T): Omit<T, 'ok'> {
  const { ok: _ok, ...rest } = view;
  return rest;
}
