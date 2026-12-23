import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { id } from '../../player/server/item-finder';
import { personalRecap } from '../../unwrapped/server/recap';
import { refuseBotRequest } from './auth';

const requestSchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    guildId: z.string().regex(/^\d{15,25}$/),
    username: z.string().max(100),
    roles: z.array(z.string().regex(/^\d{15,25}$/)).max(250),
  })
  .strict();

/** The member's own year for `/unwrapped` (`POST /api/v1/bot/unwrapped`), from the same readings as the page. */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:unwrapped', limit: 30 });
  if (refused) return refused;
  const body = requestSchema.safeParse(req.body);
  if (!body.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const { userId, guildId, username, roles } = body.data;
  const answer = (value: Record<string, unknown>, status = 200) =>
    NextResponse.json({ ok: status === 200, apiVersion: '1', ...value }, { status });
  const env = getServerEnv();
  if (guildId !== env.DISCORD_GUILD_ID) return answer({ status: 'disabled' });
  const limit = await checkRateLimit(`bot:v1:unwrapped:${userId}`, { limit: 3, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited' }, 429);
  const linked = await getLinkedPlayer(
    {
      guildId,
      channelId: 'discord',
      userId,
      username,
      roleIds: roles,
      interactionId: `bot-unwrapped-${Date.now()}`,
      commandName: 'unwrapped',
    },
    { timeout: 6000 },
  ).catch(() => null);
  if (!linked) return answer({ status: 'unavailable' });
  const pawn = String(linked.pawnId ?? '');
  if (!linked.linked || !/^\d{1,20}$/.test(pawn)) return answer({ status: 'unlinked' });
  const character = id(linked.controllerId) ? id(linked.pawnId ?? linked.controllerId) : null;
  const name = linked.characterName?.trim().slice(0, 64) || null;
  const recap = await personalRecap(userId, { playerId: pawn, character, name });
  return answer({
    status: 'ok',
    year: recap.year,
    character: recap.character,
    dungeons: recap.dungeons && {
      records: recap.dungeons.records,
      dungeons: recap.dungeons.dungeons,
      serverRecords: recap.dungeons.serverRecords,
    },
    solaris: recap.solaris,
    levelFrom: recap.journey?.levelFrom ?? null,
    levelTo: recap.journey?.levelTo ?? null,
    url: new URL('/unwrapped', env.APP_URL ?? 'http://localhost:3000').toString(),
  });
}
