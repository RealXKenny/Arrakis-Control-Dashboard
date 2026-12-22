'use client';
import Link from 'next/link';
import { FreshnessBadge } from '../../../components/ui/freshness-badge';
import { freshnessPhase } from '../../../lib/ui/reading-freshness';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { StatePanel } from '../../../components/ui/state-panel';
import { RankBars } from '../../../components/ui/rank-bars';
import { buttonClass } from '../../../components/ui/control-styles';
import { LeaderboardSearch } from '../../../components/ui/leaderboard-search';
import { leaderboardHref, matchesPlayer } from '../../../components/ui/leaderboard-query';
import { PLAYTIME_PAGE_SIZE, formatPlaytime, type PlaytimeEntry, type PlaytimeReading } from '../model';
import { useFormat } from '../../../lib/i18n/use-format';
import { LeaderboardRank, RankedName } from '../../../components/ui/leaderboard-rank';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';
const CAPTION = 'Characters ranked by time played';

function Name({ entry }: { entry: PlaytimeEntry }) {
  return entry.name ? <>{entry.name}</> : <Phrase>{'Unknown character'}</Phrase>;
}

function Stat({ title, value, detail }: { title: string; value: React.ReactNode; detail?: React.ReactNode }) {
  const trPhrase = usePhrase();
  return (
    <Card as="div" className="ui-card min-w-0 p-4">
      <p className={label}>{trPhrase(title)}</p>
      <p className="mt-1 truncate text-lg font-semibold text-sand-50">{value}</p>
      {detail && <p className="mt-0.5 truncate text-xs text-sand-400">{detail}</p>}
    </Card>
  );
}

function Pager({ page, pages, query }: { page: number; pages: number; query: string }) {
  const trPhrase = usePhrase();
  if (pages <= 1) return null;
  const link = (target: number, text: string, disabled: boolean) =>
    disabled ? (
      <span
        className={buttonClass({ variant: 'secondary', className: 'pointer-events-none opacity-50' })}
        aria-disabled="true"
      >
        <Phrase>{text}</Phrase>
      </span>
    ) : (
      <Link href={leaderboardHref('/playtime', target, query)} className={buttonClass({ variant: 'secondary' })}>
        <Phrase>{text}</Phrase>
      </Link>
    );
  return (
    <nav
      aria-label={trPhrase('Leaderboard pages')}
      className="mt-4 flex items-center justify-between gap-3 text-sm text-sand-300"
    >
      {link(page - 1, 'Previous', page <= 0)}
      <span>
        <Phrase>{'Page'}</Phrase> {page + 1} <Phrase>{'of'}</Phrase> {pages}
      </span>
      {link(page + 1, 'Next', page >= pages - 1)}
    </nav>
  );
}

/** The playtime ranking, server-rendered from the shared reading and paged through `?page=`. */
export function PlaytimeLeaderboard({
  reading,
  page,
  query = '',
}: {
  reading: PlaytimeReading | null;
  page: number;
  query?: string;
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  if (!reading)
    return (
      <StatePanel title="Playtime is unavailable" kind="error">
        <Phrase>{'The game console could not be reached just now. The leaderboard appears once it answers.'}</Phrase>
      </StatePanel>
    );
  const { board } = reading;
  if (!board.entries.length)
    return (
      <StatePanel title="No playtime recorded yet">
        <Phrase>{'The game console has not reported any playtime for this server yet.'}</Phrase>
      </StatePanel>
    );
  const found = query ? board.entries.filter((entry) => matchesPlayer(entry.name, query)) : board.entries;
  const pages = Math.max(1, Math.ceil(found.length / PLAYTIME_PAGE_SIZE));
  const current = Math.min(Math.max(0, page), pages - 1);
  const rows = found.slice(current * PLAYTIME_PAGE_SIZE, (current + 1) * PLAYTIME_PAGE_SIZE);
  const top = board.entries[0]!;
  return (
    <>
      <p className="mb-4 flex flex-wrap items-center gap-3 text-xs text-sand-400" aria-live="polite">
        <FreshnessBadge phase={freshnessPhase(reading, reading.checkedAt, reading.refreshMs)} />
        <span>
          <Phrase>{'Updated'}</Phrase> <LocalTime value={reading.fetchedAt} />
        </span>
      </p>
      <section aria-label={trPhrase('Leaderboard highlights')} className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat title="Characters ranked" value={fmt.integer(board.entries.length)} />
        <Stat title="Total time played" value={formatPlaytime(board.totalSeconds, fmt.locale)} />
        <Stat title="Most time played" value={<Name entry={top} />} detail={formatPlaytime(top.seconds, fmt.locale)} />
      </section>
      <RankBars
        title={<Phrase>{'Top ten at a glance'}</Phrase>}
        rows={board.entries.map((entry) => ({
          key: String(entry.rank),
          name: <Name entry={entry} />,
          value: entry.seconds,
          label: formatPlaytime(entry.seconds, fmt.locale),
        }))}
      />
      <LeaderboardSearch path="/playtime" query={query} matches={found.length} />
      {rows.length === 0 ? (
        <p className="text-sm text-sand-400">
          <Phrase>{'No ranked character matches that name.'}</Phrase>
        </p>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{trPhrase(CAPTION)}</caption>
              <thead className={label}>
                <tr className="border-b border-sand-200/10">
                  <th scope="col" className="w-16 px-3 py-2" aria-sort="ascending">
                    <Phrase>{'Rank'}</Phrase>
                  </th>
                  <th scope="col" className="px-3 py-2">
                    <Phrase>{'Character'}</Phrase>
                  </th>
                  <th scope="col" className="px-3 py-2 text-right">
                    <Phrase>{'Time played'}</Phrase>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((entry) => (
                  <tr key={entry.rank} className="border-b border-sand-200/5">
                    <td className="px-3 py-3">
                      <LeaderboardRank rank={entry.rank} />
                    </td>
                    <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                      <RankedName rank={entry.rank}>
                        <Name entry={entry} />
                      </RankedName>
                    </th>
                    <td className="px-3 py-3 text-right font-mono text-spice-300">
                      {formatPlaytime(entry.seconds, fmt.locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ol className="grid gap-2 md:hidden" aria-label={trPhrase(CAPTION)}>
            {rows.map((entry) => (
              <li key={entry.rank}>
                <Card as="div" className="ui-card flex items-center justify-between gap-3 p-4">
                  <p className="flex min-w-0 items-center gap-3">
                    <LeaderboardRank rank={entry.rank} />
                    <span className="truncate font-semibold text-sand-50">
                      <Name entry={entry} />
                    </span>
                  </p>
                  <span className="font-mono text-spice-300">{formatPlaytime(entry.seconds, fmt.locale)}</span>
                </Card>
              </li>
            ))}
          </ol>
        </>
      )}
      <Pager page={current} pages={pages} query={query} />
    </>
  );
}
