import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { NextResponse } from '../../../server/pages-api';
import { guildOverviewFor } from '../../guilds/server/overview';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';

/**
 * A member's guild at a glance from Discord (`POST /api/v1/bot/guild-overview`, #69): the bot's `/guild`. The bot
 * names only the member who ran the command; the guild and membership are worked out here from their linked character
 * (see `guilds/server/overview.ts`). Guild-private details are only returned to a verified member of that guild.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const schema = z
  .object({
    userId: z.string().regex(SNOWFLAKE),
    guildId: z.string().regex(SNOWFLAKE),
    username: z.string().max(100).default(''),
    roles: z.array(z.string().regex(SNOWFLAKE)).max(50).default([]),
  })
  .strict();

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

function guildUrl(): string | null {
  const appUrl = getServerEnv().APP_URL;
  return appUrl ? new URL('/guild', appUrl).toString() : null;
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:guild-overview', limit: 60 });
  if (refused) return refused;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return answer({ status: 'invalid', error: 'Invalid guild request.' }, 400);
  const input = parsed.data;
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return answer(
      { status: 'refused', code: 'WRONG_GUILD', error: 'Guilds are only shown on the community server.' },
      403,
    );
  try {
    if (await readRestriction(input.userId))
      return answer({ status: 'refused', code: 'RESTRICTED', error: 'Your dashboard access is restricted.' }, 403);
    const overview = await guildOverviewFor({
      userId: input.userId,
      guildId: input.guildId,
      username: input.username,
      roleIds: input.roles,
    });
    return answer({ status: 'ok', ...overview, url: guildUrl() });
  } catch (error) {
    if (error instanceof AppError && error.expose && error.statusCode < 500)
      return answer({ status: 'refused', code: error.code, error: error.message }, error.statusCode);
    return answer({ status: 'unavailable', error: 'Guild data is temporarily unavailable.' }, 503);
  }
}
