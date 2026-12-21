import { Phrase } from '../../../lib/i18n/context';
import '../../../lib/assert-server';
import { Notice } from '../../../components/ui/page-header';
import { requireSession } from '../../auth/server/session';
import type { DashboardSession } from '../../auth/server/session-store';
import { atLeast, type SiteSettings, type StaffLevel, type StaffTier } from '../model';
import { pageTier, type StaffPageId } from '../pages';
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

type Gate = Promise<StaffPage | { denied: React.ReactElement }>;

async function gate(tier: (settings: SiteSettings) => StaffTier): Gate {
  const session = await requireSession();
  const level = await staffLevel(session);
  const settings = await readSiteSettings();
  const needed = tier(settings);
  const locked = level !== 'owner' && level !== 'member' && Boolean(settings.lockdown);
  if (!locked && atLeast(level, needed)) return { session, level };
  return { denied: denied(needed, locked && atLeast(level, needed)) };
}

/**
 * Every staff page re-checks the tier itself with Discord; layouts are skipped on client navigation. Use this for the
 * pages with a fixed tier (the owner pages); pages an owner can re-tier use {@link staffPageGateFor}.
 */
export async function staffPageGate(tier: StaffTier): Gate {
  return gate(() => tier);
}

/**
 * Gate for a page in the owner-editable catalog (#173): the tier comes from the owner's choice in site settings, or
 * the page's default. Settings are read on every request (10-second in-process cache), so a change applies without a
 * restart, and the page's API routes resolve the same tier through `requireStaffPageApi`.
 */
export async function staffPageGateFor(page: StaffPageId): Gate {
  return gate((settings) => pageTier(page, settings.pageTiers));
}
