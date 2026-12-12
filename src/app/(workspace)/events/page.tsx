import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton, SkeletonCard } from '../../../components/ui/skeleton';
import { publicOrigin } from '../../../features/events/server/public-origin';
import { requireSession } from '../../../features/auth/server/session';
import { PageHeader, Notice } from '../../../components/ui/page-header';
import { listCommunityEvents } from '../../../features/events/server/store';
import { getEventRegistration } from '../../../features/events/server/registrations-store';
import { CommunityEvents } from '../../../features/events/components/community-events';
import { LiveRefresh } from '../../../components/layout/live-refresh';

export const metadata: Metadata = { title: 'Community events' };

/* The title shows at once; the events and your registrations stream in behind it. Same reads as before. */
export default async function EventsPage() {
  const session = await requireSession();
  return (
    <>
      <LiveRefresh intervalMs={120_000} />
      <PageHeader eyebrow="Built by the community" title="Community events">
        <p className="max-w-md text-sm leading-relaxed text-sand-400">
          <Phrase>{'Competitions, shared adventures, and a reason to bring your best to Arrakis.'}</Phrase>
        </p>
      </PageHeader>
      <Suspense fallback={<EventsOutline />}>
        <Events userId={session.user.id} />
      </Suspense>
    </>
  );
}

function EventsOutline() {
  return (
    <div aria-hidden="true" className="grid gap-5">
      <Skeleton className="h-11 w-full max-w-2xl rounded-[var(--radius-control)]" />
      <SkeletonCard lines={6} />
    </div>
  );
}

async function Events({ userId }: { userId: string }) {
  let events;
  try {
    events = await listCommunityEvents();
  } catch {
    events = null;
  }
  const registrations = events
    ? Object.fromEntries(
        await Promise.all(
          events.map(async (event) => [event.id, await getEventRegistration(event, userId).catch(() => null)]),
        ),
      )
    : {};
  const appUrl = await publicOrigin();
  return events ? (
    <CommunityEvents events={events} registrations={registrations} appUrl={appUrl} />
  ) : (
    <Notice title="Events are temporarily unavailable" tone="warn">
      <Phrase>{'We couldn’t load community events. Refresh the page to try again.'}</Phrase>
    </Notice>
  );
}
