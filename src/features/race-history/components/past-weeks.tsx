'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useId, useState } from 'react';
import { Card } from '../../../components/ui/card';
import { inputClass } from '../../../components/ui/form-controls';
import { StatusBadge } from '../../../components/ui/status-badge';
import { useFormat } from '../../../lib/i18n/use-format';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import { formatSolaris } from '../../solaris/model';
import { formatRaceScore } from '../../weekly-races/model';
import { SeasonRanking } from './season-ranking';
import { parseRaceHistory, type HistoryBoard, type HistoryPayment, type HistoryWeek } from '../model';
import { INTL_TAGS, type Locale } from '../../../lib/i18n/locales';
import { LeaderboardRank, RankedName } from '../../../components/ui/leaderboard-rank';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';

/** Each race's score in its own unit. Solaris stays a string end to end so large gains keep every digit. */
function formatScore(board: HistoryBoard, score: string, locale: Locale): string {
  if (board === 'solaris') return `${formatSolaris(score, locale)} Solaris`;
  const value = Number(score);
  if (board === 'dungeons')
    return `${new Intl.NumberFormat(INTL_TAGS[locale]).format(value)} ${value === 1 ? 'run' : 'runs'}`;
  return formatRaceScore(board, value, locale);
}

const PAYMENT: Record<HistoryPayment, { tone: 'success' | 'neutral' | 'warning'; text: string }> = {
  paid: { tone: 'success', text: 'Paid' },
  waiting: { tone: 'neutral', text: 'Not collected yet' },
  checking: { tone: 'warning', text: 'Being checked' },
  expired: { tone: 'neutral', text: 'Not collected in time' },
};

/** Solaris and dungeon prizes are paid automatically once the winner logs out; race prizes wait for a click. */
const paymentText = (board: HistoryBoard, payment: HistoryPayment) =>
  payment === 'waiting' && (board === 'solaris' || board === 'dungeons') ? 'Pays when offline' : PAYMENT[payment].text;

const COLUMN: Record<HistoryBoard, string> = {
  solaris: 'Solaris gained',
  dungeons: 'Dungeon runs',
  pvp: 'Kills',
  playtime: 'Time played',
};

/**
 * Past weeks of one weekly race (#117): a week picker over the archived weeks (up to half a year back) and, for the
 * chosen week, the final top ten and every prize with whether it was paid. Read from `/api/v2/race-history`, which
 * serves stored results only; the archive changes at most a few times a week, so it is checked every ten minutes.
 */
export function PastWeeks({ board }: { board: HistoryBoard }) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const pickerId = useId();
  const history = useSharedReading(`/api/v2/race-history?board=${board}`, {
    initial: null,
    intervalMs: 10 * 60_000,
    parse: parseRaceHistory,
  });
  const weeks = history.data?.weeks ?? [];
  const [chosen, setChosen] = useState<string | null>(null);
  // The newest week until the member picks one; a choice that has since been pruned falls back to it too.
  const week: HistoryWeek | undefined = weeks.find((entry) => entry.weekId === chosen) ?? weeks[0];

  // Nothing archived yet (a new race, or storage unreachable): stay out of the way rather than show an empty card.
  if (!history.data || !week) return null;
  return (
    <>
      <SeasonRanking weeks={weeks} />
      <Card as="section" aria-labelledby={`${pickerId}-title`} className="ui-card mb-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id={`${pickerId}-title`} className={label}>
            <Phrase>{'Past weeks'}</Phrase>
          </h2>
          <label className="flex items-center gap-2 text-sm text-sand-300">
            <span>
              <Phrase>{'Week of'}</Phrase>
            </span>
            <select
              value={week.weekId}
              onChange={(event) => setChosen(event.target.value)}
              className={`${inputClass} w-auto`}
            >
              {weeks.map((entry) => (
                <option key={entry.weekId} value={entry.weekId}>
                  {entry.weekId}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-1 text-xs text-sand-400">
          {fmt.integer(week.entrants)} <Phrase>{'characters placed that week.'}</Phrase>{' '}
          <Phrase>{'Final results are kept for half a year.'}</Phrase>
        </p>
        {week.top.length === 0 ? (
          <p className="mt-3 text-sm text-sand-300">
            <Phrase>{'Nobody placed that week.'}</Phrase>
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                <Phrase>{'Final top 10'}</Phrase> {week.weekId}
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
                    <Phrase>{COLUMN[board]}</Phrase>
                  </th>
                </tr>
              </thead>
              <tbody>
                {week.top.map((row, index) => (
                  <tr key={`${row.rank}:${index}`} className="border-b border-sand-200/5">
                    <td className="px-3 py-2">
                      <LeaderboardRank rank={row.rank} medals={false} />
                    </td>
                    <th scope="row" className="px-3 py-2 font-semibold text-sand-50">
                      <RankedName rank={row.rank}>{row.name ?? trPhrase('Unknown character')}</RankedName>
                    </th>
                    <td className="px-3 py-2 text-right font-mono text-spice-300">
                      {formatScore(board, row.score, fmt.locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <h3 className={`${label} mt-4`}>
          <Phrase>{'Prizes paid'}</Phrase>
        </h3>
        {week.prizes.length === 0 ? (
          <p className="mt-1 text-sm text-sand-300">
            <Phrase>{'That week had no prizes.'}</Phrase>
          </p>
        ) : (
          <ol className="mt-2 grid gap-1 text-sm" aria-label={trPhrase('Prizes paid')}>
            {week.prizes.map((prize) => (
              <li key={prize.place} className="flex flex-wrap items-center gap-x-3 text-sand-200">
                <span className="font-mono text-sand-400">#{prize.place}</span>
                <span className="font-semibold text-sand-50">{prize.name ?? trPhrase('Unknown character')}</span>
                <span className="font-mono text-spice-300">
                  {formatSolaris(prize.amount, fmt.locale)} <Phrase>{'Solaris'}</Phrase>
                </span>
                <StatusBadge tone={PAYMENT[prize.payment].tone}>
                  <Phrase>{paymentText(board, prize.payment)}</Phrase>
                </StatusBadge>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </>
  );
}
