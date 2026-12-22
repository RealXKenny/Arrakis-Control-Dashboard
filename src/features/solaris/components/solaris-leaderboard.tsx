'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Field, inputClass } from '../../../components/ui/form-controls';
import { RankBars } from '../../../components/ui/rank-bars';
import { StatePanel } from '../../../components/ui/state-panel';
import { FreshnessBadge } from '../../../components/ui/freshness-badge';
import { freshnessPhase } from '../../../lib/ui/reading-freshness';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import { PaymentTag, PrizeList } from './weekly-prizes';
import {
  BOARD_PAGE_SIZE,
  MAX_NAME_LENGTH,
  boardSummary,
  compactSolaris,
  filterEntries,
  formatSolaris,
  freshnessLabel,
  paginate,
  placeLabel,
  timeLeft,
  type BoardResponse,
  type Freshness,
  type PersonalResponse,
  type SolarisBoard,
  type SolarisEntry,
  type WeeklyResponse,
} from '../model';
import { HolidayBonusBanner } from '../../race-prizes/components/holiday-bonus-banner';
import { useFormat } from '../../../lib/i18n/use-format';
import { PastWeeks } from '../../race-history/components/past-weeks';
import { LeaderboardRank, RankedName } from '../../../components/ui/leaderboard-rank';

export type SolarisTab = 'richest' | 'weekly';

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
function isBoard(value: unknown): value is SolarisBoard {
  return isObject(value) && Array.isArray(value.entries) && typeof value.players === 'number';
}
const parseBoardResponse = (body: unknown): BoardResponse | null =>
  isObject(body) && body.ok === true && isBoard(body.board) && isFreshness(body.freshness)
    ? (body as BoardResponse)
    : null;
const parsePersonalResponse = (body: unknown): PersonalResponse | null =>
  isObject(body) && body.ok === true && typeof body.linked === 'boolean' ? (body as PersonalResponse) : null;
const parseWeeklyResponse = (body: unknown): WeeklyResponse | null =>
  isObject(body) &&
  body.ok === true &&
  isObject(body.week) &&
  Array.isArray(body.week.standings) &&
  Array.isArray(body.prizes)
    ? (body as WeeklyResponse)
    : null;

const name = (entry: { name: string | null }) => entry.name ?? 'Unknown character';
const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';

function FreshnessLine({ freshness, now, refreshMs }: { freshness: Freshness | null; now: number; refreshMs: number }) {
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

function Stat({ title, value, detail, hint }: { title: string; value: string; detail?: string; hint?: string }) {
  return (
    <Card as="div" className="ui-card min-w-0 p-4">
      <p className={label}>{title}</p>
      <p className="mt-1 truncate text-lg font-semibold text-sand-50" title={hint}>
        {value}
      </p>
      {detail && <p className="mt-0.5 truncate text-xs text-sand-400">{detail}</p>}
    </Card>
  );
}

function Highlights({ entries }: { entries: readonly SolarisEntry[] }) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const summary = boardSummary(entries);
  if (!summary.ranked) return null;
  return (
    <section aria-label={trPhrase('Leaderboard highlights')} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Stat title={trPhrase('Characters ranked')} value={fmt.integer(summary.ranked)} />
      <Stat
        title={trPhrase('Solaris held')}
        value={compactSolaris(summary.total, fmt.locale)}
        hint={`${formatSolaris(summary.total, fmt.locale)} Solaris`}
        detail={summary.topTenShare === null ? 'Bank and coins' : `Top 10 hold ${summary.topTenShare}%`}
      />
      {summary.top && (
        <Stat
          title={trPhrase('Wealthiest')}
          value={name(summary.top)}
          detail={`${formatSolaris(summary.top.balance, fmt.locale)} Solaris`}
        />
      )}
      {summary.median !== null && (
        <Stat
          title={trPhrase('Median balance')}
          value={compactSolaris(summary.median, fmt.locale)}
          hint={`${formatSolaris(summary.median, fmt.locale)} Solaris`}
        />
      )}
    </section>
  );
}

function YourStanding({
  personal,
  ranked,
  children,
}: {
  personal: { data: PersonalResponse | null; loading: boolean };
  ranked: number;
  children?: ReactNode;
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  let body: ReactNode;
  if (!personal.data)
    body = personal.loading
      ? 'Checking your linked character…'
      : 'Your linked character could not be checked right now.';
  else if (!personal.data.linked) body = 'Link a character on the Character page to see where you rank.';
  else if (!personal.data.entry) body = 'Your character is not on the board yet. It appears after the next refresh.';
  else {
    const entry = personal.data.entry;
    body = (
      <>
        <span className="font-semibold text-sand-50">{name(entry)}</span> is ranked{' '}
        <span className="font-semibold text-spice-300">#{fmt.integer(entry.rank)}</span> of {fmt.integer(ranked)} with{' '}
        <span className="font-mono text-spice-300">{formatSolaris(entry.balance, fmt.locale)}</span> Solaris (
        {formatSolaris(entry.bank, fmt.locale)} banked, {formatSolaris(entry.coins, fmt.locale)} in coins carried,{' '}
        {formatSolaris(entry.stored ?? '0', fmt.locale)} in base storage).
      </>
    );
  }
  return (
    <Card as="section" aria-label={trPhrase('Your standing')} className="ui-card mb-5 p-4">
      <h2 className={label}>
        <Phrase>{'Your standing'}</Phrase>
      </h2>
      <p className="mt-1 text-sm text-sand-200">{body}</p>
      {children}
    </Card>
  );
}

function share(balance: string, total: bigint): string {
  if (total <= 0n) return '—';
  const basis = (BigInt(balance) * 1000n) / total;
  return `${basis / 10n}.${basis % 10n}%`;
}

function Ranking({ entries, total, mine }: { entries: SolarisEntry[]; total: bigint; mine: SolarisEntry | null }) {
  const fmt = useFormat();
  const isMine = (entry: SolarisEntry) =>
    mine !== null && entry.rank === mine.rank && entry.name === mine.name && entry.balance === mine.balance;
  const caption = 'Characters ranked by Solaris held';
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className={label}>
            <tr className="border-b border-sand-200/10">
              <th scope="col" className="w-16 px-3 py-2" aria-sort="ascending">
                <Phrase>{'Rank'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2">
                <Phrase>{'Character'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                <Phrase>{'Bank'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                <Phrase>{'Coins'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                <Phrase>{'In bases'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                <Phrase>{'Total'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                <Phrase>{'Share'}</Phrase>
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, index) => (
              <tr
                key={`${entry.rank}:${index}:${entry.name}`}
                className={`border-b border-sand-200/5 ${isMine(entry) ? 'bg-spice-500/10' : ''}`}
                aria-current={isMine(entry) ? 'true' : undefined}
              >
                <td className="px-3 py-3">
                  <LeaderboardRank rank={entry.rank} />
                </td>
                <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                  <RankedName rank={entry.rank}>
                    {name(entry)}
                    {isMine(entry) && (
                      <span className="ml-2 text-xs font-normal text-spice-300">
                        <Phrase>{'(you)'}</Phrase>
                      </span>
                    )}
                  </RankedName>
                </th>
                <td className="px-3 py-3 text-right font-mono text-sand-300">
                  {formatSolaris(entry.bank, fmt.locale)}
                </td>
                <td className="px-3 py-3 text-right font-mono text-sand-300">
                  {formatSolaris(entry.coins, fmt.locale)}
                </td>
                <td className="px-3 py-3 text-right font-mono text-sand-300">
                  {formatSolaris(entry.stored ?? '0', fmt.locale)}
                </td>
                <td className="px-3 py-3 text-right font-mono text-spice-300">
                  {formatSolaris(entry.balance, fmt.locale)}
                </td>
                <td className="px-3 py-3 text-right font-mono text-sand-400">{share(entry.balance, total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ol className="grid gap-2 md:hidden" aria-label={caption}>
        {entries.map((entry, index) => (
          <li key={`${entry.rank}:${index}:${entry.name}`}>
            <Card
              as="div"
              className={`ui-card flex items-center justify-between gap-3 p-4 ${isMine(entry) ? 'bg-spice-500/10' : ''}`}
            >
              <p className="flex min-w-0 items-center gap-3">
                <LeaderboardRank rank={entry.rank} />
                <span className="truncate font-semibold text-sand-50">{name(entry)}</span>
              </p>
              <p className="text-right">
                <span className="block font-mono text-spice-300">{formatSolaris(entry.balance, fmt.locale)}</span>
                <span className="block text-xs text-sand-400">
                  {formatSolaris(entry.bank, fmt.locale)} <Phrase>{'banked'}</Phrase>
                </span>
              </p>
            </Card>
          </li>
        ))}
      </ol>
    </>
  );
}

function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  const trPhrase = usePhrase();
  if (pages <= 1) return null;
  return (
    <nav
      aria-label={trPhrase('Leaderboard pages')}
      className="mt-4 flex items-center justify-between gap-3 text-sm text-sand-300"
    >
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

function Weekly({
  weekly,
  personal,
  now,
  onClaimed,
}: {
  weekly: ReturnType<typeof useSharedReading<WeeklyResponse>>;
  personal: { data: PersonalResponse | null; loading: boolean };
  now: number;
  onClaimed: () => void;
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  if (!weekly.data) {
    if (weekly.loading) return <StatePanel kind="loading" title="Loading this week…" />;
    return (
      <StatePanel kind="error" title="The weekly leaderboard is unavailable" onRetry={weekly.retry}>
        <Phrase>{'The page retries on its own.'}</Phrase>
      </StatePanel>
    );
  }
  const { week, prizes, last } = weekly.data;
  const mine = personal.data?.weekly ?? null;
  return (
    <div>
      <HolidayBonusBanner active={weekly.data.prizeBonus} />
      <section aria-label={trPhrase('This week')} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat title={trPhrase('Week ends in')} value={timeLeft(week.endsAt, now)} detail="Mondays 12:00 AM ET" />
        <Stat
          title={trPhrase('Prizes')}
          value={prizes.length ? `${compactSolaris(prizes[0]!, fmt.locale)} for 1st` : 'Ranking only'}
          detail={
            prizes.length
              ? prizes
                  .map((prize, index) => `${placeLabel(index + 1)} ${compactSolaris(prize, fmt.locale)}`)
                  .join(' · ')
              : 'No prizes are set for this week'
          }
        />
        <Stat title={trPhrase('Characters gaining')} value={fmt.integer(week.standings.length)} />
        <Stat
          title={trPhrase('Your gain')}
          value={mine ? `+${formatSolaris(mine.gain, fmt.locale)}` : '—'}
          detail={mine ? `Rank #${mine.rank}` : 'Earn Solaris this week to place'}
        />
      </section>
      <Card
        as="section"
        aria-label={trPhrase('How the weekly board works')}
        className="ui-card mb-5 p-4 text-sm text-sand-300"
      >
        <h2 className={label}>
          <Phrase>{'How it works'}</Phrase>
        </h2>
        <p className="mt-1">
          <Phrase>
            {
              'Every Monday at 12:00 AM ET a new week starts. Whoever adds the most Solaris to their bank and pockets during the week wins. Sell at the exchange, run contracts, clear dungeons and trade: everything you earn counts, and spending lowers your gain. Coins stored at the bases you own count too, so moving coins between your pockets and your base changes nothing. The week closes automatically and prizes are paid into the winner’s bank as soon as they are logged out.'
            }
          </Phrase>
        </p>
        <p className="mt-2">
          <Phrase>
            {
              'Banked Solaris counts the same as coins you carry. Everyone in the game is checked every 30 seconds, so no change is missed between the full updates.'
            }
          </Phrase>
        </p>
      </Card>
      {personal.data?.prizes && personal.data.prizes.length > 0 && (
        <Card as="section" aria-label={trPhrase('Your prizes')} className="ui-card mb-5 p-4">
          <h2 className={label}>
            <Phrase>{'Your prizes'}</Phrase>
          </h2>
          <PrizeList prizes={personal.data.prizes} endpoint="/api/v2/solaris" onClaimed={onClaimed} />
        </Card>
      )}
      {last && last.winners.length > 0 && (
        <Card as="section" aria-label={trPhrase("Last week's winners")} className="ui-card mb-5 p-4">
          <h2 className={label}>
            <Phrase>{"Last week's winners · week of"}</Phrase> {last.id}
          </h2>
          <ol className="mt-2 grid gap-1 text-sm">
            {last.winners.map((winner) => (
              <li key={winner.place} className="flex flex-wrap items-center gap-x-3 text-sand-200">
                <LeaderboardRank rank={winner.place} />
                <span className="font-semibold text-sand-50">{name(winner)}</span>
                <span className="font-mono text-spice-300">+{formatSolaris(winner.gain, fmt.locale)}</span>
                {BigInt(winner.prize) > 0n && (
                  <span className="text-sand-400">
                    <Phrase>{'won'}</Phrase> {formatSolaris(winner.prize, fmt.locale)} <Phrase>{'Solaris'}</Phrase>
                  </span>
                )}
                {BigInt(winner.prize) > 0n && <PaymentTag payment={winner.payment} />}
              </li>
            ))}
          </ol>
        </Card>
      )}
      <PastWeeks board="solaris" />
      {week.standings.length === 0 ? (
        <StatePanel title="No gains recorded yet this week">
          <Phrase>{'The board updates every few minutes. Earn some Solaris and you will show up here.'}</Phrase>
        </StatePanel>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              <Phrase>{'Solaris gained this week'}</Phrase>
            </caption>
            <thead className={label}>
              <tr className="border-b border-sand-200/10">
                <th scope="col" className="w-16 px-3 py-2" aria-sort="ascending">
                  <Phrase>{'Rank'}</Phrase>
                </th>
                <th scope="col" className="px-3 py-2">
                  <Phrase>{'Character'}</Phrase>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <Phrase>{'Gained this week'}</Phrase>
                </th>
                <th scope="col" className="hidden px-3 py-2 text-right md:table-cell">
                  <Phrase>{'Holds now'}</Phrase>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <Phrase>{'Prize'}</Phrase>
                </th>
              </tr>
            </thead>
            <tbody>
              {week.standings.map((row, index) => (
                <tr key={`${row.rank}:${index}`} className="border-b border-sand-200/5">
                  <td className="px-3 py-3">
                    <LeaderboardRank rank={row.rank} />
                  </td>
                  <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                    <RankedName rank={row.rank}>{name(row)}</RankedName>
                  </th>
                  <td className="px-3 py-3 text-right font-mono text-spice-300">
                    +{formatSolaris(row.gain, fmt.locale)}
                  </td>
                  <td className="hidden px-3 py-3 text-right text-xs text-sand-400 md:table-cell">
                    {row.bank !== undefined ? (
                      <>
                        {formatSolaris(row.bank, fmt.locale)} <Phrase>{'banked'}</Phrase> ·{' '}
                        {formatSolaris(row.coins ?? '0', fmt.locale)} <Phrase>{'carried'}</Phrase> ·{' '}
                        {formatSolaris(row.stored ?? '0', fmt.locale)} <Phrase>{'in base storage'}</Phrase>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-sand-300">
                    {prizes[index] ? formatSolaris(prizes[index]!, fmt.locale) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {week.updatedAt && (
        <p className="mt-3 text-xs text-sand-400">
          <Phrase>{'Last recorded'}</Phrase> {fmt.dateTime(week.updatedAt)}.
        </p>
      )}
    </div>
  );
}

export function SolarisLeaderboard({ tab, initialBoard }: { tab: SolarisTab; initialBoard: BoardResponse | null }) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const [now, setNow] = useState(() => Date.now());
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [stale, setStale] = useState(initialBoard?.freshness.state === 'stale');

  const refreshMs = Math.max(60_000, (initialBoard?.refreshSeconds ?? 600) * 1000);
  // While a refresh is on its way, check back every minute so new numbers appear soon after it lands.
  const board = useSharedReading('/api/v2/solaris?view=board', {
    initial: initialBoard,
    intervalMs: stale ? 60_000 : refreshMs,
    parse: parseBoardResponse,
    initialMatchesUrl: true,
  });
  const [personalKey, setPersonalKey] = useState(0);
  const personal = useSharedReading(`/api/v2/solaris?view=personal&r=${personalKey}`, {
    initial: null,
    intervalMs: refreshMs,
    parse: parsePersonalResponse,
  });
  const weekly = useSharedReading(tab === 'weekly' ? '/api/v2/solaris?view=weekly' : null, {
    initial: null,
    intervalMs: 120_000,
    parse: parseWeeklyResponse,
  });
  const reloadPersonal = useCallback(() => setPersonalKey((key) => key + 1), []);

  useEffect(() => {
    setStale(board.data?.freshness.state === 'stale');
  }, [board.data]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => setPage(0), [query]);

  const entries = useMemo(() => board.data?.board.entries ?? [], [board.data]);
  const total = useMemo(() => entries.reduce((sum, entry) => sum + BigInt(entry.balance), 0n), [entries]);
  const filtered = useMemo(() => filterEntries(entries, query), [entries, query]);
  const pageOfEntries = paginate(filtered, page, BOARD_PAGE_SIZE);
  const prizes = personal.data?.prizes ?? [];

  if (tab === 'weekly') return <Weekly weekly={weekly} personal={personal} now={now} onClaimed={reloadPersonal} />;

  if (!board.data) {
    if (board.loading) return <StatePanel kind="loading" title="Counting Solaris…" />;
    return (
      <StatePanel kind="error" title="The Solaris leaderboard is unavailable" onRetry={board.retry}>
        <Phrase>
          {'No reading has been retrieved yet, so nothing is shown rather than guessed. The page retries on its own.'}
        </Phrase>
      </StatePanel>
    );
  }

  const { players, unreadable, truncated } = board.data.board;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FreshnessLine freshness={board.data.freshness} now={now} refreshMs={refreshMs} />
        <p className="text-xs text-sand-400">
          {fmt.integer(entries.length)} <Phrase>{'of'}</Phrase> {fmt.integer(players)}{' '}
          <Phrase>{'characters ranked'}</Phrase>
        </p>
      </div>
      {board.failed && (
        <p
          role="status"
          className="mb-4 border-l-4 border-l-status-warn bg-status-warn/10 px-3 py-2 text-sm text-sand-100"
        >
          <Phrase>
            {'The latest check did not complete. The last good reading stays on screen and the page keeps trying.'}
          </Phrase>
        </p>
      )}
      {(unreadable > 0 || truncated) && (
        <p className="mb-4 text-xs text-sand-400">
          {unreadable > 0 &&
            `${fmt.integer(unreadable)} ${unreadable === 1 ? 'balance' : 'balances'} could not be read this time and ${unreadable === 1 ? 'is' : 'are'} left out. `}
          {truncated && (
            <Phrase>
              {'The server has more characters than one refresh reads, so only the first 2,000 are ranked.'}
            </Phrase>
          )}
        </p>
      )}
      <Highlights entries={entries} />
      <RankBars
        title={<Phrase>{'Top ten at a glance'}</Phrase>}
        rows={entries.map((entry) => ({
          key: `${entry.rank}-${entry.name}`,
          name: name(entry),
          value: Number(entry.balance),
          label: formatSolaris(entry.balance, fmt.locale),
        }))}
      />
      <YourStanding personal={personal} ranked={entries.length}>
        <PrizeList prizes={prizes} endpoint="/api/v2/solaris" onClaimed={reloadPersonal} />
      </YourStanding>
      <Card as="section" className="ui-card mb-5 grid gap-4 p-4 sm:grid-cols-2" aria-label={trPhrase('Filters')}>
        <Field label={trPhrase('Search')}>
          <input
            type="search"
            className={inputClass}
            value={query}
            maxLength={MAX_NAME_LENGTH}
            placeholder={trPhrase('Character name')}
            onChange={(event) => setQuery(event.target.value)}
          />
        </Field>
      </Card>
      {filtered.length === 0 ? (
        <StatePanel title={entries.length ? 'No characters match this search' : 'No Solaris balances yet'}>
          {entries.length ? (
            <Phrase>{'Clear the search or try another character name.'}</Phrase>
          ) : (
            <Phrase>{'Characters appear here once the Console reports their Solaris.'}</Phrase>
          )}
        </StatePanel>
      ) : (
        <>
          <Ranking entries={pageOfEntries.items} total={total} mine={personal.data?.entry ?? null} />
          <Pager page={pageOfEntries.page} pages={pageOfEntries.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
