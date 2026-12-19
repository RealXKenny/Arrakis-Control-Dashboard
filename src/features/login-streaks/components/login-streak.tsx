'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { StatePanel } from '../../../components/ui/state-panel';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import { compactSolaris, formatSolaris, timeLeft } from '../../solaris/model';
import { formatStreak, type StreakBoardResponse, type StreakPersonalResponse } from '../model';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';
import { LeaderboardRank, RankedName } from '../../../components/ui/leaderboard-rank';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
const parseBoard = (body: unknown): StreakBoardResponse | null =>
  isObject(body) &&
  body.ok === true &&
  isObject(body.day) &&
  Array.isArray(body.standings) &&
  Array.isArray(body.rewards)
    ? (body as StreakBoardResponse)
    : null;
const parsePersonal = (body: unknown): StreakPersonalResponse | null =>
  isObject(body) && body.ok === true && typeof body.linked === 'boolean' && Array.isArray(body.rewards)
    ? (body as StreakPersonalResponse)
    : null;

function Stat({ title, value, detail }: { title: string; value: string; detail?: string }) {
  return (
    <Card as="div" className="ui-card min-w-0 p-4">
      <p className={label}>{title}</p>
      <p className="mt-1 truncate text-lg font-semibold text-sand-50">{value}</p>
      {detail && <p className="mt-0.5 truncate text-xs text-sand-400">{detail}</p>}
    </Card>
  );
}

/** The ladder as "Day 1 5K · Day 2 10K · … · Day 7+ 50K". */
function ladder(fmt: Formatters, rewards: readonly string[]): string {
  return rewards
    .map(
      (amount, index) =>
        `Day ${index + 1}${index === rewards.length - 1 ? '+' : ''} ${compactSolaris(amount, fmt.locale)}`,
    )
    .join(' · ');
}

/** The member's uncollected streak rewards, collected into the player bank with one press. */
function StreakRewards({
  personal,
  bankOpen,
  onClaimed,
}: {
  personal: StreakPersonalResponse;
  bankOpen: boolean;
  onClaimed: () => void;
}) {
  const fmt = useFormat();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const waiting = personal.rewards.filter((reward) => reward.state === 'available');
  const total = waiting.reduce((sum, reward) => sum + BigInt(reward.amount), 0n);
  const collect = useCallback(async () => {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/v2/login-streaks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'claim' }),
      });
      const body: unknown = await response.json().catch(() => null);
      const result = isObject(body) ? body : {};
      if (response.ok && result.state === 'claimed' && typeof result.amount === 'string')
        setMessage(
          `${formatSolaris(result.amount, fmt.locale)} Solaris were added to your player bank.${
            result.full ? ' Your bank is full, so some rewards still wait.' : ''
          }`,
        );
      else
        setMessage(typeof result.error === 'string' ? result.error : 'The rewards could not be collected right now.');
    } catch {
      setMessage('The rewards could not be collected right now.');
    } finally {
      setBusy(false);
      onClaimed();
    }
  }, [onClaimed, fmt.locale]);
  return (
    <div className="mt-3 grid gap-2">
      {waiting.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-spice-500 bg-spice-500/10 px-3 py-2">
          <p className="text-sm text-sand-100">
            🔥 {formatStreak(waiting.length, fmt.locale)}:{' '}
            <span className="font-mono text-spice-300">{formatSolaris(total.toString(), fmt.locale)}</span>{' '}
            <Phrase>{'Solaris waiting'}</Phrase>
          </p>
          {bankOpen && (
            <Button type="button" disabled={busy} onClick={() => void collect()}>
              {busy ? <Phrase>{'Collecting…'}</Phrase> : <Phrase>{'Collect rewards'}</Phrase>}
            </Button>
          )}
        </div>
      )}
      <ul className="grid gap-1 text-sm text-sand-300">
        {personal.rewards.slice(0, 7).map((reward) => (
          <li key={reward.day} className="flex flex-wrap gap-x-3">
            <span className="font-mono text-sand-400">{reward.day}</span>
            <span>
              <Phrase>{'Day'}</Phrase> {reward.streak}
            </span>
            <span className="font-mono text-spice-300">{formatSolaris(reward.amount, fmt.locale)}</span>
            <span className="text-sand-400">
              <Phrase>{reward.state === 'claimed' ? 'In your bank' : 'Not collected yet'}</Phrase>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-sand-400">
        <Phrase>
          {bankOpen
            ? 'Rewards go to your player bank, so you can collect them while you are in the game. Uncollected rewards wait 30 days.'
            : 'The player bank is closed, so rewards wait here until it opens.'}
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

/** "Daily streak" tab of the Playtime page: the member's streak, their rewards and the longest running streaks. */
export function LoginStreak() {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const [now, setNow] = useState(() => Date.now());
  const [personalKey, setPersonalKey] = useState(0);
  const board = useSharedReading('/api/v2/login-streaks?view=board', {
    initial: null,
    intervalMs: 60_000,
    parse: parseBoard,
  });
  const personal = useSharedReading(`/api/v2/login-streaks?view=personal&r=${personalKey}`, {
    initial: null,
    intervalMs: 120_000,
    parse: parsePersonal,
  });
  const reloadPersonal = useCallback(() => setPersonalKey((key) => key + 1), []);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  if (!board.data) {
    if (board.loading) return <StatePanel kind="loading" title="Loading streaks…" />;
    return (
      <StatePanel kind="error" title="Login streaks are unavailable" onRetry={board.retry}>
        <Phrase>{'The page retries on its own.'}</Phrase>
      </StatePanel>
    );
  }
  const { day, rewards, bankOpen, standings } = board.data;
  const mine = personal.data;
  return (
    <div>
      <section aria-label={trPhrase('Your streak')} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          title={trPhrase('Your streak')}
          value={mine?.linked ? formatStreak(mine.streak, fmt.locale) : '—'}
          detail={
            mine?.linked
              ? `Best ${formatStreak(mine.best, fmt.locale)}`
              : trPhrase('Link your character to keep a streak')
          }
        />
        <Stat
          title={trPhrase('Today')}
          value={mine?.linked ? (mine.playedToday ? '✅' : '⏳') : '—'}
          detail={trPhrase(mine?.playedToday ? 'Played today' : 'Log in today to keep your streak')}
        />
        <Stat title={trPhrase('Day ends in')} value={timeLeft(day.endsAt, now)} detail="4:00 AM Eastern" />
        <Stat
          title={trPhrase('Next reward')}
          value={
            mine && BigInt(mine.nextReward) > 0n
              ? compactSolaris(mine.nextReward, fmt.locale)
              : rewards.length
                ? '—'
                : 'Off'
          }
          detail={rewards.length ? ladder(fmt, rewards) : trPhrase('No rewards are set')}
        />
      </section>
      <Card as="section" aria-label={trPhrase('How it works')} className="ui-card mb-5 p-4 text-sm text-sand-300">
        <h2 className={label}>
          <Phrase>{'How it works'}</Phrase>
        </h2>
        <p className="mt-1">
          <Phrase>
            {
              'A streak day runs from the 4:00 AM Eastern server reboot to the next one. Be in the game on a streak day, even for a few minutes, and your streak grows by one; miss a whole day and it starts again at day 1. Who is online is checked every five minutes. Each day of your streak pays Solaris into your player bank, more the longer the streak runs.'
            }
          </Phrase>
        </p>
      </Card>
      {mine?.linked && mine.rewards.length > 0 && (
        <Card as="section" aria-label={trPhrase('Your rewards')} className="ui-card mb-5 p-4">
          <h2 className={label}>
            <Phrase>{'Your rewards'}</Phrase>
          </h2>
          <StreakRewards personal={mine} bankOpen={bankOpen} onClaimed={reloadPersonal} />
        </Card>
      )}
      {standings.length === 0 ? (
        <StatePanel title="No streaks running yet">
          <Phrase>{'Log in today to start one.'}</Phrase>
        </StatePanel>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              <Phrase>{'Longest streaks running'}</Phrase>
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
                  <Phrase>{'Streak'}</Phrase>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <Phrase>{'Best'}</Phrase>
                </th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row) => (
                <tr key={row.rank} className="border-b border-sand-200/5">
                  <td className="px-3 py-3">
                    <LeaderboardRank rank={row.rank} medals={false} />
                  </td>
                  <th scope="row" className="px-3 py-3 font-semibold text-sand-50">
                    <RankedName rank={row.rank}>{row.name ?? 'Unknown character'}</RankedName>
                  </th>
                  <td className="px-3 py-3 text-right font-mono text-spice-300">
                    {formatStreak(row.streak, fmt.locale)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-sand-300">{formatStreak(row.best, fmt.locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
