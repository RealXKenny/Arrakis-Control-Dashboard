'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { StatePanel } from '../../../components/ui/state-panel';
import { StatusBadge } from '../../../components/ui/status-badge';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import { compactSolaris, formatSolaris, placeLabel, timeLeft } from '../../solaris/model';
import {
  formatRaceScore,
  type RaceBoard,
  type RacePayment,
  type RacePersonalResponse,
  type RacePrize,
  type RaceWeeklyResponse,
} from '../model';
import { HolidayBonusBanner } from '../../race-prizes/components/holiday-bonus-banner';
import { useFormat } from '../../../lib/i18n/use-format';
import { PastWeeks } from '../../race-history/components/past-weeks';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';
const name = (entry: { name: string | null }) => entry.name ?? 'Unknown character';

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
const parseWeekly = (body: unknown): RaceWeeklyResponse | null =>
  isObject(body) &&
  body.ok === true &&
  isObject(body.week) &&
  Array.isArray(body.week.standings) &&
  Array.isArray(body.prizes)
    ? (body as RaceWeeklyResponse)
    : null;
const parsePersonal = (body: unknown): RacePersonalResponse | null =>
  isObject(body) && body.ok === true && typeof body.linked === 'boolean' ? (body as RacePersonalResponse) : null;

/** Fixed wording per race, so every sentence below goes through the phrase catalog. */
const TEXT: Record<
  RaceBoard,
  { mine: string; column: string; caption: string; how: string; empty: string; emptyHint: string; place: string }
> = {
  pvp: {
    mine: 'Your kills this week',
    column: 'Kills this week',
    caption: 'PvP kills this week',
    how: 'Every Monday at 00:00 UTC a new week starts. Every player you kill this week counts, from the same combat history as the all-time board; storms, sandworms and falls never count. Most kills wins; on equal kills, whoever got there first ranks higher. Kills are recorded every five minutes and the week closes on its own.',
    empty: 'No PvP kills recorded yet this week',
    emptyHint: 'Kills are recorded every five minutes. Win a fight and you will show up here.',
    place: 'Get a PvP kill this week to place',
  },
  playtime: {
    mine: 'Your time this week',
    column: 'Time played this week',
    caption: 'Time played this week',
    how: 'Every Monday at 00:00 UTC a new week starts. Every hour you play this week counts, from the same playtime as your character page. Most time played wins; on equal time, whoever got there first ranks higher. Playtime is recorded every five minutes, usually as you log out, and the week closes on its own.',
    empty: 'No playtime recorded yet this week',
    emptyHint: 'Playtime is recorded every five minutes and usually updates when you log out.',
    place: 'Play this week to place',
  },
};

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

const PAYMENT: Record<RacePayment, { tone: 'success' | 'neutral'; text: string }> = {
  paid: { tone: 'success', text: 'In their bank' },
  waiting: { tone: 'neutral', text: 'Not collected yet' },
};

function PaymentTag({ payment }: { payment: RacePayment | null }) {
  if (!payment) return null;
  return (
    <StatusBadge tone={PAYMENT[payment].tone}>
      <Phrase>{PAYMENT[payment].text}</Phrase>
    </StatusBadge>
  );
}

/** The member's won prizes, each collected into their player bank with one press. */
function RacePrizes({
  board,
  prizes,
  bankOpen,
  onClaimed,
}: {
  board: RaceBoard;
  prizes: RacePrize[];
  bankOpen: boolean;
  onClaimed: () => void;
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const claim = useCallback(
    async (prize: RacePrize) => {
      setBusy(prize.weekId);
      setMessage(null);
      try {
        const response = await fetch(`/api/v2/weekly-races?board=${board}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'claim', weekId: prize.weekId }),
        });
        const body: unknown = await response.json().catch(() => null);
        const result = isObject(body) ? body : {};
        if (response.ok && result.state === 'claimed')
          setMessage(`${formatSolaris(prize.amount, fmt.locale)} Solaris were added to your player bank.`);
        else
          setMessage(typeof result.error === 'string' ? result.error : 'The prize could not be collected right now.');
      } catch {
        setMessage('The prize could not be collected right now.');
      } finally {
        setBusy(null);
        onClaimed();
      }
    },
    [board, onClaimed, fmt.locale],
  );
  return (
    <div className="mt-3 grid gap-2" aria-label={trPhrase('Your prizes')}>
      {prizes.map((prize) => (
        <div
          key={prize.weekId}
          className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-spice-500 bg-spice-500/10 px-3 py-2"
        >
          <p className="text-sm text-sand-100">
            🏆 {placeLabel(prize.place)} <Phrase>{'place, week of'}</Phrase> {prize.weekId}:{' '}
            <span className="font-mono text-spice-300">{formatSolaris(prize.amount, fmt.locale)}</span>{' '}
            <Phrase>{'Solaris ·'}</Phrase>{' '}
            <span className="text-sand-300">
              <Phrase>{prize.state === 'claimed' ? 'In your bank' : 'Not collected yet'}</Phrase>
            </span>
          </p>
          {prize.state === 'available' && bankOpen && (
            <Button type="button" disabled={busy !== null} onClick={() => void claim(prize)}>
              {busy === prize.weekId ? <Phrase>{'Collecting…'}</Phrase> : <Phrase>{'Collect prize'}</Phrase>}
            </Button>
          )}
        </div>
      ))}
      <p className="text-xs text-sand-400">
        <Phrase>
          {bankOpen
            ? 'Prizes go to your player bank, so you can collect them while you are in the game. Withdraw them on the Bank page.'
            : 'The player bank is closed, so prizes wait here until it opens.'}
        </Phrase>
      </p>
      {message && (
        <p role="status" className="text-sm text-sand-100">
          {message}
        </p>
      )}
    </div>
  );
}

/** "This week" tab of the PvP and playtime leaderboards: what each character added this week, with bank prizes. */
export function RaceWeekly({ board }: { board: RaceBoard }) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const text = TEXT[board];
  const [now, setNow] = useState(() => Date.now());
  const [personalKey, setPersonalKey] = useState(0);
  const weekly = useSharedReading(`/api/v2/weekly-races?board=${board}&view=weekly`, {
    initial: null,
    intervalMs: 60_000,
    parse: parseWeekly,
  });
  const personal = useSharedReading(`/api/v2/weekly-races?board=${board}&view=personal&r=${personalKey}`, {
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
  const { week, prizes, last, bankOpen } = weekly.data;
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
        <Stat title={trPhrase('Characters ranked')} value={fmt.integer(week.standings.length)} />
        <Stat
          title={trPhrase(text.mine)}
          value={mine ? formatRaceScore(board, mine.score, fmt.locale) : '—'}
          detail={mine ? `Rank #${mine.rank}` : trPhrase(text.place)}
        />
      </section>
      <Card as="section" aria-label={trPhrase('How it works')} className="ui-card mb-5 p-4 text-sm text-sand-300">
        <h2 className={label}>
          <Phrase>{'How it works'}</Phrase>
        </h2>
        <p className="mt-1">
          <Phrase>{text.how}</Phrase>{' '}
          <Phrase>{'Prizes are paid in Solaris into the winner’s player bank, collected on this tab.'}</Phrase>
        </p>
      </Card>
      {myPrizes.length > 0 && (
        <Card as="section" aria-label={trPhrase('Your prizes')} className="ui-card mb-5 p-4">
          <h2 className={label}>
            <Phrase>{'Your prizes'}</Phrase>
          </h2>
          <RacePrizes board={board} prizes={myPrizes} bankOpen={bankOpen} onClaimed={reloadPersonal} />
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
                <span className="font-mono text-spice-300">{formatRaceScore(board, winner.score, fmt.locale)}</span>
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
      <PastWeeks board={board} />
      {week.standings.length === 0 ? (
        <StatePanel title={text.empty}>
          <Phrase>{text.emptyHint}</Phrase>
        </StatePanel>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              <Phrase>{text.caption}</Phrase>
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
                  <Phrase>{text.column}</Phrase>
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
                  <td className="px-3 py-3 text-right font-mono text-spice-300">
                    {formatRaceScore(board, row.score, fmt.locale)}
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
