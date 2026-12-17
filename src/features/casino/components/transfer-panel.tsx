'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { formatCredits, transferMessage, type TransferRow } from '../contracts';
import { CasinoError, casinoApi, newRequestKey } from './api';
import { announceWalletChange } from './use-casino';
import { ErrorBanner } from './parts';
import { useFormat } from '../../../lib/i18n/use-format';

type Kind = 'deposit' | 'withdrawal';
type Readiness = { linked: boolean; offline: boolean; gameBalance: string | null };

/** One-tap amounts; "All" fills in everything the source holds. */
const QUICK_AMOUNTS = ['1000', '10000', '100000'] as const;

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className={ok ? 'text-status-success' : ok === false ? 'text-spice-300' : 'text-sand-500'}
      >
        {ok ? '✓' : ok === false ? '✗' : '…'}
      </span>
      <span>{children}</span>
    </li>
  );
}

/**
 * Move real Solaris between the member's game character and their casino wallet. Nothing is sent until the
 * member confirms the exact amount and direction; the server then re-verifies which character is theirs.
 */
export function TransferPanel({
  enabled,
  available,
  initial,
}: {
  enabled: boolean;
  available: string;
  initial: TransferRow[];
}) {
  const fmt = useFormat();
  const router = useRouter();
  const trPhrase = usePhrase();
  const [kind, setKind] = useState<Kind>('deposit');
  const [amount, setAmount] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [rows, setRows] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [readiness, setReadiness] = useState<Readiness | null>(null);
  const [checking, setChecking] = useState(false);
  // A retry after a network failure reuses the key, so the server can never move Solaris twice.
  const key = useRef<string | null>(null);

  const check = useCallback(async () => {
    setChecking(true);
    try {
      setReadiness(await casinoApi.readiness());
    } catch {
      setReadiness(null); // the transfer itself still checks everything
    } finally {
      setChecking(false);
    }
  }, []);
  useEffect(() => {
    if (enabled) void check();
  }, [enabled, check]);

  // The most this direction can move: what the character carries for a deposit, the wallet for a withdrawal.
  const source = kind === 'deposit' ? (readiness?.gameBalance ?? null) : available;
  const wellFormed = /^[1-9][0-9]{0,11}$/.test(amount);
  const tooMuch = wellFormed && source !== null && BigInt(amount) > BigInt(source);
  const blocked = readiness !== null && (!readiness.linked || !readiness.offline);
  const valid = wellFormed && !tooMuch && !blocked;
  const choose = (value: string) => {
    setAmount(value.replace(/[^0-9]/g, '').slice(0, 12));
    key.current = null;
  };
  const refresh = async () => {
    try {
      setRows(await casinoApi.transfers());
    } catch (caught) {
      setError(caught instanceof CasinoError ? caught.message : 'Could not refresh.');
    }
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    key.current ??= newRequestKey();
    try {
      const done = await casinoApi.transfer(kind, amount, key.current);
      key.current = null;
      setConfirming(false);
      setAmount('');
      setRows((current) => [done, ...current.filter((row) => row.id !== done.id)]);
      router.refresh(); // the balance above is rendered by the server
      announceWalletChange();
      void check();
    } catch (caught) {
      if (caught instanceof CasinoError && caught.code !== 'NETWORK') key.current = null;
      setConfirming(false);
      setError(caught instanceof CasinoError ? caught.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card as="section" aria-labelledby="transfer-title" className="panel p-6">
      <h2 id="transfer-title" className="eyebrow">
        <Phrase>{'Deposit and withdraw'}</Phrase>
      </h2>
      <p className="mt-3 max-w-prose text-sm text-sand-300">
        <Phrase>
          {
            'Deposits take Solaris from your game character and add it here. Withdrawals send it back, and the game adds it the next time you join.'
          }
        </Phrase>{' '}
        <strong className="text-sand-50">
          <Phrase>{'Log out of the game first'}</Phrase>
        </strong>
        <Phrase>{': Solaris can only be moved while your character is offline. Your available balance is'}</Phrase>{' '}
        <strong className="text-sand-50">{formatCredits(available, fmt.locale)}</strong>
        <Phrase>{'. Amounts are final once confirmed.'}</Phrase>
      </p>
      {!enabled && (
        <p
          role="status"
          className="mt-3 rounded-xl border border-spice-400/60 bg-spice-500/10 px-4 py-3 text-sm text-sand-100"
        >
          <Phrase>{'Deposits and withdrawals are switched off on this server.'}</Phrase>
        </p>
      )}

      {enabled && (
        <div className="mt-4 rounded-xl border border-sand-200/10 p-4">
          {readiness ? (
            <ul className="grid gap-1 text-sm text-sand-200" aria-live="polite">
              <Check ok={readiness.linked}>
                {readiness.linked ? (
                  <Phrase>{'Your game character is linked'}</Phrase>
                ) : (
                  <Phrase>
                    {'Link your game character first, with the Link button in the bot’s player panel on Discord.'}
                  </Phrase>
                )}
              </Check>
              {readiness.linked && (
                <Check ok={readiness.offline}>
                  {readiness.offline ? (
                    <Phrase>{'You are logged out of the game'}</Phrase>
                  ) : (
                    <Phrase>{'You are still in the game. Log out, then press Check again.'}</Phrase>
                  )}
                </Check>
              )}
            </ul>
          ) : (
            checking && (
              <p className="text-sm text-sand-400" aria-live="polite">
                <Phrase>{'Checking...'}</Phrase>
              </p>
            )
          )}
          <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-sand-300">
            <span>
              <Phrase>{'In your character'}</Phrase>:{' '}
              <strong className="text-sand-50">
                {readiness?.gameBalance != null ? formatCredits(readiness.gameBalance, fmt.locale) : '—'}
              </strong>
            </span>
            <span>
              <Phrase>{'In your casino wallet'}</Phrase>:{' '}
              <strong className="text-sand-50">{formatCredits(available, fmt.locale)}</strong>
            </span>
          </p>
          <Button
            type="button"
            className="btn btn-ghost mt-3 disabled:opacity-50"
            disabled={checking}
            onClick={() => void check()}
          >
            {checking ? <Phrase>{'Checking...'}</Phrase> : <Phrase>{'Check again'}</Phrase>}
          </Button>
        </div>
      )}

      <form
        className="mt-5 flex flex-wrap items-end gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) setConfirming(true);
        }}
      >
        <fieldset className="flex w-full flex-wrap gap-2" disabled={!enabled || busy}>
          <legend className="sr-only">
            <Phrase>{'Direction'}</Phrase>
          </legend>
          {(['deposit', 'withdrawal'] as const).map((value) => (
            <Button
              key={value}
              type="button"
              aria-pressed={kind === value}
              onClick={() => {
                setKind(value);
                key.current = null;
              }}
              className={`btn ${kind === value ? 'btn-primary' : 'btn-ghost'} disabled:opacity-50`}
            >
              {value === 'deposit' ? <Phrase>{'Deposit to casino'}</Phrase> : <Phrase>{'Withdraw to game'}</Phrase>}
            </Button>
          ))}
        </fieldset>
        <label className="flex flex-col gap-2">
          <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
            <Phrase>{'Amount (Solaris)'}</Phrase>
          </span>
          <input
            inputMode="numeric"
            autoComplete="off"
            value={amount}
            disabled={!enabled || busy}
            onChange={(event) => choose(event.target.value)}
            aria-describedby="transfer-amount-help"
            className="w-48 rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 py-2.5 text-sm text-sand-50 focus:border-spice-400 disabled:opacity-50"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label={trPhrase('Quick amounts')}>
          {QUICK_AMOUNTS.map((value) => (
            <Button
              key={value}
              type="button"
              className="btn btn-ghost disabled:opacity-50"
              disabled={!enabled || busy}
              onClick={() => choose(value)}
            >
              {formatCredits(value, fmt.locale)}
            </Button>
          ))}
          <Button
            type="button"
            className="btn btn-ghost disabled:opacity-50"
            disabled={!enabled || busy || !source || source === '0'}
            onClick={() => source && choose(source)}
          >
            <Phrase>{'All'}</Phrase>
          </Button>
        </div>
        <Button type="submit" className="btn btn-primary disabled:opacity-50" disabled={!enabled || busy || !valid}>
          <Phrase>{'Review'}</Phrase>
        </Button>
      </form>
      <p id="transfer-amount-help" className="mt-2 text-sm" aria-live="polite">
        {tooMuch ? (
          <span className="text-spice-300">
            {kind === 'deposit' ? (
              <Phrase>{'That is more than your character has.'}</Phrase>
            ) : (
              <Phrase>{'That is more than your casino wallet has.'}</Phrase>
            )}{' '}
            <Phrase>{'Most you can move:'}</Phrase> {formatCredits(source ?? '0', fmt.locale)}
          </span>
        ) : wellFormed ? (
          <span className="text-sand-300">
            {formatCredits(amount, fmt.locale)} <Phrase>{'Solaris'}</Phrase>
          </span>
        ) : null}
      </p>

      {confirming && (
        <div
          role="alertdialog"
          aria-labelledby="confirm-transfer"
          className="mt-4 rounded-xl border border-spice-400/60 bg-spice-500/10 p-4"
        >
          <p id="confirm-transfer" className="text-sm text-sand-100">
            {kind === 'deposit'
              ? `Take ${formatCredits(amount, fmt.locale)} Solaris from your game character and add it to your casino wallet?`
              : `Send ${formatCredits(amount, fmt.locale)} Solaris from your casino wallet to your game character?`}{' '}
            <Phrase>{'This moves real in-game currency.'}</Phrase>
          </p>
          <div className="mt-3 flex gap-3">
            <Button
              type="button"
              className="btn btn-primary disabled:opacity-50"
              disabled={busy}
              onClick={() => void submit()}
            >
              {busy ? <Phrase>{'Working...'}</Phrase> : <Phrase>{'Confirm'}</Phrase>}
            </Button>
            <Button type="button" className="btn btn-ghost" disabled={busy} onClick={() => setConfirming(false)}>
              <Phrase>{'Cancel'}</Phrase>
            </Button>
          </div>
        </div>
      )}
      <div className="mt-4">
        <ErrorBanner message={error} />
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h3 className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
          <Phrase>{'Your transfers'}</Phrase>
        </h3>
        <Button type="button" className="text-sm underline" onClick={() => void refresh()}>
          <Phrase>{'Refresh'}</Phrase>
        </Button>
      </div>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-sand-500">
          <Phrase>{'No transfers yet.'}</Phrase>
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-sand-200/10 text-sm">
          {rows.map((row) => (
            <li key={row.id} className="py-3">
              <p className="text-sand-100">
                {row.kind === 'deposit' ? <Phrase>{'Deposit'}</Phrase> : <Phrase>{'Withdrawal'}</Phrase>} ·{' '}
                {formatCredits(row.amount, fmt.locale)} <Phrase>{'Solaris ·'}</Phrase>{' '}
                <span className="text-sand-400">{fmt.dateTime(row.createdAt)}</span>
              </p>
              <p className="mt-1 text-sand-300">{transferMessage(row)}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
