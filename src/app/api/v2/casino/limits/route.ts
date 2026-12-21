import { z } from 'zod';
import { mutation } from '../../../../../features/casino/server/request';
import { PAUSE_HOURS, changeDailyLimit, ownPlayLimits, pausePlay } from '../../../../../features/casino/server/service';
import { json, requireApiSession, route } from '../../../../../server/http';

/** The member's break and daily stake limit (#125). */
export const GET = route(async () => {
  const session = await requireApiSession();
  return json({ ok: true, ...(await ownPlayLimits(session)), options: PAUSE_HOURS });
});

/**
 * Either a voluntary break (`pauseHours`, can be extended but never shortened) or a daily stake limit
 * (`dailyLimit`: whole Solaris as a decimal string, or null to remove it; raising or removing waits 24 hours).
 */
const input = z.union([
  z.object({ pauseHours: z.number().int() }).strict(),
  z.object({ dailyLimit: z.string().max(16).nullable() }).strict(),
]);

export const POST = route(async (request: Request) => {
  const { session, input: body } = await mutation(request, input, 512);
  if ('pauseHours' in body) return json({ ok: true, ...(await pausePlay(session, body.pauseHours)) });
  const { applied, limits } = await changeDailyLimit(session, body.dailyLimit);
  return json({ ok: true, applied, ...limits });
});
