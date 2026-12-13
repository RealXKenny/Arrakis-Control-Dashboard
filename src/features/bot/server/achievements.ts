import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { recordAudit } from '../../../lib/security/audit';
import { NextResponse } from '../../../server/pages-api';
import { reportDiscordAchievements } from '../../achievements/server/service';
import { readRestriction } from '../../staff/server/store';
import { refuseBotRequest } from './auth';

/**
 * Discord community achievements (`POST /api/v1/bot/achievements`). When the bot's leveling system unlocks an
 * achievement it sends every achievement the member has unlocked so far; the dashboard records them and credits each
 * unpaid reward (`ACHIEVEMENT_TIER_REWARDS` by tier) to the member's player bank, keyed by the same Discord user ID.
 * Ids the dashboard does not know are ignored, and reporting again never pays twice. Anything that cannot be paid now
 * (bank closed or full) waits on the member's Achievements page.
 */
const SNOWFLAKE = /^\d{15,25}$/;
const schema = z
  .object({
    userId: z.string().regex(SNOWFLAKE),
    guildId: z.string().regex(SNOWFLAKE),
    unlocked: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/)).max(64),
  })
  .strict();

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:achievements', limit: 240 });
  if (refused) return refused;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return answer({ error: 'Invalid achievements report.' }, 400);
  const input = parsed.data;
  const guildId = getServerEnv().DISCORD_GUILD_ID;
  if (!guildId || input.guildId !== guildId)
    return answer({ code: 'WRONG_GUILD', error: 'Rewards are only paid on the community server.' }, 403);
  try {
    if (await readRestriction(input.userId))
      return answer({ code: 'RESTRICTED', error: 'Your dashboard access is restricted.' }, 403);
    const rewards = await reportDiscordAchievements(input.userId, input.unlocked);
    const paid = rewards.filter((reward) => reward.state === 'paid').length;
    if (paid > 0)
      void recordAudit({
        event: 'bank.discord_achievements',
        outcome: 'success',
        actor: input.userId,
        data: { reported: input.unlocked.length, paid },
      });
    const appUrl = getServerEnv().APP_URL;
    return answer({ rewards, url: appUrl ? new URL('/achievements', appUrl).toString() : null });
  } catch {
    return answer({ error: 'Achievement rewards are temporarily unavailable.' }, 503);
  }
}
