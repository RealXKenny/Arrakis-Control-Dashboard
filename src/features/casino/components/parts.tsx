'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';

import Link from 'next/link';
import { type ReactNode, useEffect, useState } from 'react';
import { STAKES_NOTICE, formatCredits, type GameInfo, type WalletSnapshot } from '../contracts';
import styles from './casino.module.css';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

/** Wager input with quick amounts. The table limits are enforced again by the server. */
export function WagerField({
  value,
  onChange,
  min,
  max,
  disabled,
  label = 'Wager (Solaris)',
}: {
  value: string;
  onChange: (value: string) => void;
  min: number;
  max: number;
  disabled?: boolean;
  label?: string;
}) {
  const fmt = useFormat();
  const tr = usePhrase();
  const quick = [min, min * 10, min * 100, max].filter(
    (amount, index, all) => amount <= max && all.indexOf(amount) === index,
  );
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="casino-wager" className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
        {label}
      </label>
      <input
        id="casino-wager"
        inputMode="numeric"
        autoComplete="off"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value.replace(/[^0-9]/g, '').slice(0, 7))}
        aria-describedby="casino-wager-hint"
        className="w-full rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 py-2.5 text-sm text-sand-50 focus:border-spice-400 disabled:opacity-50"
      />
      <div className="flex flex-wrap gap-2" role="group" aria-label={tr('Quick wager amounts')}>
        {quick.map((amount) => (
          <Button
            key={amount}
            type="button"
            disabled={disabled}
            onClick={() => onChange(String(amount))}
            className="btn btn-ghost !min-h-9 !px-3 !text-[0.6875rem] disabled:opacity-50"
          >
            {formatCredits(amount, fmt.locale)}
          </Button>
        ))}
      </div>
      <p id="casino-wager-hint" className="text-xs text-sand-500">
        <Phrase>{'Table limits:'}</Phrase> {formatCredits(min, fmt.locale)} <Phrase>{'to'}</Phrase>{' '}
        {formatCredits(max, fmt.locale)}.
      </p>
    </div>
  );
}

export { PlayingCard } from './playing-card';

export function ErrorBanner({ message }: { message: string | null }) {
  return (
    <div role="alert" aria-live="assertive">
      {message && (
        <p className="rounded-xl border border-status-danger bg-status-danger/10 px-4 py-3 text-sm text-sand-50">
          {message}
        </p>
      )}
    </div>
  );
}

/** A polite live region announcing the result of a round to assistive technology. */
export function Outcome({ tone, children }: { tone: 'win' | 'loss' | 'neutral'; children: ReactNode }) {
  const color =
    tone === 'win'
      ? 'border-spice-400 text-spice-200'
      : tone === 'loss'
        ? 'border-sand-200/20 text-sand-300'
        : 'border-sand-200/20 text-sand-100';
  return (
    <p
      role="status"
      aria-live="polite"
      className={`border-l-4 bg-obsidian-950/60 px-4 py-3 text-sm font-semibold ${color}`}
    >
      {children}
    </p>
  );
}

const REMINDER_KEY = 'casino-play-reminder';
const REMINDER_MS = 30 * 60_000;

/** Optional time-on-table reminder. Off by default, stored only in this browser, never an incentive to keep playing. */
function PlayReminder() {
  const [enabled, setEnabled] = useState(false);
  const [due, setDue] = useState(false);

  useEffect(() => {
    try {
      setEnabled(localStorage.getItem(REMINDER_KEY) === 'on');
    } catch {
      // storage unavailable: the reminder simply stays off
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => setDue(true), REMINDER_MS);
    return () => window.clearInterval(timer);
  }, [enabled]);

  const toggle = (next: boolean) => {
    setEnabled(next);
    setDue(false);
    try {
      localStorage.setItem(REMINDER_KEY, next ? 'on' : 'off');
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-col gap-2 text-sm text-sand-400">
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => toggle(event.target.checked)}
          className="size-4 accent-spice-500"
        />
        <Phrase>{'Remind me to take a break every 30 minutes'}</Phrase>
      </label>
      {due && (
        <p role="alert" className="rounded-xl border border-spice-400/60 bg-spice-500/10 px-4 py-3 text-sand-100">
          <Phrase>{'You have been at the table for a while. Consider a break.'}</Phrase>{' '}
          <Link href="/casino/wallet#limits" className="underline">
            <Phrase>{'Pause play'}</Phrase>
          </Link>{' '}
          <Button type="button" onClick={() => setDue(false)} className="ml-2 underline">
            <Phrase>{'Dismiss'}</Phrase>
          </Button>
        </p>
      )}
    </div>
  );
}

/** Common frame for a game: title, real-stakes notice, balance, rules and the optional reminder. */
export function GameFrame({
  game,
  wallet,
  children,
}: {
  game: GameInfo;
  wallet: WalletSnapshot | null;
  children: ReactNode;
}) {
  const fmt = useFormat();
  const paused = wallet?.pausedUntil ? new Date(wallet.pausedUntil) : null;
  return (
    <section aria-labelledby="game-title" className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{game.genre}</p>
          <h2 id="game-title" className="mt-2 text-2xl">
            {game.name}
          </h2>
          <p className="mt-1 max-w-prose text-sm text-sand-400">{game.tagline}</p>
        </div>
        <Card as="div" className="panel px-4 py-3 text-right" aria-live="polite">
          <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
            <Phrase>{'Casino wallet · Solaris'}</Phrase>
          </p>
          <p className="text-xl font-bold text-sand-50">
            {wallet ? formatCredits(wallet.solaris.available, fmt.locale) : '...'}
          </p>
          {wallet && wallet.solaris.reserved !== '0' && (
            <p className="text-xs text-sand-500">
              {formatCredits(wallet.solaris.reserved, fmt.locale)} <Phrase>{'in play'}</Phrase>
            </p>
          )}
        </Card>
      </header>
      <p className="text-xs text-sand-300">{STAKES_NOTICE}</p>
      {paused && (
        <p
          role="status"
          className="rounded-xl border border-spice-400/60 bg-spice-500/10 px-4 py-3 text-sm text-sand-100"
        >
          <Phrase>{'You paused play until'}</Phrase> {fmt.dateTime(paused)}
          <Phrase>{'. You can still look around, but new rounds are unavailable.'}</Phrase>
        </p>
      )}
      <div data-casino-table className={`${styles.table} p-3 sm:p-8`}>
        {children}
      </div>
      <details className="panel p-4 text-sm text-sand-300">
        <summary className="cursor-pointer font-semibold text-sand-100">
          <Phrase>{'Rules and odds'}</Phrase>
        </summary>
        <p className="mt-3 text-sand-100">{game.odds}</p>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {game.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="mt-3">
          <Phrase>{'Every round is verifiable once its seed is retired. See'}</Phrase>{' '}
          <Link href="/casino/fairness" className="underline">
            <Phrase>{'Fairness'}</Phrase>
          </Link>
          .
        </p>
      </details>
      <PlayReminder />
    </section>
  );
}

export type TableProps = { game: GameInfo; paused: boolean; maxWager: number; onSettled: () => void };

/** Net result of a finished round in plain words, from the settlement the server returned. */
export function netText(
  fmt: Formatters,
  stake: bigint,
  payout: string | undefined,
): { tone: 'win' | 'loss' | 'neutral'; text: string } {
  const returned = BigInt(payout ?? '0');
  const net = returned - stake;
  if (net > 0n) return { tone: 'win', text: `You won ${formatCredits(net, fmt.locale)} Solaris.` };
  if (net === 0n) return { tone: 'neutral', text: 'Push: your wager was returned.' };
  return { tone: 'loss', text: `You lost ${formatCredits(-net, fmt.locale)} Solaris.` };
}
