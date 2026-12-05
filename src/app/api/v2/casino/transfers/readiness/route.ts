import { transferReadiness } from '../../../../../../features/casino/server/service';
import { json, requireApiSession, route } from '../../../../../../server/http';

export const dynamic = 'force-dynamic';

/** Read-only checklist for the transfer form: linked character, logged out, Solaris on the character. */
export const GET = route(async () => {
  const session = await requireApiSession();
  return json({ ok: true, readiness: await transferReadiness(session) });
});
