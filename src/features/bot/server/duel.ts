import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { NextResponse } from '../../../server/pages-api';
import { duelFor } from '../../bank/server/duel-service';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';

/**
 * Coin flip and dice duels from Discord (`POST /api/v1/bot/duel`, #122). The bot calls this once the opponent has
 * pressed Accept, naming both members; the stakes come from their player banks and the dashboard draws the result.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const schema = z
  .object({
    userId: z.string().regex(SNOWFLAKE),
    guildId: z.string().regex(SNOWFLAKE),
    username: z.string().max(100).default(''),
    roles: z.array(z.string().regex(SNOWFLAKE)).max(50).default([]),
    opponentId: z.string().regex(SNOWFLAKE),
    game: z.enum(['coin', 'dice']),
    amount: z.string().regex(/^[1-9]\d{0,13}$/),
    idempotencyKey: z.string().regex(/^[A-Za-z0-9_.-]{8,64}$/),
  })
  .strict();

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:duel', limit: 120 });
  if (refused) return refused;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return answer({ status: 'invalid', error: 'Invalid duel request.' }, 400);
  const input = parsed.data;
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return answer(
      { status: 'refused', code: 'WRONG_GUILD', error: 'Duels are only open on the community server.' },
      403,
    );
  try {
    if (await readRestriction(input.userId))
      return answer({ status: 'refused', code: 'RESTRICTED', error: 'Your dashboard access is restricted.' }, 403);
    const duel = await duelFor(
      { id: input.userId, username: input.username || undefined, guildId, roleIds: input.roles, source: 'discord' },
      input,
    );
    // The result is only shown once the stakes have moved.
    const done = duel.state === 'completed';
    return answer({
      status: 'ok',
      duel: {
        id: duel.id,
        game: duel.game,
        amount: duel.amount,
        state: duel.state,
        winnerId: done ? duel.winner : null,
        rolls: done ? duel.rolls : [],
        failureCode: duel.failureCode ?? null,
        failedUserId: duel.failedUser ?? null,
      },
    });
  } catch (error) {
    if (error instanceof AppError && error.expose && error.statusCode < 500)
      return answer({ status: 'refused', code: error.code, error: error.message }, error.statusCode);
    return answer({ status: 'unavailable', error: 'Duels are temporarily unavailable.' }, 503);
  }
}
