import { AppError } from '../../../../../../../lib/errors';
import { parseHistoryRange } from '../../../../../../../features/bank/history-csv';
import { exportGuildBankHistory } from '../../../../../../../features/bank/server/guild-service';
import { requireApiSession, route } from '../../../../../../../server/http';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ guildId: string }> };

/**
 * A guild bank's deposit and withdrawal log between `from` and `to` (epoch milliseconds, at most 366 days) as a CSV
 * download (#103). Members only, checked against the fresh roster like the guild bank itself. Read-only.
 */
export const GET = route(async (request: Request, ctx: Context) => {
  const session = await requireApiSession();
  const { guildId } = await ctx.params;
  const range = parseHistoryRange(new URL(request.url).searchParams);
  if (!range) throw new AppError('Choose a date range of at most a year.', 400, 'INVALID_RANGE', true);
  return new Response(await exportGuildBankHistory(session, guildId, range), {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="arrakis-guild-bank-history.csv"',
      'X-Content-Type-Options': 'nosniff',
    },
  });
});
