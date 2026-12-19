import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import Link from 'next/link';
import { loadGuildDirectory, loadGuildPage } from '../../../features/guilds/server/load';
import { requireSession } from '../../../features/auth/server/session';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { RetryNotice } from '../../../components/ui/retry-notice';
import { GuildDirectory } from '../../../features/guilds/components/guild-directory';
import { SegmentedNav } from '../../../components/ui/segmented-nav';
import { LiveRefresh } from '../../../components/layout/live-refresh';
import { GuildLeaderboard, GuildStandingCard } from '../../../features/guild-leaderboards/components/guild-leaderboard';
import { guildBoardsView } from '../../../features/guild-leaderboards/server/board';
import { GUILD_ID_PATTERN } from '../../../features/guild-leaderboards/model';
import { requestLocale } from '../../../features/language/server/locale';
import type { DashboardSession } from '../../../features/auth/server/session-store';

export const metadata: Metadata = { title: 'Guilds' };

function pageNumber(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && /^\d{1,4}$/.test(raw) ? Number(raw) : 0;
}

export default async function GuildsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const params = await searchParams;
  const guild = typeof params.guild === 'string' && GUILD_ID_PATTERN.test(params.guild) ? params.guild : null;
  if (guild) return <GuildPage session={session} guildId={guild} />;
  if (params.tab === 'leaderboard') {
    const board = params.view === 'all' ? 'all' : 'weekly';
    // The worker keeps its own record; reading it never reaches the Console.
    const view = await guildBoardsView().catch(() => null);
    return (
      <>
        <LiveRefresh />
        <PageHeader eyebrow="Community records" title="Guilds" />
        <GuildTabs active="leaderboard" />
        <GuildLeaderboard view={view} board={board} locale={await requestLocale(session.user.id)} />
      </>
    );
  }
  const page = pageNumber(params.page);
  const result = await loadGuildDirectory(session, page);

  return (
    <>
      <PageHeader eyebrow="Community recruitment" title="Guilds">
        {result.status === 'ok' && (
          <p className="font-mono text-xs uppercase tracking-widest text-sand-400">
            {result.rows.length} {result.rows.length === 1 ? <Phrase>{'guild'}</Phrase> : <Phrase>{'guilds'}</Phrase>}{' '}
            <Phrase>{'on this page'}</Phrase>
          </p>
        )}
      </PageHeader>
      <GuildTabs active="recruiting" />

      {result.status === 'limited' && (
        <Notice tone="warn" title="Slow down, traveller">
          <Phrase>{'Too many reads from your connection. Try again in'}</Phrase> {result.retryAfter} seconds.
        </Notice>
      )}
      {result.status === 'unavailable' && <RetryNotice title="Guilds unavailable" message={result.message} />}
      {result.status === 'ok' && (
        <>
          {result.rows.length === 0 ? (
            <Notice title="No guilds are recruiting here yet">
              <Phrase>{'Guild leaders can create a listing under My Guild → Settings.'}</Phrase>
            </Notice>
          ) : (
            <GuildDirectory
              key={`${result.page}:${result.rows.map((row) => row.guildId).join(',')}`}
              entries={result.rows}
              initialStatuses={result.applications}
            />
          )}
          {(result.page > 0 || result.hasMore) && (
            <nav aria-label="Guild listing pages" className="mt-8 flex items-center justify-center gap-4">
              {result.page > 0 ? (
                <Link
                  href={result.page === 1 ? '/guilds' : `/guilds?page=${result.page - 1}`}
                  className="btn btn-ghost"
                >
                  <Phrase>{'Previous'}</Phrase>
                </Link>
              ) : (
                <span aria-disabled="true" className="btn btn-ghost opacity-40">
                  <Phrase>{'Previous'}</Phrase>
                </span>
              )}
              <span className="font-mono text-xs uppercase tracking-widest text-sand-400">
                <Phrase>{'Page'}</Phrase> {result.page + 1}
              </span>
              {result.hasMore ? (
                <Link href={`/guilds?page=${result.page + 1}`} className="btn btn-ghost">
                  <Phrase>{'Next'}</Phrase>
                </Link>
              ) : (
                <span aria-disabled="true" className="btn btn-ghost opacity-40">
                  <Phrase>{'Next'}</Phrase>
                </span>
              )}
            </nav>
          )}
        </>
      )}
    </>
  );
}

/** Recruiting (the directory) and Leaderboard (#149) tabs of `/guilds`. */
function GuildTabs({ active }: { active: 'recruiting' | 'leaderboard' }) {
  return (
    <SegmentedNav
      label="Guild views"
      active={active}
      items={[
        { id: 'recruiting', label: 'Recruiting', href: '/guilds' },
        { id: 'leaderboard', label: 'Leaderboard', href: '/guilds?tab=leaderboard' },
      ]}
    />
  );
}

/** One guild's page (`/guilds?guild=<id>`): its leaderboard standing and, when recruiting, its listing. */
async function GuildPage({ session, guildId }: { session: DashboardSession; guildId: string }) {
  const result = await loadGuildPage(session, guildId);
  if (result.status === 'limited') {
    return (
      <>
        <PageHeader eyebrow="Guild" title="Guilds" />
        <Notice tone="warn" title="Slow down, traveller">
          <Phrase>{'Too many reads from your connection. Try again in'}</Phrase> {result.retryAfter} seconds.
        </Notice>
      </>
    );
  }
  if (result.status === 'unavailable') {
    return (
      <>
        <PageHeader eyebrow="Guild" title="Guilds" />
        <RetryNotice title="Guild unavailable" message={result.message} />
      </>
    );
  }
  return (
    <>
      <PageHeader eyebrow="Guild" title={result.name ?? 'Unknown guild'}>
        <Link href="/guilds?tab=leaderboard" className="btn btn-ghost">
          <Phrase>{'Back to the leaderboard'}</Phrase>
        </Link>
      </PageHeader>
      <GuildStandingCard
        weekly={result.standing.weekly}
        all={result.standing.all}
        locale={await requestLocale(session.user.id)}
      />
      {result.listing ? (
        <GuildDirectory entries={[result.listing]} initialStatuses={result.applications} />
      ) : (
        <Notice title="Not recruiting">
          <Phrase>{'This guild has no recruitment listing right now.'}</Phrase>
        </Notice>
      )}
    </>
  );
}
