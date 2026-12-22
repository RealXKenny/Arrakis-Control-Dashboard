'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ErrorBanner } from './parts';
import { formatCredits, type PlayLimitsView } from '../contracts';
import { CasinoError, casinoApi } from './api';
import { announceWalletChange, useWalletChanges } from './use-casino';
import { useFormat } from '../../../lib/i18n/use-format';

const BREAKS = [
  { hours: 1, label: '1 hour' },
  { hours: 24, label: '24 hours' },
  { hours: 168, label: '7 days' },
  { hours: 720, label: '30 days' },
];

const NO_LIMITS: PlayLimitsView = { dailyLimit: null, pending: null, usedToday: '0', resetsAt: 0 };

/**
 * Healthy-play tools (#125): the daily stake limit and voluntary breaks. The server enforces both; this only shows
 * and changes them. A break can be extended but not shortened, and a daily limit can be lowered at once but only
 * raised or removed after 24 hours, so neither can be undone on impulse. Both cover every casino game and poker.
 */
export function WalletControls({
  pausedUntil,
  playLimits = NO_LIMITS,
}: {
  pausedUntil: number | null;
  playLimits?: PlayLimitsView;
}) {
  const fmt = useFormat();
  const tr = usePhrase();
  const router = useRouter();
  // Another tab's wager, payout or transfer re-renders the server-rendered balances on this page.
  useWalletChanges(() => router.refresh());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState<number | null>(null);
  const [limitInput, setLimitInput] = useState(playLimits.dailyLimit ?? '');
  const [limitNote, setLimitNote] = useState<string | null>(null);
  const limitValid = /^[1-9][0-9]{0,12}$/.test(limitInput.trim());
  const used = BigInt(playLimits.usedToday || '0');
  const cap = playLimits.dailyLimit === null ? null : BigInt(playLimits.dailyLimit);
  const percent = cap ? Number(((used >= cap ? cap : used) * 100n) / cap) : 0;
  const saveLimit = (value: string | null) =>
    run(async () => {
      const result = await casinoApi.setDailyLimit(value);
      setLimitNote(
        result.applied === 'now'
          ? tr('Daily limit saved. It applies straight away.')
          : tr('Saved. Raising or removing a limit takes effect after 24 hours.'),
      );
    });

  const run = async (task: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await task();
      setConfirming(null);
      router.refresh();
      announceWalletChange();
    } catch (caught) {
      setError(caught instanceof CasinoError ? caught.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <Card as="section" id="daily-limit" aria-labelledby="daily-limit-title" className="panel p-6">
        <h2 id="daily-limit-title" className="eyebrow">
          <Phrase>{'Daily limit'}</Phrase>
        </h2>
        <p className="mt-3 max-w-prose text-sm text-sand-300">
          <Phrase>
            {
              'Choose how many Solaris you can put at stake in the casino each day. Every wager counts, including doubles and splits; winnings do not add to it. Lowering your limit applies straight away. Raising or removing it takes 24 hours. Once you reach it you cannot start a round or sit down at poker until it resets at 12:00 AM ET.'
            }
          </Phrase>
        </p>
        <p role="status" className="mt-3 text-sm text-sand-100">
          {cap === null ? (
            <>
              <Phrase>{'No daily limit set. Staked today:'}</Phrase> {formatCredits(used, fmt.locale)}{' '}
              <Phrase>{'Solaris'}</Phrase>
            </>
          ) : (
            <>
              <Phrase>{'Staked today:'}</Phrase> {formatCredits(used, fmt.locale)} <Phrase>{'of'}</Phrase>{' '}
              {formatCredits(cap, fmt.locale)} <Phrase>{'Solaris'}</Phrase>
              {used >= cap && (
                <>
                  {'. '}
                  <Phrase>{'You have reached your limit for today.'}</Phrase>
                </>
              )}
            </>
          )}
        </p>
        {cap !== null && (
          <div
            role="meter"
            aria-label={tr('Daily limit used')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={`${percent}%`}
            className="mt-3 h-2 w-full max-w-md overflow-hidden rounded-full bg-sand-200/10"
          >
            <span
              className={`block h-full ${percent >= 100 ? 'bg-status-danger' : 'bg-spice-400'}`}
              style={{ width: `${percent}%` }}
            />
          </div>
        )}
        {playLimits.pending && (
          <p className="mt-3 text-sm text-spice-300">
            {playLimits.pending.limit === null ? (
              <Phrase>{'Your limit will be removed on'}</Phrase>
            ) : (
              <>
                <Phrase>{'Your new limit of'}</Phrase> {formatCredits(playLimits.pending.limit, fmt.locale)}{' '}
                <Phrase>{'Solaris starts on'}</Phrase>
              </>
            )}{' '}
            {fmt.dateTime(playLimits.pending.from)}.
          </p>
        )}
        <form
          className="mt-4 flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (limitValid) void saveLimit(limitInput.trim());
          }}
        >
          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              <Phrase>{'Limit per day (Solaris)'}</Phrase>
            </span>
            <input
              inputMode="numeric"
              autoComplete="off"
              value={limitInput}
              disabled={busy}
              onChange={(event) => setLimitInput(event.target.value.replace(/[^0-9]/g, '').slice(0, 13))}
              aria-invalid={limitInput !== '' && !limitValid}
              className="w-48 rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 py-2.5 text-sm text-sand-50 focus:border-spice-400 disabled:opacity-50"
            />
          </label>
          <Button type="submit" className="btn btn-primary disabled:opacity-50" disabled={busy || !limitValid}>
            <Phrase>{'Save limit'}</Phrase>
          </Button>
          {cap !== null && (
            <Button
              type="button"
              className="btn btn-ghost disabled:opacity-50"
              disabled={busy}
              onClick={() => void saveLimit(null)}
            >
              <Phrase>{'Remove limit'}</Phrase>
            </Button>
          )}
        </form>
        {limitNote && (
          <p role="status" className="mt-3 text-sm text-sand-200">
            {limitNote}
          </p>
        )}
      </Card>
      <Card as="section" id="limits" aria-labelledby="limits-title" className="panel p-6">
        <h2 id="limits-title" className="eyebrow">
          <Phrase>{'Take a break'}</Phrase>
        </h2>
        <p className="mt-3 max-w-prose text-sm text-sand-300">
          <Phrase>
            {
              'Real Solaris is at stake, so you can pause play whenever you like. While paused you cannot start new rounds or sit down at poker. A break can be made longer but not shorter. You can still withdraw your Solaris.'
            }
          </Phrase>
        </p>
        {pausedUntil && (
          <p role="status" className="mt-3 text-sm text-spice-300">
            <Phrase>{'Paused until'}</Phrase> {fmt.dateTime(pausedUntil)}.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-3" role="group" aria-label={tr('Break length')}>
          {BREAKS.map((option) => (
            <Button
              key={option.hours}
              type="button"
              disabled={busy}
              onClick={() => setConfirming(option.hours)}
              className="btn btn-ghost disabled:opacity-50"
            >
              {option.label}
            </Button>
          ))}
        </div>
        {confirming !== null && (
          <div
            role="alertdialog"
            aria-labelledby="confirm-pause"
            className="mt-4 rounded-xl border border-spice-400/60 bg-spice-500/10 p-4"
          >
            <p id="confirm-pause" className="text-sm text-sand-100">
              <Phrase>{'Pause play for'}</Phrase> {BREAKS.find((option) => option.hours === confirming)?.label}
              <Phrase>{'? You will not be able to undo this.'}</Phrase>
            </p>
            <div className="mt-3 flex gap-3">
              <Button
                type="button"
                className="btn btn-primary disabled:opacity-50"
                disabled={busy}
                onClick={() => void run(() => casinoApi.pause(confirming))}
              >
                <Phrase>{'Confirm break'}</Phrase>
              </Button>
              <Button type="button" className="btn btn-ghost" onClick={() => setConfirming(null)}>
                <Phrase>{'Cancel'}</Phrase>
              </Button>
            </div>
          </div>
        )}
      </Card>
      <ErrorBanner message={error} />
    </div>
  );
}
