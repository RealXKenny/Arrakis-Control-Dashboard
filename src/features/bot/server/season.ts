import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { readSeasonPassSummary } from '../../seasons/server/pass-summary';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';

/**
 * The member's season pass for Discord (`POST /api/v1/bot/season`, bot #134 and dashboard #207): the bot's `/season`
 * shows the level, points, next reward and every unlocked reward with its claim state, from the same summary as the
 * Portal's season card (`features/seasons/pass-summary.ts`), so both always agree.
 *
 * Read-only. Claiming stays on the season pass page, which checks the linked character and that it is offline before
 * anything is sent to the game; this route never syncs or claims. The bot names only the member who ran the command.
 * `season` is `null` while no season has been published.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const schema = z
  .object({
    userId: z.string().regex(SNOWFLAKE),
    guildId: z.string().regex(SNOWFLAKE),
    action: z.literal('view'),
  })
  .strict();

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

function seasonUrl(): string | null {
  const appUrl = getServerEnv().APP_URL;
  return appUrl ? new URL('/seasons', appUrl).toString() : null;
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:season', limit: 240 });
  if (refused) return refused;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return answer({ status: 'invalid', error: 'Invalid season request.' }, 400);
  const input = parsed.data;
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return answer(
      { status: 'refused', code: 'WRONG_GUILD', error: 'The season pass is only on the community server.' },
      403,
    );
  try {
    if (await readRestriction(input.userId))
      return answer({ status: 'refused', code: 'RESTRICTED', error: 'Your dashboard access is restricted.' }, 403);
    const pass = await readSeasonPassSummary(input.userId);
    return answer({ status: 'ok', pass, url: seasonUrl() });
  } catch {
    // Redis down or a damaged record: say so rather than showing an empty pass.
    return answer({ status: 'unavailable', error: 'The season pass is temporarily unavailable.' }, 503);
  }
}
