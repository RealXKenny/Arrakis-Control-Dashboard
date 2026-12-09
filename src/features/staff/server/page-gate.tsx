import { Phrase } from '../../../lib/i18n/context';
import '../../../lib/assert-server';
import { Notice } from '../../../components/ui/page-header';
import { requireSession } from '../../auth/server/session';
import type { DashboardSession } from '../../auth/server/session-store';
import { atLeast, type StaffLevel, type StaffTier } from '../model';
import { readSiteSettings } from './store';
import { staffLevel } from './levels';

export type StaffPage = { session: DashboardSession; level: StaffLevel };

function denied(tier: StaffTier, lockdown: boolean): React.ReactElement {
  if (lockdown)
    return (
      <Notice title="Staff tools are locked" tone="warn">
        An owner has locked the staff tools for now. Nothing was loaded.
      </Notice>
    );
  if (tier === 'admin')
    return (
      <Notice title="Administrator access could not be verified" tone="warn">
        <Phrase>{'A current administrator Discord role is required. Nothing was loaded.'}</Phrase>
      </Notice>
    );
  if (tier === 'owner')
    return (
      <Notice title="Owner access could not be verified" tone="warn">
        Only dashboard owners can open this page. Nothing was loaded.
      </Notice>
    );
  return (
    <Notice title="Moderator access could not be verified" tone="warn">
      A current moderator, administrator or owner role is required. Nothing was loaded.
    </Notice>
  );
}

/** Every staff page re-checks the tier itself with Discord; layouts are skipped on client navigation. */
export async function staffPageGate(tier: StaffTier): Promise<StaffPage | { denied: React.ReactElement }> {
  const session = await requireSession();
  const level = await staffLevel(session);
  const locked = level !== 'owner' && level !== 'member' && Boolean((await readSiteSettings()).lockdown);
  if (!locked && atLeast(level, tier)) return { session, level };
  return { denied: denied(tier, locked && atLeast(level, tier)) };
}
