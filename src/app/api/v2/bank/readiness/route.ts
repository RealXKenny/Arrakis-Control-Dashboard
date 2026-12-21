import { bankReadiness } from '../../../../../features/bank/server/service';
import { json, requireApiSession, route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';

/** Read-only checklist for the bank forms: linked character, logged out, Solaris and backpack items it carries. */
export const GET = route(async () => {
  const session = await requireApiSession();
  return json({ ok: true, readiness: await bankReadiness(session) });
});
