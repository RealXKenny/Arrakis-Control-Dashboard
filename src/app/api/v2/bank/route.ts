import { loadBank } from '../../../../features/bank/server/service';
import { json, requireApiSession, route } from '../../../../server/http';

export const dynamic = 'force-dynamic';

/** The signed-in member's bank: Solaris, stored items and recent transfers. Read-only. */
export const GET = route(async () => {
  const session = await requireApiSession();
  return json({ ok: true, bank: await loadBank(session) });
});
