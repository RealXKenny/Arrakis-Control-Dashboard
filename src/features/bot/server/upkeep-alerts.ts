import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { recordAudit } from '../../../lib/security/audit';
import { NextResponse } from '../../../server/pages-api';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { readUpkeepAlerts, setDiscordUpkeepAlerts } from '../../upkeep/server/watch';
import { refuseBotRequest } from './auth';

const snowflake = z.string().regex(/^\d{15,25}$/);
const requestSchema = z
  .object({
    userId: snowflake,
    guildId: snowflake,
    username: z.string().max(100).default(''),
    roles: z.array(snowflake).max(250).default([]),
    action: z.enum(['on', 'off', 'status']),
  })
  .strict();

/**
 * Low-upkeep DMs from Discord (`POST /api/v1/bot/upkeep-alerts`): the bot's `/base alerts` and the Turn off button
 * under each upkeep DM. The bot sends only the member who acted. Turning DMs on first checks, through the game link,
 * that their Discord account has a character, then enrols them in the background base checks; off and status need no
 * link. The answer carries only that member's own setting.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:upkeep-alerts', limit: 60 });
  if (refused) return refused;
  const input = requestSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid upkeep alert request.' }, { status: 400 });
  const { userId, guildId, username, roles: roleIds, action } = input.data;
  const answer = (body: Record<string, unknown>, status = 200) =>
    NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
  // A member's own budget, so one person cannot spend the game link checks for everyone.
  const limit = await checkRateLimit(`bot:v1:upkeep-alerts:${userId}`, { limit: 6, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited', retryAfter: limit.retryAfter }, 429);
  const url = new URL('/upkeep', getServerEnv().APP_URL ?? 'http://localhost:3000').toString();
  if (action === 'status') return answer({ status: 'ok', enabled: await readUpkeepAlerts(userId), url });
  if (action === 'on') {
    let linked;
    try {
      linked = await getLinkedPlayer(
        {
          guildId,
          channelId: 'discord',
          userId,
          username,
          roleIds,
          interactionId: `bot-upkeep-alerts-${Date.now()}`,
          commandName: 'base',
        },
        { timeout: 6000 },
      );
    } catch {
      return answer({ status: 'unavailable' });
    }
    if (!linked.linked || (linked.pawnId ?? linked.controllerId) == null || linked.controllerId == null)
      return answer({ status: 'unlinked' });
  }
  const enabled = action === 'on';
  if (!(await setDiscordUpkeepAlerts({ userId, guildId, username, roleIds }, enabled)))
    return answer({ status: 'unavailable' });
  void recordAudit({
    event: 'upkeep.alerts_changed',
    outcome: 'success',
    actor: userId,
    data: { enabled, source: 'discord' },
  });
  return answer({ status: 'ok', enabled, url });
}
