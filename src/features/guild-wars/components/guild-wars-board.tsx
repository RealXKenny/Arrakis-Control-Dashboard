import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { StatePanel } from '../../../components/ui/state-panel';
import { timeLeft } from '../../solaris/model';
import { formatKd, type GuildWarsResponse } from '../model';
import { formatIntegerIn } from '../../../lib/i18n/format';
import type { Locale } from '../../../lib/i18n/locales';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';

function Medal({ rank }: { rank: number }) {
  const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
  return medal ? (
    <span role="img" aria-label={`Rank ${rank}`}>
      {medal}
    </span>
  ) : (
    <span className="font-mono text-sand-400">{rank}</span>
  );
}

function Stat({ title, value, detail }: { title: string; value: string; detail?: string }) {
  return (
    <Card as="div" className="ui-card min-w-0 p-4">
      <p className={label}>
        <Phrase>{title}</Phrase>
      </p>
      <p className="mt-1 truncate text-lg font-semibold text-sand-50">{value}</p>
      {detail && <p className="mt-0.5 truncate text-xs text-sand-400">{detail}</p>}
    </Card>
  );
}

/**
 * "Guild wars" tab of the PvP leaderboard: this week's guild standings, the biggest guild-vs-guild rivalries and
 * last week's top guilds. Server-rendered from the worker's record; the page refreshes every minute.
 */
/** Server component: numbers are grouped in the reader's language (#178), passed in by the page. */
export function GuildWarsBoard({
  view,
  now,
  locale = 'en',
}: {
  view: GuildWarsResponse | null;
  now: number;
  locale?: Locale;
}) {
  const number = (value: number) => formatIntegerIn(locale, value);
  if (!view) {
    return (
      <StatePanel kind="error" title="The guild wars scoreboard is unavailable">
        <Phrase>{'The page retries on its own.'}</Phrase>
      </StatePanel>
    );
  }
  if (!view.supported) {
    return (
      <StatePanel title="This server does not record PvP combat yet">
        <Phrase>{'The scoreboard fills in once the Console records player kills.'}</Phrase>
      </StatePanel>
    );
  }
  const { week, last } = view;
  const leader = week.standings[0];
  return (
    <div>
      <section aria-labelledby="guild-wars-stats" className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <h2 id="guild-wars-stats" className="sr-only">
          <Phrase>{'This week'}</Phrase>
        </h2>
        <Stat title="Week ends in" value={timeLeft(week.endsAt, now)} detail="Mondays 00:00 UTC" />
        <Stat title="Guilds fighting" value={number(week.standings.length)} />
        <Stat
          title="Leading guild"
          value={leader ? leader.guild : '—'}
          detail={leader ? `${number(leader.kills)} kills` : undefined}
        />
        <Stat
          title="Kills between guilds"
          value={number(week.rivalries.reduce((sum, rivalry) => sum + rivalry.kills[0] + rivalry.kills[1], 0))}
          detail="Top rivalries this week"
        />
      </section>
      <Card as="section" aria-labelledby="guild-wars-how" className="ui-card mb-5 p-4 text-sm text-sand-300">
        <h2 id="guild-wars-how" className={label}>
          <Phrase>{'How it works'}</Phrase>
        </h2>
        <p className="mt-1">
          <Phrase>
            {
              'Every Monday at 00:00 UTC a new week starts. Each PvP kill and death a member gets this week counts for the guild they are in at that moment, from the same combat history as the all-time board; storms, sandworms and falls never count. Most kills wins; on equal kills, fewer deaths ranks higher. Rivalries count kills between members of two different guilds. Kills are recorded every five minutes and rosters every 15 minutes.'
            }
          </Phrase>
        </p>
      </Card>
      {last && last.winners.length > 0 && (
        <Card as="section" aria-labelledby="guild-wars-last" className="ui-card mb-5 p-4">
          <h2 id="guild-wars-last" className={label}>
            <Phrase>{"Last week's winners · week of"}</Phrase> {last.id}
          </h2>
          <ol className="mt-2 grid gap-1 text-sm">
            {last.winners.map((winner) => (
              <li key={winner.place} className="flex flex-wrap items-center gap-x-3 text-sand-200">
                <Medal rank={winner.place} />
                <span className="font-semibold text-sand-50">{winner.guild}</span>
                <span className="font-mono text-spice-300">
                  {number(winner.kills)} <Phrase>{'kills'}</Phrase>
                </span>
                <span className="text-sand-400">
                  {number(winner.deaths)} <Phrase>{'deaths'}</Phrase>
                </span>
              </li>
            ))}
          </ol>
        </Card>
      )}
      {week.standings.length === 0 ? (
        <StatePanel title="No guild PvP recorded yet this week">
          <Phrase>
            {'Kills are recorded every five minutes. A guild shows up here once one of its members wins a fight.'}
          </Phrase>
        </StatePanel>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              <Phrase>{'Guild PvP standings this week'}</Phrase>
            </caption>
            <thead className={label}>
              <tr className="border-b border-sand-200/10">
                <th scope="col" className="w-16 px-3 py-2">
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
                <th scope="col" className="px-3 py-2">
                  <Phrase>{'Top fighter'}</Phrase>
                </th>
              </tr>
            </thead>
            <tbody>
              {week.standings.map((row) => (
                <tr key={`${row.rank}:${row.guild}`} className="border-b border-sand-200/5">
                  <td className="px-3 py-3">
                    <Medal rank={row.rank} />
                  </td>
                  <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                    {row.guild}
                  </th>
                  <td className="px-3 py-3 text-right font-mono text-spice-300">{number(row.kills)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sand-300">{number(row.deaths)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sand-300">{formatKd(row.kills, row.deaths)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sand-300">{number(row.fighters)}</td>
                  <td className="px-3 py-3 text-sand-200">{row.mvp ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {week.rivalries.length > 0 && (
        <Card as="section" aria-labelledby="guild-wars-rivalries" className="ui-card mt-5 p-4">
          <h2 id="guild-wars-rivalries" className={label}>
            <Phrase>{'Rivalries this week'}</Phrase>
          </h2>
          <ul className="mt-2 grid gap-1 text-sm">
            {week.rivalries.map((rivalry) => (
              <li key={rivalry.guilds.join('|')} className="flex flex-wrap items-center gap-x-2 text-sand-200">
                <span className="font-semibold text-sand-50">{rivalry.guilds[0]}</span>
                <span className="font-mono text-spice-300">
                  {number(rivalry.kills[0])} – {number(rivalry.kills[1])}
                </span>
                <span className="font-semibold text-sand-50">{rivalry.guilds[1]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-sand-400">
            <Phrase>{'From the latest kills the Console reports, so very busy hours may miss a few.'}</Phrase>
          </p>
        </Card>
      )}
      {week.updatedAt && (
        <p className="mt-3 text-xs text-sand-400">
          <Phrase>{'Last recorded'}</Phrase> {new Date(week.updatedAt).toUTCString()}.
        </p>
      )}
    </div>
  );
}
