'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useEffect, useMemo, useState } from 'react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Field, inputClass } from '../../../components/ui/form-controls';
import { StatePanel } from '../../../components/ui/state-panel';
import { StatusBadge } from '../../../components/ui/status-badge';
import { FreshnessBadge } from '../../../components/ui/freshness-badge';
import { freshnessPhase } from '../../../lib/ui/reading-freshness';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import {
  BOARD_PAGE_SIZE,
  RUNS_PAGE_SIZE,
  boardSummary,
  compareWithRecord,
  difficultyLabel,
  difficultyOptions,
  dungeonName,
  dungeonOptions,
  filterBoard,
  formatDuration,
  formatGap,
  freshnessLabel,
  paginate,
  type BoardResponse,
  type BoardSort,
  type DungeonBoard,
  type DungeonRecord,
  type DungeonRun,
  type Freshness,
  type PartySize,
  type PersonalResponse,
  type RecordComparison,
  type RunsResponse,
} from '../model';
import { useFormat } from '../../../lib/i18n/use-format';

export type DungeonTab = 'records' | 'runs' | 'mine';

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
function isFreshness(value: unknown): value is Freshness {
  return (
    isObject(value) &&
    typeof value.fetchedAt === 'number' &&
    (value.state === 'fresh' || value.state === 'stale') &&
    typeof value.refreshFailed === 'boolean'
  );
}
function isBoard(value: unknown): value is DungeonBoard {
  return isObject(value) && typeof value.supported === 'boolean' && Array.isArray(value.records);
}
const parseBoardResponse = (body: unknown): BoardResponse | null =>
  isObject(body) && body.ok === true && isBoard(body.board) && isFreshness(body.freshness)
    ? (body as BoardResponse)
    : null;
const parseRunsResponse = (body: unknown): RunsResponse | null =>
  isObject(body) &&
  body.ok === true &&
  isObject(body.runs) &&
  Array.isArray(body.runs.runs) &&
  isFreshness(body.freshness)
    ? (body as RunsResponse)
    : null;
const parsePersonalResponse = (body: unknown): PersonalResponse | null =>
  isObject(body) && body.ok === true && typeof body.linked === 'boolean' ? (body as PersonalResponse) : null;

function Party({ run }: { run: DungeonRun }) {
  const names = run.party.map((member) => member.name ?? 'Unknown character');
  return (
    <span className="text-sand-200">
      {names.length ? names.join(', ') : '—'}
      {run.playerCount > names.length && <span className="text-sand-500"> +{run.playerCount - names.length}</span>}
    </span>
  );
}

function Freshness({ freshness, now, refreshMs }: { freshness: Freshness | null; now: number; refreshMs: number }) {
  const fmt = useFormat();
  if (!freshness) return null;
  return (
    <p className="flex flex-wrap items-center gap-3 text-xs text-sand-400" aria-live="polite">
      <FreshnessBadge phase={freshnessPhase(freshness, now, refreshMs)} />
      {/* The age is measured from the server's reading time, which the visual checks cannot hold still (#118). */}
      <span title={fmt.dateTime(freshness.fetchedAt)} data-visual-mask="age">
        {freshnessLabel(freshness, now, refreshMs)}
      </span>
    </p>
  );
}

function VersusRecord({ comparison }: { comparison: RecordComparison | null | undefined }) {
  if (!comparison) return <span className="text-sand-500">—</span>;
  if (comparison.holdsRecord)
    return (
      <StatusBadge tone="success">
        <Phrase>{'Server record'}</Phrase>
      </StatusBadge>
    );
  return (
    <span className="font-mono text-sand-300" title={`Server record ${formatDuration(comparison.recordMs)}`}>
      {formatGap(comparison.gapMs)}
    </span>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <Card as="div" className="ui-card min-w-0 p-4">
      <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">{label}</p>
      <p className="mt-1 truncate text-lg font-semibold text-sand-50">{value}</p>
      {detail && <p className="mt-0.5 truncate text-xs text-sand-400">{detail}</p>}
    </Card>
  );
}

function BoardHighlights({ records }: { records: readonly DungeonRecord[] }) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const summary = boardSummary(records);
  if (!summary.records) return null;
  return (
    <section aria-label={trPhrase('Leaderboard highlights')} className="mb-5 grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label={trPhrase('Dungeons')}
          value={fmt.integer(summary.dungeons)}
          detail={`${summary.records} records`}
        />
        <Stat label={trPhrase('Runs counted')} value={fmt.integer(summary.totalRuns)} />
        {summary.fastest && (
          <Stat
            label={trPhrase('Fastest clear')}
            value={formatDuration(summary.fastest.best.durationMs)}
            detail={`${dungeonName(summary.fastest.best.dungeonId)} · ${difficultyLabel(summary.fastest.best.difficulty)}`}
          />
        )}
        {summary.busiest && (
          <Stat
            label={trPhrase('Most run')}
            value={dungeonName(summary.busiest.best.dungeonId)}
            detail={`${fmt.integer(summary.busiest.runCount)} runs · ${difficultyLabel(summary.busiest.best.difficulty)}`}
          />
        )}
      </div>
      {summary.holders.length > 0 && (
        <Card as="div" className="ui-card p-4">
          <h2 className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
            <Phrase>{'Top record holders'}</Phrase>
          </h2>
          <ol className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-label={trPhrase('Top record holders')}>
            {summary.holders.map((holder, index) => (
              <li key={holder.name} className="text-sand-200">
                <span className="font-mono text-sand-500">{index + 1}.</span> {holder.name}{' '}
                <span className="text-sand-400">
                  ({holder.records} {holder.records === 1 ? <Phrase>{'record'}</Phrase> : <Phrase>{'records'}</Phrase>})
                </span>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </section>
  );
}

/**
 * How each "Sort by" choice orders the records table (#135): the column it sorts and its direction, for `aria-sort`,
 * and the sentence read in the table caption and announced when the reader changes the sort.
 */
const SORT_ORDER: Record<
  BoardSort,
  { column: 'dungeon' | 'time' | 'party' | 'runs'; direction: 'ascending' | 'descending'; spoken: string }
> = {
  dungeon: { column: 'dungeon', direction: 'ascending', spoken: 'Sorted by dungeon, A to Z.' },
  fastest: { column: 'time', direction: 'ascending', spoken: 'Sorted by fastest time first.' },
  runs: { column: 'runs', direction: 'descending', spoken: 'Sorted by most runs first.' },
  party: { column: 'party', direction: 'ascending', spoken: 'Sorted by smallest party first.' },
};

function RecordsTable({
  records,
  caption,
  sort,
  versus,
}: {
  records: DungeonRecord[];
  caption: string;
  /** The current "Sort by" choice; the sorted column carries `aria-sort` and the caption says how rows are ordered. */
  sort: BoardSort;
  /** Server records to compare with, for personal bests. */
  versus?: readonly DungeonRecord[];
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const order = SORT_ORDER[sort] ?? SORT_ORDER.dungeon;
  const sorted = (column: typeof order.column) => (order.column === column ? order.direction : undefined);
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">
            {caption}. {trPhrase(order.spoken)}
          </caption>
          <thead className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
            <tr className="border-b border-sand-200/10">
              <th scope="col" className="px-3 py-2" aria-sort={sorted('dungeon')}>
                <Phrase>{'Dungeon'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2">
                <Phrase>{'Difficulty'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2 text-right" aria-sort={sorted('time')}>
                <Phrase>{'Best time'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2" aria-sort={sorted('party')}>
                <Phrase>{'Party'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2 text-right" aria-sort={sorted('runs')}>
                <Phrase>{'Runs'}</Phrase>
              </th>
              {versus && (
                <th scope="col" className="px-3 py-2 text-right">
                  <Phrase>{'Vs server record'}</Phrase>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr
                key={`${record.best.dungeonId}:${record.best.difficulty}`}
                className="border-b border-sand-200/5 align-top"
              >
                <th scope="row" className="px-3 py-3 font-semibold text-sand-50" title={record.best.dungeonId}>
                  {dungeonName(record.best.dungeonId)}
                </th>
                <td className="px-3 py-3 text-sand-300">{difficultyLabel(record.best.difficulty)}</td>
                <td className="px-3 py-3 text-right font-mono text-spice-300">
                  {formatDuration(record.best.durationMs)}
                </td>
                <td className="px-3 py-3">
                  <Party run={record.best} />
                </td>
                <td className="px-3 py-3 text-right font-mono text-sand-300">{fmt.integer(record.runCount)}</td>
                {versus && (
                  <td className="px-3 py-3 text-right">
                    <VersusRecord comparison={compareWithRecord(record.best, versus)} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-3 md:hidden" aria-label={`${caption}. ${trPhrase(order.spoken)}`}>
        {records.map((record) => (
          <li key={`${record.best.dungeonId}:${record.best.difficulty}`}>
            <Card as="div" className="ui-card p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold text-sand-50" title={record.best.dungeonId}>
                  {dungeonName(record.best.dungeonId)}
                </p>
                <p className="font-mono text-spice-300">{formatDuration(record.best.durationMs)}</p>
              </div>
              <p className="mt-1 text-xs text-sand-400">
                {difficultyLabel(record.best.difficulty)} · {fmt.integer(record.runCount)}{' '}
                {record.runCount === 1 ? <Phrase>{'run'}</Phrase> : <Phrase>{'runs'}</Phrase>}
              </p>
              <p className="mt-2 text-sm">
                <Party run={record.best} />
              </p>
              {versus && (
                <p className="mt-2 text-xs text-sand-400">
                  <Phrase>{'Vs server record:'}</Phrase>{' '}
                  <VersusRecord comparison={compareWithRecord(record.best, versus)} />
                </p>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}

function RunsList({ runs, board }: { runs: DungeonRun[]; board: readonly DungeonRecord[] }) {
  const trPhrase = usePhrase();
  return (
    <ol className="grid gap-2" aria-label={trPhrase('Recent dungeon runs')}>
      {runs.map((run) => (
        <li key={run.completionId}>
          <Card as="div" className="ui-card flex flex-wrap items-center justify-between gap-x-6 gap-y-1 p-4">
            <div className="min-w-0">
              <p className="font-semibold text-sand-50" title={run.dungeonId}>
                {dungeonName(run.dungeonId)}
              </p>
              <p className="text-xs text-sand-400">
                {difficultyLabel(run.difficulty)} · {run.playerCount}{' '}
                {run.playerCount === 1 ? <Phrase>{'player'}</Phrase> : <Phrase>{'players'}</Phrase>}
              </p>
            </div>
            <p className="text-sm">
              <Party run={run} />
            </p>
            <p className="flex items-center gap-3">
              <VersusRecord comparison={compareWithRecord(run, board)} />
              <span className="font-mono text-spice-300">{formatDuration(run.durationMs)}</span>
            </p>
          </Card>
        </li>
      ))}
    </ol>
  );
}

function Pager({
  page,
  pages,
  onChange,
  label,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  label: string;
}) {
  if (pages <= 1) return null;
  return (
    <nav aria-label={label} className="mt-4 flex items-center justify-between gap-3 text-sm text-sand-300">
      <Button type="button" variant="secondary" disabled={page <= 0} onClick={() => onChange(page - 1)}>
        <Phrase>{'Previous'}</Phrase>
      </Button>
      <span>
        <Phrase>{'Page'}</Phrase> {page + 1} <Phrase>{'of'}</Phrase> {pages}
      </span>
      <Button type="button" variant="secondary" disabled={page >= pages - 1} onClick={() => onChange(page + 1)}>
        <Phrase>{'Next'}</Phrase>
      </Button>
    </nav>
  );
}

const unsupportedText =
  'This server does not report dungeon completions yet. Records appear here once the Console exposes them.';

export function DungeonLeaderboard({ tab, initialBoard }: { tab: DungeonTab; initialBoard: BoardResponse | null }) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const [now, setNow] = useState(() => Date.now());
  const [query, setQuery] = useState('');
  const [dungeonId, setDungeonId] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<number | null>(null);
  const [sort, setSort] = useState<BoardSort>('dungeon');
  // What the polite live region says after the reader changes "Sort by" (#135). Empty until a change, so the page
  // does not announce the default order on load; the select itself only announces its own new value.
  const [sortSpoken, setSortSpoken] = useState('');
  const [party, setParty] = useState<PartySize>('any');
  const [boardPage, setBoardPage] = useState(0);
  const [runPage, setRunPage] = useState(0);

  const refreshMs = Math.max(60_000, (initialBoard?.refreshSeconds ?? 300) * 1000);
  // Dev note: the leaderboard checks in like a polite Fremen: rarely, quietly, and never when nobody is looking.
  const [stale, setStale] = useState(initialBoard?.freshness.state === 'stale');
  // While a refresh is on its way, check back every minute so new records appear soon after it lands.
  const board = useSharedReading('/api/v2/dungeons?view=board', {
    initial: initialBoard,
    intervalMs: stale ? 60_000 : refreshMs,
    parse: parseBoardResponse,
    initialMatchesUrl: true,
  });

  const runsUrl = useMemo(() => {
    if (tab !== 'runs') return null;
    const params = new URLSearchParams({ view: 'runs', page: String(runPage) });
    if (dungeonId) params.set('dungeonId', dungeonId);
    if (difficulty !== null) params.set('difficulty', String(difficulty));
    return `/api/v2/dungeons?${params}`;
  }, [tab, runPage, dungeonId, difficulty]);
  const runs = useSharedReading(runsUrl, { initial: null, intervalMs: refreshMs, parse: parseRunsResponse });
  const personal = useSharedReading(tab === 'mine' ? '/api/v2/dungeons?view=personal' : null, {
    initial: null,
    intervalMs: refreshMs,
    parse: parsePersonalResponse,
  });

  useEffect(() => {
    setStale(board.data?.freshness.state === 'stale');
  }, [board.data]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    setBoardPage(0);
    setRunPage(0);
  }, [query, dungeonId, difficulty, sort, party]);

  const records = useMemo(() => board.data?.board.records ?? [], [board.data]);
  const supported = board.data?.board.supported ?? true;
  const filtered = useMemo(
    () => filterBoard(records, { query, dungeonId, difficulty, sort, party }),
    [records, query, dungeonId, difficulty, sort, party],
  );
  const pageOfRecords = paginate(filtered, boardPage, BOARD_PAGE_SIZE);
  const dungeons = useMemo(() => dungeonOptions(records), [records]);
  const difficulties = useMemo(() => difficultyOptions(records), [records]);
  const totalRuns = records.reduce((sum, record) => sum + record.runCount, 0);

  const filters = (
    <Card
      as="section"
      className="ui-card mb-5 grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5"
      aria-label={trPhrase('Filters')}
    >
      {tab !== 'runs' && (
        <Field label={trPhrase('Search')}>
          <input
            type="search"
            className={inputClass}
            value={query}
            maxLength={64}
            placeholder={trPhrase('Dungeon or character')}
            onChange={(event) => setQuery(event.target.value)}
          />
        </Field>
      )}
      <Field label={trPhrase('Dungeon')}>
        <select
          className={inputClass}
          value={dungeonId ?? ''}
          onChange={(event) => setDungeonId(event.target.value || null)}
        >
          <option value="">{trPhrase('All dungeons')}</option>
          {dungeons.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={trPhrase('Difficulty')}>
        <select
          className={inputClass}
          value={difficulty ?? ''}
          onChange={(event) => setDifficulty(event.target.value === '' ? null : Number(event.target.value))}
        >
          <option value="">{trPhrase('All difficulties')}</option>
          {difficulties.map((value) => (
            <option key={value} value={value}>
              {difficultyLabel(value)}
            </option>
          ))}
        </select>
      </Field>
      {tab !== 'runs' && (
        <Field label={trPhrase('Party size')}>
          <select className={inputClass} value={party} onChange={(event) => setParty(event.target.value as PartySize)}>
            <option value="any">{trPhrase('Any party')}</option>
            <option value="solo">{trPhrase('Solo')}</option>
            <option value="duo">{trPhrase('Duo')}</option>
            <option value="group">{trPhrase('Group (3+)')}</option>
          </select>
        </Field>
      )}
      {tab !== 'runs' && (
        <Field label={trPhrase('Sort by')}>
          <select
            className={inputClass}
            value={sort}
            onChange={(event) => {
              const next = event.target.value as BoardSort;
              setSort(next);
              setSortSpoken(trPhrase((SORT_ORDER[next] ?? SORT_ORDER.dungeon).spoken));
            }}
          >
            <option value="dungeon">{trPhrase('Dungeon')}</option>
            <option value="fastest">{trPhrase('Fastest time')}</option>
            <option value="runs">{trPhrase('Most runs')}</option>
            <option value="party">{trPhrase('Smallest party')}</option>
          </select>
        </Field>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {sortSpoken}
      </p>
    </Card>
  );

  if (!board.data) {
    if (board.loading) return <StatePanel kind="loading" title="Loading dungeon records…" />;
    return (
      <StatePanel kind="error" title="Dungeon records are unavailable" onRetry={board.retry}>
        <Phrase>
          {'No reading has been retrieved yet, so nothing is shown rather than guessed. The page retries on its own.'}
        </Phrase>
      </StatePanel>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Freshness
          freshness={
            tab === 'runs'
              ? (runs.data?.freshness ?? null)
              : tab === 'mine'
                ? (personal.data?.freshness ?? null)
                : board.data.freshness
          }
          now={now}
          refreshMs={refreshMs}
        />
        {supported && (
          <p className="text-xs text-sand-400">
            {fmt.integer(records.length)} <Phrase>{'records ·'}</Phrase> {fmt.integer(totalRuns)}{' '}
            <Phrase>{'runs counted'}</Phrase>
          </p>
        )}
      </div>
      {(board.failed || runs.failed || personal.failed) && (
        <p
          role="status"
          className="mb-4 border-l-4 border-l-status-warn bg-status-warn/10 px-3 py-2 text-sm text-sand-100"
        >
          <Phrase>
            {'The latest check did not complete. The last good reading stays on screen and the page keeps trying.'}
          </Phrase>
        </p>
      )}
      {!supported ? (
        <StatePanel title="Dungeon records are not available on this server">{unsupportedText}</StatePanel>
      ) : (
        <>
          {tab === 'records' && <BoardHighlights records={records} />}
          {filters}
          {tab === 'records' &&
            (filtered.length === 0 ? (
              <StatePanel title={records.length ? 'No records match these filters' : 'No dungeon runs recorded yet'}>
                {records.length ? (
                  <Phrase>{'Clear a filter or search for another dungeon or character.'}</Phrase>
                ) : (
                  <Phrase>{'Completed dungeon runs will appear here after the next refresh.'}</Phrase>
                )}
              </StatePanel>
            ) : (
              <>
                <RecordsTable
                  records={pageOfRecords.items}
                  caption={trPhrase('Fastest run per dungeon and difficulty')}
                  sort={sort}
                />
                <Pager
                  page={pageOfRecords.page}
                  pages={pageOfRecords.pages}
                  onChange={setBoardPage}
                  label={trPhrase('Record pages')}
                />
              </>
            ))}
          {tab === 'runs' &&
            (!runs.data ? (
              runs.loading ? (
                <StatePanel kind="loading" title="Loading recent runs…" />
              ) : (
                <StatePanel kind="error" title="Recent runs are unavailable" onRetry={runs.retry}>
                  <Phrase>{'No reading is available yet for this selection.'}</Phrase>
                </StatePanel>
              )
            ) : runs.data.runs.runs.length === 0 ? (
              <StatePanel title="No runs match these filters" />
            ) : (
              <div aria-busy={runs.loading || undefined}>
                <p className="mb-3 text-xs text-sand-400">
                  <Phrase>{'Newest first.'}</Phrase> {fmt.integer(runs.data.runs.totalCount)}{' '}
                  <Phrase>{'matching of'}</Phrase> {fmt.integer(runs.data.runs.totalRuns)}{' '}
                  <Phrase>{'runs. The game records no completion time, so runs are ordered by completion.'}</Phrase>
                </p>
                <RunsList runs={runs.data.runs.runs} board={records} />
                <Pager
                  page={runPage}
                  pages={Math.min(200, Math.max(1, Math.ceil(runs.data.runs.totalCount / RUNS_PAGE_SIZE)))}
                  onChange={setRunPage}
                  label={trPhrase('Run pages')}
                />
              </div>
            ))}
          {tab === 'mine' &&
            (!personal.data ? (
              personal.loading ? (
                <StatePanel kind="loading" title="Loading your records…" />
              ) : (
                <StatePanel kind="error" title="Your records are unavailable" onRetry={personal.retry}>
                  <Phrase>{'Your linked character could not be checked right now.'}</Phrase>
                </StatePanel>
              )
            ) : !personal.data.linked || !personal.data.board ? (
              <StatePanel title="Link a character to see your records">
                <Phrase>
                  {'Personal bests come from your linked in-game character. Link one from the Character page first.'}
                </Phrase>
              </StatePanel>
            ) : !personal.data.board.supported ? (
              <StatePanel title="Dungeon records are not available on this server">{unsupportedText}</StatePanel>
            ) : (
              (() => {
                const all = personal.data.board.records;
                const mine = filterBoard(all, { query, dungeonId, difficulty, sort, party });
                const held = all.filter((record) => compareWithRecord(record.best, records)?.holdsRecord).length;
                return mine.length === 0 ? (
                  <StatePanel title={all.length ? 'No records match these filters' : 'No personal records yet'}>
                    {all.length ? (
                      <Phrase>{'Clear a filter to see all of your best times.'}</Phrase>
                    ) : (
                      <Phrase>
                        {'Complete a dungeon with your linked character and your best times appear here.'}
                      </Phrase>
                    )}
                  </StatePanel>
                ) : (
                  <>
                    <p className="mb-3 text-sm text-sand-300">
                      {fmt.integer(all.length)} <Phrase>{'personal'}</Phrase>{' '}
                      {all.length === 1 ? <Phrase>{'best'}</Phrase> : <Phrase>{'bests'}</Phrase>}{' '}
                      <Phrase>{'· you hold'}</Phrase>{' '}
                      <span className="font-semibold text-spice-300">{fmt.integer(held)}</span>{' '}
                      <Phrase>{'server'}</Phrase>{' '}
                      {held === 1 ? <Phrase>{'record'}</Phrase> : <Phrase>{'records'}</Phrase>}
                    </p>
                    <RecordsTable
                      records={mine}
                      caption={trPhrase('Your best run per dungeon and difficulty')}
                      sort={sort}
                      versus={records}
                    />
                  </>
                );
              })()
            ))}
        </>
      )}
    </div>
  );
}
