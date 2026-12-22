'use client';
import type { Locale } from '../../../lib/i18n/locales';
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
import { HOLDINGS_PAGE_SIZE, formatCount, type BuilderEntry, type HoldingsReading, type IceEntry } from '../model';
import { useFormat } from '../../../lib/i18n/use-format';
import { LeaderboardRank, RankedName } from '../../../components/ui/leaderboard-rank';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';

function Name({ name }: { name: string | null }) {
  return name ? <>{name}</> : <Phrase>{'Unknown character'}</Phrase>;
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

function Pager({ path, page, pages, query }: { path: string; page: number; pages: number; query: string }) {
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
      <Link href={leaderboardHref(path, target, query)} className={buttonClass({ variant: 'secondary' })}>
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

function Freshness({ reading }: { reading: HoldingsReading }) {
  const fmt = useFormat();
  return (
    <p className="mb-4 flex flex-wrap items-center gap-3 text-xs text-sand-400" aria-live="polite">
      <FreshnessBadge phase={freshnessPhase(reading, reading.checkedAt, reading.refreshMs)} />
      <span>
        <Phrase>{'Updated'}</Phrase> <LocalTime value={reading.fetchedAt} />
      </span>
      {reading.board.unreadable > 0 && (
        <span>
          {formatCount(reading.board.unreadable, fmt.locale)}{' '}
          <Phrase>{'characters could not be read this time'}</Phrase>
        </span>
      )}
    </p>
  );
}

/** `locale` is the reader's dashboard language, for number formats (#178). */
type Column<T> = { title: string; cell: (entry: T, locale: Locale) => React.ReactNode; strong?: boolean };

/** One ranked table (desktop) and card list (phones) with search and paging, shared by both boards. */
function Ranking<T extends { rank: number; name: string | null }>({
  path,
  caption,
  entries,
  columns,
  page,
  query,
}: {
  path: string;
  caption: string;
  entries: T[];
  columns: Column<T>[];
  page: number;
  query: string;
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const found = query ? entries.filter((entry) => matchesPlayer(entry.name, query)) : entries;
  const pages = Math.max(1, Math.ceil(found.length / HOLDINGS_PAGE_SIZE));
  const current = Math.min(Math.max(0, page), pages - 1);
  const rows = found.slice(current * HOLDINGS_PAGE_SIZE, (current + 1) * HOLDINGS_PAGE_SIZE);
  return (
    <>
      <LeaderboardSearch path={path} query={query} matches={found.length} />
      {rows.length === 0 ? (
        <p className="text-sm text-sand-400">
          <Phrase>{'No ranked character matches that name.'}</Phrase>
        </p>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{trPhrase(caption)}</caption>
              <thead className={label}>
                <tr className="border-b border-sand-200/10">
                  <th scope="col" className="w-16 px-3 py-2" aria-sort="ascending">
                    <Phrase>{'Rank'}</Phrase>
                  </th>
                  <th scope="col" className="px-3 py-2">
                    <Phrase>{'Character'}</Phrase>
                  </th>
                  {columns.map((column) => (
                    <th key={column.title} scope="col" className="px-3 py-2 text-right">
                      {trPhrase(column.title)}
                    </th>
                  ))}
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
                        <Name name={entry.name} />
                      </RankedName>
                    </th>
                    {columns.map((column) => (
                      <td
                        key={column.title}
                        className={`px-3 py-3 text-right font-mono ${column.strong ? 'text-spice-300' : 'text-sand-300'}`}
                      >
                        {column.cell(entry, fmt.locale)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ol className="grid gap-2 md:hidden" aria-label={trPhrase(caption)}>
            {rows.map((entry) => (
              <li key={entry.rank}>
                <Card as="div" className="ui-card p-4">
                  <p className="flex min-w-0 items-center gap-3">
                    <LeaderboardRank rank={entry.rank} />
                    <span className="truncate font-semibold text-sand-50">
                      <Name name={entry.name} />
                    </span>
                  </p>
                  <dl className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    {columns.map((column) => (
                      <div key={column.title} className="min-w-0">
                        <dt className="truncate text-sand-400">{trPhrase(column.title)}</dt>
                        <dd className={`font-mono ${column.strong ? 'text-spice-300' : 'text-sand-200'}`}>
                          {column.cell(entry, fmt.locale)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Card>
              </li>
            ))}
          </ol>
        </>
      )}
      <Pager path={path} page={current} pages={pages} query={query} />
    </>
  );
}

const ICE_COLUMNS: Column<IceEntry>[] = [
  { title: 'Carried', cell: (entry, locale) => formatCount(entry.carried, locale) },
  { title: 'In bases', cell: (entry, locale) => formatCount(entry.stored, locale) },
  { title: 'Total', cell: (entry, locale) => formatCount(entry.total, locale), strong: true },
];

const BUILDER_COLUMNS: Column<BuilderEntry>[] = [
  { title: 'Bases owned', cell: (entry, locale) => formatCount(entry.bases, locale) },
  { title: 'Objects placed', cell: (entry, locale) => formatCount(entry.placeables, locale) },
  { title: 'Building pieces', cell: (entry, locale) => formatCount(entry.pieces, locale), strong: true },
];

function Unavailable() {
  return (
    <StatePanel title="Leaderboard is unavailable" kind="error">
      <Phrase>{'The game console could not be reached just now. The leaderboard appears once it answers.'}</Phrase>
    </StatePanel>
  );
}

/** Processed Ice ranking: carried plus stored in owned bases, server-rendered and paged through `?page=`. */
export function IceLeaderboard({
  reading,
  page,
  query = '',
}: {
  reading: HoldingsReading | null;
  page: number;
  query?: string;
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  if (!reading) return <Unavailable />;
  const { board } = reading;
  if (!board.iceSupported)
    return (
      <StatePanel title="Processed Ice is not readable yet">
        <Phrase>
          {'This server’s game console cannot read Processed Ice yet. It arrives with game update 1.6.0.'}
        </Phrase>
      </StatePanel>
    );
  if (!board.ice.length)
    return (
      <StatePanel title="No Processed Ice yet">
        <Phrase>{'Nobody on this server holds Processed Ice yet.'}</Phrase>
      </StatePanel>
    );
  const top = board.ice[0]!;
  const total = board.ice.reduce((sum, entry) => sum + entry.total, 0);
  return (
    <>
      <Freshness reading={reading} />
      <section aria-label={trPhrase('Leaderboard highlights')} className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat title="Characters ranked" value={formatCount(board.ice.length, fmt.locale)} />
        <Stat title="Processed Ice on the server" value={formatCount(total, fmt.locale)} />
        <Stat title="Most Processed Ice" value={<Name name={top.name} />} detail={formatCount(top.total, fmt.locale)} />
      </section>
      <RankBars
        title={<Phrase>{'Top ten at a glance'}</Phrase>}
        rows={board.ice.map((entry) => ({
          key: String(entry.rank),
          name: <Name name={entry.name} />,
          value: entry.total,
          label: formatCount(entry.total, fmt.locale),
        }))}
      />
      <Ranking
        path="/processed-ice"
        caption="Characters ranked by Processed Ice"
        entries={board.ice}
        columns={ICE_COLUMNS}
        page={page}
        query={query}
      />
    </>
  );
}

/** Top base builders: building pieces across the bases each character owns, server-rendered and paged. */
export function BuildersLeaderboard({
  reading,
  page,
  query = '',
}: {
  reading: HoldingsReading | null;
  page: number;
  query?: string;
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  if (!reading) return <Unavailable />;
  const { board } = reading;
  if (!board.basesSupported)
    return (
      <StatePanel title="Bases are not readable yet">
        <Phrase>{'This server’s game console cannot list bases yet. The ranking appears once it does.'}</Phrase>
      </StatePanel>
    );
  if (!board.builders.length)
    return (
      <StatePanel title="No bases yet">
        <Phrase>{'Nobody on this server owns a base yet.'}</Phrase>
      </StatePanel>
    );
  const top = board.builders[0]!;
  const pieces = board.builders.reduce((sum, entry) => sum + entry.pieces, 0);
  return (
    <>
      <Freshness reading={reading} />
      <section aria-label={trPhrase('Leaderboard highlights')} className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat title="Builders ranked" value={formatCount(board.builders.length, fmt.locale)} />
        <Stat title="Building pieces on the server" value={formatCount(pieces, fmt.locale)} />
        <Stat title="Top builder" value={<Name name={top.name} />} detail={formatCount(top.pieces, fmt.locale)} />
      </section>
      <RankBars
        title={<Phrase>{'Top ten at a glance'}</Phrase>}
        rows={board.builders.map((entry) => ({
          key: String(entry.rank),
          name: <Name name={entry.name} />,
          value: entry.pieces,
          label: formatCount(entry.pieces, fmt.locale),
        }))}
      />
      <Ranking
        path="/builders"
        caption="Characters ranked by building pieces"
        entries={board.builders}
        columns={BUILDER_COLUMNS}
        page={page}
        query={query}
      />
    </>
  );
}
