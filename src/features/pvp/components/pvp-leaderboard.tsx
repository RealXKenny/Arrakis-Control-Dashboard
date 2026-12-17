'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { FreshnessBadge } from '../../../components/ui/freshness-badge';
import { freshnessPhase } from '../../../lib/ui/reading-freshness';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { StatePanel } from '../../../components/ui/state-panel';
import { buttonClass } from '../../../components/ui/control-styles';
import { LeaderboardSearch } from '../../../components/ui/leaderboard-search';
import { leaderboardHref, matchesPlayer } from '../../../components/ui/leaderboard-query';
import { PVP_PAGE_SIZE, kdRatio, type PvpReading } from '../model';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';
const CAPTION = 'Players ranked by PvP kills';

function Rank({ rank }: { rank: number }) {
  const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
  return medal ? (
    <span role="img" aria-label={`Rank ${rank}`}>
      {medal}
    </span>
  ) : (
    <span className="font-mono text-sand-400">{rank}</span>
  );
}

function Name({ name }: { name: string | null }) {
  return name ? <>{name}</> : <Phrase>{'Unknown character'}</Phrase>;
}

const number = (fmt: Formatters, value: number) => fmt.integer(value);

function Stat({ title, value, detail }: { title: string; value: ReactNode; detail?: ReactNode }) {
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
      <Link href={leaderboardHref('/pvp', target, query)} className={buttonClass({ variant: 'secondary' })}>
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

/** The PvP ranking and the latest player kills, server-rendered from the shared reading and paged through `?page=`. */
export function PvpLeaderboard({
  reading,
  page,
  query = '',
}: {
  reading: PvpReading | null;
  page: number;
  query?: string;
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  if (!reading)
    return (
      <StatePanel title="PvP rankings are unavailable" kind="error">
        <Phrase>{'The game console could not be reached just now. The leaderboard appears once it answers.'}</Phrase>
      </StatePanel>
    );
  const { board } = reading;
  if (!board.supported)
    return (
      <StatePanel title="PvP is not recorded yet">
        <Phrase>
          {'This server’s game console does not record PvP combat yet. Rankings appear once it starts recording.'}
        </Phrase>
      </StatePanel>
    );
  if (!board.entries.length)
    return (
      <StatePanel title="No PvP kills yet">
        <Phrase>{'Nobody has defeated another player since the game console started recording combat.'}</Phrase>
      </StatePanel>
    );
  const found = query ? board.entries.filter((entry) => matchesPlayer(entry.name, query)) : board.entries;
  const pages = Math.max(1, Math.ceil(found.length / PVP_PAGE_SIZE));
  const current = Math.min(Math.max(0, page), pages - 1);
  const rows = found.slice(current * PVP_PAGE_SIZE, (current + 1) * PVP_PAGE_SIZE);
  const top = board.entries[0]!;
  const totalKills = board.entries.reduce((sum, entry) => sum + entry.kills, 0);
  return (
    <>
      <p className="mb-4 flex flex-wrap items-center gap-3 text-xs text-sand-400" aria-live="polite">
        <FreshnessBadge phase={freshnessPhase(reading, reading.checkedAt, reading.refreshMs)} />
        <span>
          <Phrase>{'Updated'}</Phrase> <LocalTime value={reading.fetchedAt} />
        </span>
        {board.recordedSince !== null && (
          <span>
            <Phrase>{'Recorded since'}</Phrase> <LocalTime value={board.recordedSince} variant="date" />
          </span>
        )}
      </p>
      <section aria-label={trPhrase('Leaderboard highlights')} className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat title="Players ranked" value={number(fmt, board.entries.length)} />
        <Stat title="Player kills" value={number(fmt, totalKills)} />
        <Stat
          title="Most PvP kills"
          value={<Name name={top.name} />}
          detail={
            <>
              {number(fmt, top.kills)} <Phrase>{'kills'}</Phrase> · K/D {kdRatio(top)}
            </>
          }
        />
      </section>
      <LeaderboardSearch path="/pvp" query={query} matches={found.length} />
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
                  <th scope="col" className="w-16 px-3 py-2">
                    <Phrase>{'Rank'}</Phrase>
                  </th>
                  <th scope="col" className="px-3 py-2">
                    <Phrase>{'Character'}</Phrase>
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
                </tr>
              </thead>
              <tbody>
                {rows.map((entry) => (
                  <tr key={entry.rank} className="border-b border-sand-200/5">
                    <td className="px-3 py-3">
                      <Rank rank={entry.rank} />
                    </td>
                    <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                      <Name name={entry.name} />
                    </th>
                    <td className="px-3 py-3 text-right font-mono text-spice-300">{number(fmt, entry.kills)}</td>
                    <td className="px-3 py-3 text-right font-mono text-sand-300">{number(fmt, entry.deaths)}</td>
                    <td className="px-3 py-3 text-right font-mono text-sand-300">{kdRatio(entry)}</td>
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
                    <Rank rank={entry.rank} />
                    <span className="truncate font-semibold text-sand-50">
                      <Name name={entry.name} />
                    </span>
                  </p>
                  <p className="text-right">
                    <span className="block font-mono text-spice-300">
                      {number(fmt, entry.kills)} <Phrase>{'kills'}</Phrase>
                    </span>
                    <span className="block text-xs text-sand-400">
                      {number(fmt, entry.deaths)} <Phrase>{'deaths'}</Phrase> · K/D {kdRatio(entry)}
                    </span>
                  </p>
                </Card>
              </li>
            ))}
          </ol>
        </>
      )}
      <Pager page={current} pages={pages} query={query} />
      {board.recentKills.length > 0 && (
        <Card as="section" aria-label={trPhrase('Latest PvP kills')} className="ui-card mt-6 p-4">
          <h2 className={label}>
            <Phrase>{'Latest PvP kills'}</Phrase>
          </h2>
          <ol className="mt-2 grid gap-1 text-sm">
            {board.recentKills.map((kill, index) => (
              <li key={`${kill.at}:${index}`} className="flex flex-wrap items-center gap-x-2 text-sand-200">
                <span className="font-semibold text-sand-50">
                  <Name name={kill.killer} />
                </span>
                <span aria-hidden="true">⚔️</span>
                <span className="sr-only">
                  <Phrase>{'defeated'}</Phrase>
                </span>
                <span>
                  <Name name={kill.victim} />
                </span>
                <LocalTime value={kill.at} className="text-xs text-sand-400" />
              </li>
            ))}
          </ol>
        </Card>
      )}
    </>
  );
}
