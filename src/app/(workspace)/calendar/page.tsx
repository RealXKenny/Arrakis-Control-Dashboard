import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { loadCalendar } from '../../../features/calendar/server/load';
import { CommunityCalendar } from '../../../features/calendar/components/calendar';
import { PersonalFeedCard } from '../../../features/calendar/components/personal-feed-card';
import { EventsCalendarSubscribe } from '../../../features/events/components/calendar-links';
import { publicOrigin } from '../../../features/events/server/public-origin';
import { LiveRefresh } from '../../../components/layout/live-refresh';

export const metadata: Metadata = { title: 'Community calendar' };

export default async function CalendarPage() {
  const session = await requireSession();
  const data = await loadCalendar(session);
  return (
    <>
      <LiveRefresh intervalMs={120_000} />
      <PageHeader eyebrow="Shared plans" title="Community calendar">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>{'Events, your guild commitments, and confirmed queued restarts.'}</Phrase>
        </p>
      </PageHeader>
      <PersonalFeedCard />
      <EventsCalendarSubscribe appUrl={await publicOrigin()} />
      <CommunityCalendar data={data} />
    </>
  );
}
