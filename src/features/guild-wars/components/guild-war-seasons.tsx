import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { StatePanel } from '../../../components/ui/state-panel';
import { AppLink as Link } from '../../../components/ui/app-link';
import { LeaderboardRank, RankedName } from '../../../components/ui/leaderboard-rank';
import { formatDateTimeIn, formatIntegerIn } from '../../../lib/i18n/format';
import { translatePhrase } from '../../../lib/i18n/phrases';
import type { Locale } from '../../../lib/i18n/locales';
import { guildPageHref } from '../../guild-leaderboards/model';
import { formatKd } from '../model';
import { seasonMonthStart, type GuildWarSeasonsResponse, type SeasonMove } from '../seasons';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';

/** "January 2027" in the reader's language; seasons are UTC months. */
const seasonName = (locale: Locale, id: string) =>
  formatDateTimeIn(locale, seasonMonthStart(id), { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** "March 3" for a week's Monday, in the reader's language. */
const weekName = (locale: Locale, id: string) =>
  formatDateTimeIn(locale, `${id}T00:00:00Z`, { month: 'short', day: 'numeric', timeZone: 'UTC' });

function GuildLink({ guildId, children }: { guildId: string; children: string }) {
  return (
    <Link href={guildPageHref(guildId)} className="hover:text-spice-300 hover:underline">
      {children}
    </Link>
  );
}

function Move({ move, kind }: { move: SeasonMove | null; kind: 'climb' | 'fall' }) {
  if (!move) return <span className="text-sand-500">—</span>;
  return (
    <span>
      <GuildLink guildId={move.guildId}>{move.guild}</GuildLink>{' '}
      <span className={`font-mono ${kind === 'climb' ? 'text-status-success' : 'text-status-danger'}`}>
        #{move.from} → #{move.to}
      </span>
    </span>
  );
}

/**
 * "Seasons" tab of the PvP leaderboard (#130): one guild wars season (a UTC month of weeks) with its standings, top
 * fighters, biggest rivalries and the week-by-week leaders and swings, plus a picker for every season on record.
 * Server-rendered from the worker's season records; each guild links to its guild page.
 */
export function GuildWarSeasons({ view, locale = 'en' }: { view: GuildWarSeasonsResponse | null; locale?: Locale }) {
  const number = (value: number) => formatIntegerIn(locale, value);
  const tr = (text: string) => translatePhrase(locale, text);
  if (!view) {
    return (
      <StatePanel kind="error" title="Guild wars seasons are unavailable">
        <Phrase>{'The page retries on its own.'}</Phrase>
      </StatePanel>
    );
  }
  const { season, seasons } = view;
  if (!season) {
    return (
      <StatePanel title="No guild wars season yet">
        <Phrase>
          {
            'A season is one month of guild wars weeks. It appears here once its first week has closed (Mondays 12:15 AM ET).'
          }
        </Phrase>
      </StatePanel>
    );
  }
  return (
    <div>
      <nav aria-label={tr('Guild wars seasons')} className="mb-5 flex flex-wrap gap-2">
        {seasons.map((id) => (
          <Link
            key={id}
            href={`/pvp?tab=seasons&season=${id}`}
            aria-current={id === season.id ? 'page' : undefined}
            className={`rounded-sm border px-3 py-1.5 text-sm ${
              id === season.id
                ? 'border-spice-400 text-sand-50'
                : 'border-sand-200/20 text-sand-300 hover:border-sand-200/40'
            }`}
          >
            {seasonName(locale, id)}
          </Link>
        ))}
      </nav>

      <Card as="section" aria-labelledby="season-summary" className="ui-card mb-5 p-4">
        <h2 id="season-summary" className="text-lg font-semibold text-sand-50">
          {seasonName(locale, season.id)}{' '}
          <span className={label}>
            {season.status === 'final' ? <Phrase>{'Final standings'}</Phrase> : <Phrase>{'Standings so far'}</Phrase>}
          </span>
        </h2>
        <p className="mt-1 text-sm text-sand-300">
          <Phrase>
            {
              'A season is every guild wars week that starts in this month (ET). Each week counts once it has closed, so a running season grows every Monday.'
            }
          </Phrase>{' '}
          {number(season.weeks.length)} <Phrase>{'weeks counted'}</Phrase>.
        </p>
      </Card>

      {season.standings.length === 0 ? (
        <StatePanel title="No guild PvP recorded in this season">
          <Phrase>{'A guild shows up here once one of its members wins a fight in a counted week.'}</Phrase>
        </StatePanel>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              <Phrase>{'Guild PvP standings this season'}</Phrase>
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
                  <Phrase>{'Kills'}</Phrase>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <Phrase>{'Deaths'}</Phrase>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  K/D
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <Phrase>{'Fighters'}</Phrase>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <Phrase>{'Weeks won'}</Phrase>
                </th>
              </tr>
            </thead>
            <tbody>
              {season.standings.map((row) => (
                <tr key={row.guildId} className="border-b border-sand-200/5">
                  <td className="px-3 py-3">
                    <LeaderboardRank rank={row.rank} />
                  </td>
                  <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                    <RankedName rank={row.rank}>
                      <GuildLink guildId={row.guildId}>{row.guild}</GuildLink>
                    </RankedName>
                  </th>
                  <td className="px-3 py-3 text-right font-mono text-spice-300">{number(row.kills)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sand-300">{number(row.deaths)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sand-300">{formatKd(row.kills, row.deaths)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sand-300">{number(row.fighters)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sand-300">{number(row.weeksWon)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {season.fighters.length > 0 && (
          <Card as="section" aria-labelledby="season-fighters" className="ui-card p-4">
            <h2 id="season-fighters" className={label}>
              <Phrase>{'Top fighters'}</Phrase>
            </h2>
            <ol className="mt-2 grid gap-1 text-sm">
              {season.fighters.map((fighter) => (
                <li
                  key={`${fighter.rank}:${fighter.name}`}
                  className="flex flex-wrap items-center gap-x-3 text-sand-200"
                >
                  <LeaderboardRank rank={fighter.rank} />
                  <span className="font-semibold text-sand-50">{fighter.name}</span>
                  <GuildLink guildId={fighter.guildId}>{fighter.guild}</GuildLink>
                  <span className="font-mono text-spice-300">
                    {number(fighter.kills)} <Phrase>{'kills'}</Phrase>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        )}
        {season.rivalries.length > 0 && (
          <Card as="section" aria-labelledby="season-rivalries" className="ui-card p-4">
            <h2 id="season-rivalries" className={label}>
              <Phrase>{'Biggest rivalries'}</Phrase>
            </h2>
            <ul className="mt-2 grid gap-1 text-sm">
              {season.rivalries.map((rivalry) => (
                <li key={rivalry.guilds.join('|')} className="flex flex-wrap items-center gap-x-2 text-sand-200">
                  <span className="font-semibold text-sand-50">{rivalry.guilds[0]}</span>
                  <span className="font-mono text-spice-300">
                    {number(rivalry.kills[0])} – {number(rivalry.kills[1])}
                  </span>
                  <span className="font-semibold text-sand-50">{rivalry.guilds[1]}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {season.weeks.length > 0 && (
        <Card as="section" aria-labelledby="season-weeks" className="ui-card mt-5 p-4">
          <h2 id="season-weeks" className={label}>
            <Phrase>{'Week by week'}</Phrase>
          </h2>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                <Phrase>{'Weekly winners and the biggest moves between weeks'}</Phrase>
              </caption>
              <thead className={label}>
                <tr className="border-b border-sand-200/10">
                  <th scope="col" className="px-3 py-2">
                    <Phrase>{'Week of'}</Phrase>
                  </th>
                  <th scope="col" className="px-3 py-2">
                    <Phrase>{'Winner'}</Phrase>
                  </th>
                  <th scope="col" className="px-3 py-2 text-right">
                    <Phrase>{'Kills'}</Phrase>
                  </th>
                  <th scope="col" className="px-3 py-2">
                    <Phrase>{'Biggest climb'}</Phrase>
                  </th>
                  <th scope="col" className="px-3 py-2">
                    <Phrase>{'Biggest fall'}</Phrase>
                  </th>
                </tr>
              </thead>
              <tbody>
                {season.weeks.map((week) => (
                  <tr key={week.id} className="border-b border-sand-200/5">
                    <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                      {weekName(locale, week.id)}
                    </th>
                    <td className="px-3 py-3 text-sand-200">
                      {week.leader ? <GuildLink guildId={week.leader.guildId}>{week.leader.guild}</GuildLink> : '—'}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-spice-300">{number(week.kills)}</td>
                    <td className="px-3 py-3 text-sand-200">
                      <Move move={week.climb} kind="climb" />
                    </td>
                    <td className="px-3 py-3 text-sand-200">
                      <Move move={week.fall} kind="fall" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-sand-400">
            <Phrase>{'Climbs and falls compare a guild’s place with the week before.'}</Phrase>
          </p>
        </Card>
      )}
    </div>
  );
}
