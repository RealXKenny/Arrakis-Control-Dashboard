import { RankBars } from '../../../components/ui/rank-bars';
import { LocalTime } from '../../../components/ui/local-time';
import { Phrase } from '../../../lib/i18n/context';
import { AppLink as Link } from '../../../components/ui/app-link';
import { Card } from '../../../components/ui/card';
import { SegmentedNav } from '../../../components/ui/segmented-nav';
import { StatePanel } from '../../../components/ui/state-panel';
import {
  formatPlaytime,
  formatScore,
  formatSolaris,
  guildPageHref,
  type GuildBoardRow,
  type GuildBoardView,
  type GuildBoardsResponse,
} from '../model';
import { formatIntegerIn } from '../../../lib/i18n/format';
import type { Locale } from '../../../lib/i18n/locales';
import { LeaderboardRank, RankedName } from '../../../components/ui/leaderboard-rank';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';

/**
 * The Leaderboard tab of `/guilds` (#149): guilds ranked by their members' Solaris, playtime, PvP kills and dungeon
 * runs, this week or all time. Server-rendered from the `guild-leaderboards` worker's record; each guild links to its
 * guild page.
 */
export function GuildLeaderboard({
  view,
  board,
  locale = 'en',
}: {
  view: GuildBoardsResponse | null;
  board: GuildBoardView;
  /** The reader's dashboard language, for number formats (#178). */
  locale?: Locale;
}) {
  if (!view) {
    return (
      <StatePanel kind="error" title="The guild leaderboard is unavailable">
        <Phrase>{'The page retries on its own.'}</Phrase>
      </StatePanel>
    );
  }
  const shown = board === 'weekly' ? view.weekly : view.all;
  return (
    <div>
      <SegmentedNav
        label="Guild leaderboard period"
        active={board}
        items={[
          { id: 'weekly', label: 'This week', href: '/guilds?tab=leaderboard&view=weekly' },
          { id: 'all', label: 'All time', href: '/guilds?tab=leaderboard&view=all' },
        ]}
      />
      <Card as="section" aria-labelledby="guild-board-how" className="ui-card mb-5 p-4 text-sm text-sand-300">
        <h2 id="guild-board-how" className={label}>
          <Phrase>{'How guilds are ranked'}</Phrase>
        </h2>
        <p className="mt-1">
          <Phrase>
            {
              "Each guild adds up what its members have on the Solaris, playtime, PvP and dungeon boards. Each of the four is worth up to 25 points: the guild with the most gets 25 and every other guild gets its share of the leader's amount, so the score runs from 0 to 100."
            }
          </Phrase>
        </p>
        <p className="mt-1">
          {board === 'weekly' ? (
            <Phrase>
              {'This week counts Solaris gained, time played, PvP kills and dungeon runs since Monday 12:00 AM ET.'}
            </Phrase>
          ) : (
            <Phrase>
              {
                'All time counts the Solaris members hold now, their total playtime and PvP kills, and every dungeon run recorded since this board started.'
              }
            </Phrase>
          )}{' '}
          <Phrase>{'Members count for the guild they are in now. The board updates every ten minutes.'}</Phrase>
        </p>
      </Card>
      {!view.rosterReady ? (
        <StatePanel title="Guild rosters have not been read yet">
          <Phrase>{'The leaderboard fills in once the guild rosters have been read, within 15 minutes.'}</Phrase>
        </StatePanel>
      ) : shown.rows.length === 0 ? (
        <StatePanel title="No guild has anything on this board yet">
          <Phrase>
            {'A guild shows up here once one of its members earns Solaris, plays, wins a fight or runs a dungeon.'}
          </Phrase>
        </StatePanel>
      ) : (
        <>
          <RankBars
            title={<Phrase>{'Top ten at a glance'}</Phrase>}
            rows={shown.rows.map((row) => ({
              key: String(row.rank),
              name: row.guild,
              value: row.score,
              label: formatIntegerIn(locale, row.score),
            }))}
          />
          <GuildBoardTable rows={shown.rows} board={board} locale={locale} />
        </>
      )}
      {view.updatedAt && (
        <p className="mt-3 text-xs text-sand-400">
          <Phrase>{'Last updated'}</Phrase> <LocalTime value={view.updatedAt} />.
        </p>
      )}
    </div>
  );
}

function GuildBoardTable({ rows, board, locale }: { rows: GuildBoardRow[]; board: GuildBoardView; locale: Locale }) {
  const number = (value: number) => formatIntegerIn(locale, value);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm" data-testid="guild-leaderboard">
        <caption className="sr-only">
          {board === 'weekly' ? (
            <Phrase>{'Guild leaderboard this week'}</Phrase>
          ) : (
            <Phrase>{'Guild leaderboard of all time'}</Phrase>
          )}
        </caption>
        <thead className={label}>
          <tr className="border-b border-sand-200/10">
            <th scope="col" className="w-16 px-3 py-2" aria-sort="ascending">
              <Phrase>{'Rank'}</Phrase>
            </th>
            <th scope="col" className="px-3 py-2">
              <Phrase>{'Guild'}</Phrase>
            </th>
            <th scope="col" className="px-3 py-2 text-right">
              <Phrase>{'Score'}</Phrase>
            </th>
            <th scope="col" className="px-3 py-2 text-right">
              Solaris
            </th>
            <th scope="col" className="px-3 py-2 text-right">
              <Phrase>{'Playtime'}</Phrase>
            </th>
            <th scope="col" className="px-3 py-2 text-right">
              <Phrase>{'Kills'}</Phrase>
            </th>
            <th scope="col" className="px-3 py-2 text-right">
              <Phrase>{'Dungeon runs'}</Phrase>
            </th>
            <th scope="col" className="px-3 py-2 text-right">
              <Phrase>{'Members'}</Phrase>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.guildId} className="border-b border-sand-200/5">
              <td className="px-3 py-3">
                <LeaderboardRank rank={row.rank} medals={false} />
              </td>
              <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                <RankedName rank={row.rank}>
                  <Link href={guildPageHref(row.guildId)} className="hover:text-spice-300 hover:underline">
                    {row.guild}
                  </Link>
                </RankedName>
              </th>
              <td className="px-3 py-3 text-right font-mono text-spice-300">{formatScore(row.score, locale)}</td>
              <td className="px-3 py-3 text-right font-mono text-sand-200">{formatSolaris(row.solaris, locale)}</td>
              <td className="px-3 py-3 text-right font-mono text-sand-200">{formatPlaytime(row.playtime, locale)}</td>
              <td className="px-3 py-3 text-right font-mono text-sand-200">{number(row.kills)}</td>
              <td className="px-3 py-3 text-right font-mono text-sand-200">{number(row.dungeons)}</td>
              <td className="px-3 py-3 text-right font-mono text-sand-300">{number(row.members)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A guild's place on both boards, for its guild page. */
export function GuildStandingCard({
  weekly,
  all,
  locale = 'en',
}: {
  weekly: GuildBoardRow | null;
  all: GuildBoardRow | null;
  /** The reader's dashboard language, for number formats (#178). */
  locale?: Locale;
}) {
  const number = (value: number) => formatIntegerIn(locale, value);
  const line = (row: GuildBoardRow | null, title: string) => (
    <div className="min-w-0">
      <p className={label}>
        <Phrase>{title}</Phrase>
      </p>
      {row ? (
        <>
          <p className="mt-1 text-lg font-semibold text-sand-50">
            #{row.rank} · {formatScore(row.score, locale)} <Phrase>{'points'}</Phrase>
          </p>
          <p className="mt-0.5 text-xs text-sand-400">
            {formatSolaris(row.solaris, locale)} Solaris · {formatPlaytime(row.playtime, locale)} · {number(row.kills)}{' '}
            <Phrase>{'kills'}</Phrase> · {number(row.dungeons)} <Phrase>{'dungeon runs'}</Phrase>
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm text-sand-400">
          <Phrase>{'Not on this board yet.'}</Phrase>
        </p>
      )}
    </div>
  );
  return (
    <Card as="section" aria-labelledby="guild-standing" className="ui-card mb-5 p-4">
      <h2 id="guild-standing" className={label}>
        <Link href="/guilds?tab=leaderboard" className="hover:text-spice-300 hover:underline">
          <Phrase>{'Guild leaderboard'}</Phrase>
        </Link>
      </h2>
      <div className="mt-2 grid gap-4 sm:grid-cols-2">
        {line(weekly, 'This week')}
        {line(all, 'All time')}
      </div>
    </Card>
  );
}
