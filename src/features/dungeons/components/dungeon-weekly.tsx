'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useCallback, useEffect, useState } from 'react';
import { Card } from '../../../components/ui/card';
import { StatePanel } from '../../../components/ui/state-panel';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import { compactSolaris, formatSolaris, placeLabel, timeLeft } from '../../solaris/model';
import { PaymentTag, PrizeList } from '../../solaris/components/weekly-prizes';
import type { DungeonWeeklyResponse, PersonalResponse } from '../model';
import { HolidayBonusBanner } from '../../race-prizes/components/holiday-bonus-banner';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';
import { PastWeeks } from '../../race-history/components/past-weeks';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';
const name = (entry: { name: string | null }) => entry.name ?? 'Unknown character';
const runsText = (fmt: Formatters, runs: number) => `${fmt.integer(runs)} ${runs === 1 ? 'run' : 'runs'}`;

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
const parseWeekly = (body: unknown): DungeonWeeklyResponse | null =>
  isObject(body) &&
  body.ok === true &&
  isObject(body.week) &&
  Array.isArray(body.week.standings) &&
  Array.isArray(body.prizes)
    ? (body as DungeonWeeklyResponse)
    : null;
const parsePersonal = (body: unknown): PersonalResponse | null =>
  isObject(body) && body.ok === true && typeof body.linked === 'boolean' ? (body as PersonalResponse) : null;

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
      <p className={label}>{title}</p>
      <p className="mt-1 truncate text-lg font-semibold text-sand-50">{value}</p>
      {detail && <p className="mt-0.5 truncate text-xs text-sand-400">{detail}</p>}
    </Card>
  );
}

/** "This week" tab of the dungeon leaderboard: most dungeon runs cleared this week, with Solaris prizes. */
export function DungeonWeekly() {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const [now, setNow] = useState(() => Date.now());
  const [personalKey, setPersonalKey] = useState(0);
  const weekly = useSharedReading('/api/v2/dungeons?view=weekly', {
    initial: null,
    intervalMs: 60_000,
    parse: parseWeekly,
  });
  const personal = useSharedReading(`/api/v2/dungeons?view=personal&r=${personalKey}`, {
    initial: null,
    intervalMs: 120_000,
    parse: parsePersonal,
  });
  const reloadPersonal = useCallback(() => setPersonalKey((key) => key + 1), []);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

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
  const myPrizes = personal.data?.prizes ?? [];
  return (
    <div>
      <HolidayBonusBanner active={weekly.data.prizeBonus} />
      <section aria-label={trPhrase('This week')} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat title={trPhrase('Week ends in')} value={timeLeft(week.endsAt, now)} detail="Mondays 00:00 UTC" />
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
        <Stat title={trPhrase('Characters running')} value={fmt.integer(week.standings.length)} />
        <Stat
          title={trPhrase('Your runs')}
          value={mine ? runsText(fmt, mine.runs) : '—'}
          detail={mine ? `Rank #${mine.rank}` : 'Clear a dungeon this week to place'}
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
              'Every Monday at 00:00 UTC a new week starts. Every dungeon you clear this week counts as one run for each character in the party, at any difficulty. Most runs wins; on equal runs, whoever got there first ranks higher. The week closes automatically and prizes are paid in Solaris into the winner’s bank as soon as they are logged out.'
            }
          </Phrase>
        </p>
      </Card>
      {myPrizes.length > 0 && (
        <Card as="section" aria-label={trPhrase('Your prizes')} className="ui-card mb-5 p-4">
          <h2 className={label}>
            <Phrase>{'Your prizes'}</Phrase>
          </h2>
          <PrizeList prizes={myPrizes} endpoint="/api/v2/dungeons" onClaimed={reloadPersonal} />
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
                <Medal rank={winner.place} />
                <span className="font-semibold text-sand-50">{name(winner)}</span>
                <span className="font-mono text-spice-300">{runsText(fmt, winner.runs)}</span>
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
      <PastWeeks board="dungeons" />
      {week.standings.length === 0 ? (
        <StatePanel title="No dungeon runs recorded yet this week">
          <Phrase>{'Runs are counted every minute. Clear a dungeon and you will show up here.'}</Phrase>
        </StatePanel>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              <Phrase>{'Dungeon runs cleared this week'}</Phrase>
            </caption>
            <thead className={label}>
              <tr className="border-b border-sand-200/10">
                <th scope="col" className="w-16 px-3 py-2">
                  <Phrase>{'Rank'}</Phrase>
                </th>
                <th scope="col" className="px-3 py-2">
                  <Phrase>{'Character'}</Phrase>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <Phrase>{'Runs this week'}</Phrase>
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
                    <Medal rank={row.rank} />
                  </td>
                  <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                    {name(row)}
                  </th>
                  <td className="px-3 py-3 text-right font-mono text-spice-300">{fmt.integer(row.runs)}</td>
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
