import { AppError } from '../../../../../lib/errors';
import { parseHistoryRange } from '../../../../../features/bank/history-csv';
import { exportBankHistory } from '../../../../../features/bank/server/history-export';
import { requireApiSession, route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';

/**
 * The signed-in member's bank transfers and trades between `from` and `to` (epoch milliseconds, at most 366 days)
 * as a CSV download (#103). Read-only; the owner comes from the session.
 */
export const GET = route(async (request: Request) => {
  const session = await requireApiSession();
  const range = parseHistoryRange(new URL(request.url).searchParams);
  if (!range) throw new AppError('Choose a date range of at most a year.', 400, 'INVALID_RANGE', true);
  return new Response(await exportBankHistory(session, range), {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="arrakis-bank-history.csv"',
      'X-Content-Type-Options': 'nosniff',
    },
  });
});
