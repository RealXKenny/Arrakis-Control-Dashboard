import { Phrase } from '../../../lib/i18n/context';
import '../../../lib/assert-server';
import { Notice } from '../../../components/ui/page-header';
import { requireSession } from '../../auth/server/session';
import type { DashboardSession } from '../../auth/server/session-store';
import { isAdministrator } from './authorization';

/** Every admin page re-checks the role itself; layouts are skipped on client navigation. */
export async function adminPageGate(): Promise<{ session: DashboardSession } | { denied: React.ReactElement }> {
  const session = await requireSession();
  if (await isAdministrator(session)) return { session };
  return {
    denied: (
      <Notice title="Administrator access could not be verified" tone="warn">
        <Phrase>{'A current administrator Discord role is required. Nothing was loaded.'}</Phrase>
      </Notice>
    ),
  };
}
