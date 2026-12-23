import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { leaderboardQuery } from '../../../components/ui/leaderboard-query';
import { PageHeader } from '../../../components/ui/page-header';
import { SegmentedNav } from '../../../components/ui/segmented-nav';
import { requireSession } from '../../../features/auth/server/session';
import { requestLocale } from '../../../features/language/server/locale';
import { PvpLeaderboard } from '../../../features/pvp/components/pvp-leaderboard';
import { loadPvp } from '../../../features/pvp/server/initial';
import { LiveRefresh } from '../../../components/layout/live-refresh';
import { RaceWeekly } from '../../../features/weekly-races/components/race-weekly';
import { BountyBoard } from '../../../features/bounties/components/bounty-board';
import { GuildWarsBoard } from '../../../features/guild-wars/components/guild-wars-board';
import { loadGuildWarsTab } from '../../../features/guild-wars/server/war';
import { GuildWarSeasons } from '../../../features/guild-wars/components/guild-war-seasons';
import { loadGuildWarSeasonsTab } from '../../../features/guild-wars/server/seasons';
import { HotSpots } from '../../../features/game-records/components/hot-spots';
import { FeatureOffNotice } from '../../../features/staff/components/feature-gate';
import { featureOn } from '../../../features/staff/server/feature-switches';

const TABS = [
  { id: 'all', label: 'All time' },
  { id: 'weekly', label: 'This week' },
  { id: 'guilds', label: 'Guild wars' },
  { id: 'seasons', label: 'Guild war seasons' },
  { id: 'bounties', label: 'Bounties' },
  { id: 'hotspots', label: 'Hot spots' },
] as const;

export const metadata: Metadata = { title: 'PvP leaderboard' };

export default async function PvpPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const locale = await requestLocale(session.user.id);
  const params = await searchParams;
  const tab =
    params.tab === 'weekly' ||
    params.tab === 'guilds' ||
    params.tab === 'seasons' ||
    params.tab === 'bounties' ||
    params.tab === 'hotspots'
      ? params.tab
      : 'all';
  const requested = params.page;
  const query = leaderboardQuery(params.q);
  // Feature switches (#211): the Bounties tab leaves while an administrator has bounties switched off.
  const bountiesOn = await featureOn('bounties');
  const page = typeof requested === 'string' && /^\d{1,4}$/.test(requested) ? Math.max(0, Number(requested) - 1) : 0;
  // Served from the shared cache: opening the page never reaches the Console while a reading is fresh.
  const reading = tab === 'all' ? await loadPvp() : null;
  // The guild wars worker keeps its own record; reading it never reaches the Console.
  const guildWars = tab === 'guilds' ? await loadGuildWarsTab() : null;
  // Season summaries (#130) are stored records too; `?season=YYYY-MM` picks one, anything else shows the newest.
  const seasons = tab === 'seasons' ? await loadGuildWarSeasonsTab(params.season) : null;
  return (
    <>
      {(tab === 'all' || tab === 'guilds') && <LiveRefresh />}
      <PageHeader eyebrow="Community records" title="PvP leaderboard">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>
            {
              'Players ranked by PvP kills in the Deep Desert and beyond. Only fights between players count, never storms, sandworms or falls.'
            }
          </Phrase>
        </p>
      </PageHeader>
      <SegmentedNav
        label="PvP leaderboard views"
        active={tab}
        items={TABS.filter((entry) => bountiesOn || entry.id !== 'bounties').map((entry) => ({
          id: entry.id,
          label: entry.label,
          href: `/pvp?tab=${entry.id}`,
        }))}
      />
      {tab === 'hotspots' ? (
        <HotSpots />
      ) : tab === 'weekly' ? (
        <RaceWeekly board="pvp" />
      ) : tab === 'guilds' ? (
        <GuildWarsBoard view={guildWars?.view ?? null} now={guildWars?.now ?? 0} locale={locale} />
      ) : tab === 'seasons' ? (
        <GuildWarSeasons view={seasons?.view ?? null} locale={locale} />
      ) : tab === 'bounties' ? (
        bountiesOn ? (
          <BountyBoard />
        ) : (
          <FeatureOffNotice feature="bounties" />
        )
      ) : (
        <PvpLeaderboard reading={reading} page={page} query={query} />
      )}
    </>
  );
}
