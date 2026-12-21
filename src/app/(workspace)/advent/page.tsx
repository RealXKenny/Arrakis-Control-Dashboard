import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { AdventCalendar } from '../../../features/advent/components/advent-calendar';
import { memberClaims } from '../../../features/advent/server/claims';
import { adventView } from '../../../features/advent/server/http';

export const metadata: Metadata = { title: 'Advent calendar' };

export default async function AdventPage() {
  const session = await requireSession();
  // The member's own claims only; a storage hiccup shows the doors without them rather than failing the page.
  const claims = await memberClaims(session.user.id).catch(() => ({}));
  return (
    <>
      <PageHeader
        eyebrow="Christmas on Arrakis"
        title="Advent calendar"
        description="A free in-game gift behind every door from December 1 to Christmas Day."
      />
      <AdventCalendar initial={adventView(claims)} />
    </>
  );
}
