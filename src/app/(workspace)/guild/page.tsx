import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Skeleton, SkeletonCard } from '../../../components/ui/skeleton';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { factionEmblem } from '../../../features/guilds/details';
import { groupMembersByRank } from '../../../features/guilds/members';
import { guildRoleLabel } from '../../../features/portal/guild';
import { loadMyGuild } from '../../../features/guilds/server/load';
import { loadPortalProfile } from '../../../features/portal/server/load';
import { requireSession } from '../../../features/auth/server/session';
import { ProfileFailure, ProfileStale } from '../../../features/portal/components/profile-failure';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { RetryNotice } from '../../../components/ui/retry-notice';
import { SegmentedNav } from '../../../components/ui/segmented-nav';
import { ApplicationInbox } from '../../../features/guilds/components/application-inbox';
import { DisbandPanel } from '../../../features/guilds/components/management';
import { RankPermissionsEditor } from '../../../features/guilds/components/rank-permissions';
import { GuildEmblem } from '../../../features/guilds/components/logo-uploader';
import { Roster } from '../../../features/guilds/components/roster';
import { ExportGuild } from '../../../features/guilds/components/export-guild';
import { SettingsForm } from '../../../features/guilds/components/settings-form';
import { GuildUpkeep } from '../../../features/guilds/components/upkeep';
import { GuildActivity, GuildDues } from '../../../features/guilds/components/dues';
import { GuildChecklists } from '../../../features/guilds/components/checklists';
import { GuildNoticeboard } from '../../../features/guilds/components/noticeboard';
import { GuildOperationsPlanner } from '../../../features/guilds/components/operations-planner';
import { GuildResourceRequests } from '../../../features/guilds/components/resource-requests';
import { GuildBaseDirectory } from '../../../features/guilds/components/base-directory';
import { GuildOnboarding } from '../../../features/guilds/components/onboarding';
import { GuildPolls } from '../../../features/guilds/components/polls';
import { GuildBankPanel } from '../../../features/bank/components/guild-bank-panel';
import { GuildProjectsWorkspace } from '../../../features/guilds/components/projects-workspace';
import { GuildLogistics } from '../../../features/guilds/components/guild-logistics';
import { FormattedInteger } from '../../../components/ui/formatted-number';
import { FeatureOffNotice } from '../../../features/staff/components/feature-gate';
import { featureOn } from '../../../features/staff/server/feature-switches';

export const metadata: Metadata = { title: 'My guild' };

/*
 * The title and section outline show at once; the guild itself (profile, then membership) streams in behind them, so
 * a slow Console read shows a loading outline instead of a blank page. Same reads, caches and checks as before.
 */
export default async function MyGuildPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const { tab: requested } = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Your community" title="My guild" />
      <Suspense fallback={<GuildOutline />}>
        <MyGuild session={session} requested={requested} />
      </Suspense>
    </>
  );
}

function GuildOutline() {
  return (
    <div aria-hidden="true" className="grid gap-5">
      <Skeleton className="h-11 w-full max-w-3xl rounded-[var(--radius-control)]" />
      <SkeletonCard lines={2} />
      <div className="grid gap-5 lg:grid-cols-2">
        <SkeletonCard lines={5} />
        <SkeletonCard lines={5} />
      </div>
    </div>
  );
}

async function MyGuild({
  session,
  requested,
}: {
  session: Awaited<ReturnType<typeof requireSession>>;
  requested: string | string[] | undefined;
}) {
  const profile = await loadPortalProfile(session);

  if (profile.status !== 'ok') {
    return (
      <>
        <ProfileFailure result={profile} />
      </>
    );
  }

  const result = await loadMyGuild(session, profile.profile.legacyCharacter);

  if (result.status !== 'ok') {
    return (
      <>
        {result.status === 'none' && (
          <Notice title="No guild reported">
            <Phrase>
              {
                'The server returned no membership for your character. Refresh after joining a guild in game, or browse the recruiting guilds.'
              }
            </Phrase>
          </Notice>
        )}
        {result.status === 'limited' && (
          <Notice tone="warn" title="Slow down, traveller">
            <Phrase>{'Too many reads from your connection. Try again in'}</Phrase> {result.retryAfter} seconds.
          </Notice>
        )}
        {result.status === 'unavailable' && <RetryNotice title="Guild unavailable" message={result.message} />}
      </>
    );
  }

  const { guild, members, self, canEdit, permissions, leaderCheck, requirement } = result;
  const requestedTab = Array.isArray(requested) ? requested[0] : requested;
  const tab =
    requestedTab === 'polls'
      ? 'polls'
      : requestedTab === 'bank'
        ? 'bank'
        : requestedTab === 'onboarding'
          ? 'onboarding'
          : requestedTab === 'bases'
            ? 'bases'
            : requestedTab === 'resources'
              ? 'resources'
              : requestedTab === 'projects' || requestedTab === 'crafting'
                ? requestedTab
                : requestedTab === 'operations'
                  ? 'operations'
                  : requestedTab === 'logistics'
                    ? 'logistics'
                    : canEdit && requestedTab === 'settings'
                      ? 'settings'
                      : 'roster';
  // Feature switches (#211): the guild bank goes with the player bank.
  const bankOn = await featureOn('bank');
  const groups = groupMembersByRank(members);
  const leader = members.find((member) => member.roleId === 100);
  const emblem = factionEmblem(guild.faction);

  return (
    <>
      <ProfileStale result={profile} />
      {result.stale && profile.status === 'ok' && !profile.stale && (
        <RetryNotice savedAt={result.stale.savedAt} message={result.stale.message} />
      )}

      <SegmentedNav
        label="Guild sections"
        active={tab}
        items={[
          { id: 'roster', label: 'My Guild', href: '/guild' },
          { id: 'operations', label: 'Operations', href: '/guild?tab=operations' },
          { id: 'logistics', label: 'Logistics', href: '/guild?tab=logistics' },
          { id: 'resources', label: 'Resources', href: '/guild?tab=resources' },
          ...(bankOn ? [{ id: 'bank', label: 'Bank', href: '/guild?tab=bank' }] : []),
          { id: 'projects', label: 'Projects', href: '/guild?tab=projects' },
          { id: 'crafting', label: 'Crafting', href: '/guild?tab=crafting' },
          { id: 'bases', label: 'Bases', href: '/guild?tab=bases' },
          { id: 'onboarding', label: 'Onboarding', href: '/guild?tab=onboarding' },
          { id: 'polls', label: 'Polls', href: '/guild?tab=polls' },
          ...(canEdit ? [{ id: 'settings', label: 'Settings', href: '/guild?tab=settings' }] : []),
        ]}
      />
      {!leaderCheck && (
        <div className="mb-6">
          <Notice tone="warn" title="Leader controls hidden">
            <Phrase>
              {
                'Your linked character could not be verified right now, so guild management is unavailable. Refresh to try again.'
              }
            </Phrase>
          </Notice>
        </div>
      )}

      {tab === 'polls' ? (
        <GuildPolls key={guild.id} guildId={guild.id} />
      ) : tab === 'bank' ? (
        bankOn ? (
          <GuildBankPanel key={guild.id} guildId={guild.id} />
        ) : (
          <FeatureOffNotice feature="bank" />
        )
      ) : tab === 'onboarding' ? (
        // Applications moved here from Settings so the ranks a leader trusts with recruits can answer them (#116).
        // No extra tab: the section bar is already full at tablet widths. The API re-checks the permission anyway.
        <div className="flex flex-col gap-8">
          {permissions.recruits && <ApplicationInbox key={`applications-${guild.id}`} guildId={guild.id} />}
          <GuildOnboarding key={guild.id} guildId={guild.id} />
        </div>
      ) : tab === 'bases' ? (
        <>
          <GuildUpkeep key={`upkeep-${guild.id}`} guildId={guild.id} />
          <GuildBaseDirectory key={guild.id} guildId={guild.id} />
        </>
      ) : tab === 'projects' || tab === 'crafting' ? (
        <GuildProjectsWorkspace key={`${guild.id}-${tab}`} guildId={guild.id} section={tab} />
      ) : tab === 'resources' ? (
        <GuildResourceRequests key={guild.id} guildId={guild.id} />
      ) : tab === 'operations' ? (
        <GuildOperationsPlanner key={guild.id} guildId={guild.id} />
      ) : tab === 'logistics' ? (
        <GuildLogistics key={guild.id} guildId={guild.id} />
      ) : tab === 'roster' ? (
        <div className="flex flex-col gap-8">
          <Card
            as="section"
            aria-label="Guild membership"
            className="panel flex flex-col gap-6 p-6 sm:flex-row sm:items-start"
          >
            <GuildEmblem guildId={guild.id} guildName={guild.name} editable={canEdit} />
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl">{guild.name}</h2>
              <p className="mt-2 font-mono text-xs uppercase tracking-widest text-sand-400">
                {self ? `Your rank: ${guildRoleLabel(self.roleId)}` : <Phrase>{'Your rank: Not reported'}</Phrase>}
                {leader && (
                  <span className="ml-4">
                    <Phrase>{'Guild owner:'}</Phrase> {leader.name}
                  </span>
                )}
              </p>
              {guild.description && (
                <p className="mt-4 max-w-prose whitespace-pre-wrap text-sm text-sand-300">{guild.description}</p>
              )}
              <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-3">
                <div>
                  <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
                    <Phrase>{'Faction'}</Phrase>
                  </dt>
                  <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-sand-100">
                    {emblem && <Image src={emblem} alt="" aria-hidden="true" width={24} height={24} />}
                    {guild.faction}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
                    <Phrase>{'Members'}</Phrase>
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-spice-300">
                    <FormattedInteger value={guild.memberCount ?? members.length} />
                  </dd>
                </div>
              </dl>
            </div>
          </Card>
          <GuildNoticeboard key={guild.id} guildId={guild.id} />
          <GuildChecklists key={`checklists-${guild.id}`} guildId={guild.id} />
          <GuildDues key={`dues-${guild.id}`} guildId={guild.id} />
          <GuildActivity key={`activity-${guild.id}`} guildId={guild.id} />
          <Roster guildId={guild.id} guildName={guild.name} groups={groups} canEdit={canEdit} />
          <ExportGuild guildId={guild.id} guildName={guild.name} groups={groups} />
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          <SettingsForm
            key={guild.id}
            guildId={guild.id}
            initial={requirement ?? { guildName: guild.name, requirements: '', contact: '', published: false }}
          />
          <RankPermissionsEditor key={`ranks-${guild.id}`} guildId={guild.id} />
          <DisbandPanel guildId={guild.id} guildName={guild.name} />
        </div>
      )}
    </>
  );
}
