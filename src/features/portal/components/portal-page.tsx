import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../auth/server/session';
import { Suspense } from 'react';
import { startPortalReads, type PortalReads } from '../server/portal-reads';
import type { DashboardSession } from '../../auth/server/session-store';
import { Skeleton, SkeletonCard } from '../../../components/ui/skeleton';
import { recommendedPortalLayout } from '../layout';
import { ProfileFailure, ProfileStale } from './profile-failure';
import { PortalGlance } from './portal-glance';
import { PortalWidgets } from './portal-widgets';
import { portalPanels } from './portal-panels';
import { requestLocale } from '../../language/server/locale';
import { PortalQuickActions } from './quick-actions';
import { PortalLiveRefresh } from './portal-live-refresh';
import { NewYearFireworks } from './new-year-fireworks';
import { anniversaryYears } from '../../holiday/anniversary';
import { Notice } from '../../../components/ui/page-header';
import { Phrase } from '../../../lib/i18n/context';
import { resolveActivity, type ResolvedActivity } from '../../activity-views/server/resolve';
import { ActivityBar } from '../../activity-views/components/activity-bar';
import { PinnedGoals } from '../../progression/components/pinned-goals';
import { SeasonProgressCard } from '../../seasons/components/season-progress-card';

export const metadata: Metadata = { title: 'Overview' };

type PortalMap = 'HaggaBasin' | 'DeepDesert';

/*
 * The Portal streams: the page starts its three reads at once (profile, world, layout), sends the frame straight
 * away, and each card appears as soon as the data it shows arrives, behind an outline shaped like it. Same reads,
 * caches and budget as before; only where each card waits has moved.
 */
export default async function PortalPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const query = await searchParams;
  const activity = await resolveActivity(session.user.id, query.activity);
  const requested = query.map ?? (activity.status === 'ok' ? activity.view.map : undefined);
  const map: PortalMap = requested === 'DeepDesert' ? 'DeepDesert' : 'HaggaBasin';
  const mapName = map === 'DeepDesert' ? 'Deep Desert' : 'Hagga Basin';
  const reads = startPortalReads(session, map);
  return (
    <>
      {anniversaryYears(process.env.ANNIVERSARY_DATE) > 0 && (
        <Notice title="Arrakis Control anniversary" tone="info">
          <Phrase>{'Thank you for another year on Arrakis. See your year in Unwrapped.'}</Phrase>{' '}
          <Link href="/unwrapped" className="underline">
            <Phrase>{'Unwrapped'}</Phrase>
          </Link>
        </Notice>
      )}
      <Suspense fallback={<HeroOutline />}>
        <PortalHeader reads={reads} session={session} activity={activity} map={map} />
      </Suspense>
      <Suspense fallback={null}>
        <PortalProfileNotices reads={reads} />
      </Suspense>
      <Suspense fallback={<GlanceOutline />}>
        <PortalGlanceCard reads={reads} />
      </Suspense>
      <Suspense fallback={null}>
        <PortalPinnedGoals reads={reads} owner={session.user.id} />
      </Suspense>
      {/* Season pass progress (#207): its own Redis reads, so it never waits for the Console profile. */}
      <Suspense fallback={null}>
        <SeasonProgressCard owner={session.user.id} />
      </Suspense>
      {(activity.status === 'none' || activity.status === 'ok') && (
        <Suspense fallback={<WidgetsOutline />}>
          <PortalWidgetsCard reads={reads} session={session} activity={activity} map={map} mapName={mapName} />
        </Suspense>
      )}
      {/* Tools and settings come after the readings, so the Portal opens on what is happening now. */}
      <Suspense fallback={<SkeletonCard lines={2} className="mt-6" />}>
        <PortalQuickActionsCard reads={reads} />
      </Suspense>
      <ActivityBar state={activity} area="portal" />
      <PortalLiveRefresh />
    </>
  );
}

async function PortalHeader({
  reads,
  session,
  activity,
  map,
}: {
  reads: PortalReads;
  session: DashboardSession;
  activity: ResolvedActivity;
  map: PortalMap;
}) {
  const result = await reads.profile;
  return (
    <PageHeader
      eyebrow={`Welcome back, ${result.status === 'ok' ? result.profile.character.name : session.user.username}`}
      title="Your world at a glance"
    >
      <div role="group" aria-label="Briefing map" className="portal-map-switch">
        {(
          [
            ['HaggaBasin', 'Hagga Basin'],
            ['DeepDesert', 'Deep Desert'],
          ] as const
        ).map(([id, name]) => (
          <Link
            key={id}
            href={`/?${new URLSearchParams({ map: id, ...(activity.status === 'ok' ? { activity: activity.view.id } : {}) })}`}
            replace
            aria-current={map === id ? 'page' : undefined}
            className="portal-map-switch-option"
          >
            {name}
          </Link>
        ))}
      </div>
      <NewYearFireworks />
    </PageHeader>
  );
}

async function PortalProfileNotices({ reads }: { reads: PortalReads }) {
  const result = await reads.profile;
  return (
    <>
      {result.status !== 'ok' && <ProfileFailure result={result} />}
      <ProfileStale result={result} />
    </>
  );
}

async function PortalGlanceCard({ reads }: { reads: PortalReads }) {
  const [result, world] = await Promise.all([reads.profile, reads.world]);
  return <PortalGlance profile={result.status === 'ok' ? result.profile : null} world={world} />;
}

async function PortalPinnedGoals({ reads, owner }: { reads: PortalReads; owner: string }) {
  const result = await reads.profile;
  if (result.status !== 'ok') return null;
  return (
    <PinnedGoals owner={owner} profile={result.profile} capturedAt={result.capturedAt ?? new Date().toISOString()} />
  );
}

async function PortalWidgetsCard({
  reads,
  session,
  activity,
  map,
  mapName,
}: {
  reads: PortalReads;
  session: DashboardSession;
  activity: ResolvedActivity;
  map: PortalMap;
  mapName: string;
}) {
  const [result, world, preferences] = await Promise.all([reads.profile, reads.world, reads.preferences]);
  const profile = result.status === 'ok' ? result.profile : null;
  return (
    <PortalWidgets
      key={`${session.user.id}:${activity.status === 'ok' ? JSON.stringify(activity.view) : 'normal'}:${map}`}
      panels={portalPanels(await requestLocale(session.user.id), profile, world, mapName)}
      initialRecord={preferences.record}
      settingsAvailable={preferences.available}
      recommended={recommendedPortalLayout(Boolean(profile?.character.guild))}
      activity={activity.status === 'ok' ? activity.view : null}
      map={map}
    />
  );
}

async function PortalQuickActionsCard({ reads }: { reads: PortalReads }) {
  const result = await reads.profile;
  const profile = result.status === 'ok' ? result.profile : null;
  return <PortalQuickActions guildState={profile ? (profile.character.guild ? 'member' : 'solo') : 'unknown'} />;
}

/* Outlines shown while a card waits; the same shapes as app/(workspace)/portal/loading.tsx. */
function HeroOutline() {
  return (
    <div className="portal-hero-skeleton" role="status" aria-label="Loading your briefing">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="mt-3 h-10 w-80 max-w-full" />
    </div>
  );
}

function GlanceOutline() {
  return (
    <div className="portal-glance portal-glance-overlap" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className={`portal-glance-tile ${index === 0 ? 'portal-glance-character' : ''}`}>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-3 w-24" />
        </div>
      ))}
    </div>
  );
}

function WidgetsOutline() {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-12" aria-hidden="true">
      <SkeletonCard lines={6} className="min-h-[22rem] md:col-span-2 xl:col-span-8" />
      <SkeletonCard lines={5} className="min-h-[22rem] xl:col-span-4" />
      {Array.from({ length: 4 }, (_, index) => (
        <SkeletonCard key={index} lines={2} className="xl:col-span-3" />
      ))}
    </div>
  );
}
