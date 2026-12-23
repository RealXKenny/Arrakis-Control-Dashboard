import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { gameAchievements } from '../../game-records/achievements';
import { readGameStats } from '../../game-records/server/load';
import { refuseBotRequest } from './auth';

const requestSchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    guildId: z.string().regex(/^\d{15,25}$/),
    username: z.string().max(100),
    roles: z.array(z.string().regex(/^\d{15,25}$/)).max(250),
  })
  .strict();

/** The member's own in-game achievements for `/achievements` (`POST /api/v1/bot/game-achievements`). */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:game-achievements', limit: 60 });
  if (refused) return refused;
  const body = requestSchema.safeParse(req.body);
  if (!body.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const { userId, guildId, username, roles } = body.data;
  const answer = (value: Record<string, unknown>, status = 200) =>
    NextResponse.json({ ok: status === 200, apiVersion: '1', ...value }, { status });
  if (guildId !== getServerEnv().DISCORD_GUILD_ID) return answer({ status: 'disabled' });
  const limit = await checkRateLimit(`bot:v1:game-achievements:${userId}`, { limit: 4, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited' }, 429);
  let controllerId = '';
  try {
    // The character comes from a fresh link check for this Discord user, never from the bot.
    const linked = await getLinkedPlayer(
      {
        guildId,
        channelId: 'discord',
        userId,
        username,
        roleIds: roles,
        interactionId: `bot-game-achievements-${Date.now()}`,
        commandName: 'achievements',
      },
      { timeout: 6000 },
    );
    if (!linked?.linked) return answer({ status: 'unlinked' });
    controllerId = String(linked.controllerId ?? '');
  } catch {
    return answer({ status: 'unavailable' });
  }
  const stats = await readGameStats(controllerId);
  if (!stats) return answer({ status: 'unavailable' });
  return answer({ status: 'ok', achievements: gameAchievements(stats) });
}
