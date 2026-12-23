import { exportMoneyRecords } from '../../../../../features/personal-data/server/money-export';
import { json, requireApiSession, route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';

/** The signed-in member's bank and casino records as a JSON download (#341). Read-only. */
export const GET = route(async () => {
  const session = await requireApiSession();
  return json(await exportMoneyRecords(session), 200, {
    'Content-Disposition': 'attachment; filename="arrakis-money-records.json"',
    'Referrer-Policy': 'no-referrer',
  });
});
