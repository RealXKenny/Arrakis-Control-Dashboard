'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch, adminInputClass, type AdminResult } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

type Prize = {
  board: 'solaris' | 'dungeons';
  week: string;
  place: number;
  playerId: string;
  name: string | null;
  amount: string;
  sentAt: number;
  interrupted: boolean;
  before: string | null;
  now: string | null;
};

const solaris = (fmt: Formatters, value: string) => fmt.integer(value);

/** Whether the balances already show the prize landed: the balance now is at least the balance before plus the prize. */
function landedHint(row: Prize): boolean | null {
  if (row.before === null || row.now === null) return null;
  return BigInt(row.now) >= BigInt(row.before) + BigInt(row.amount);
}

/** Settle weekly leaderboard prizes whose payment the game server did not confirm. */
export function AdminPrizes() {
  const fmt = useFormat();
  const [rows, setRows] = useState<Prize[] | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'paid' | 'not_paid'>('paid');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<null | 'verify-code' | 'enrol' | 'sign-in-again'>(null);

  const load = useCallback(async () => {
    const result = await adminFetch<{ prizes: Prize[] }>('/api/v2/admin/prizes');
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setRows(result.data.prizes);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function resolve(row: Prize) {
    setBusy(true);
    setError('');
    setMessage('');
    const result: AdminResult<{ state: string; prizes: Prize[] }> = await adminFetch('/api/v2/admin/prizes', {
      board: row.board,
      week: row.week,
      place: row.place,
      outcome,
      reason,
    });
    setBusy(false);
    if (result.ok === false) {
      if (result.stepUp) setStepUp(result.stepUp);
      else setError(result.error);
      if (result.code === 'STATE_CONFLICT') void load();
      return;
    }
    setStepUp(null);
    setOpen(null);
    setReason('');
    setRows(result.data.prizes);
    setMessage(
      result.data.state === 'claimed'
        ? `The ${solaris(fmt, row.amount)} Solaris prize for ${row.name ?? row.playerId} is marked paid.`
        : `The ${solaris(fmt, row.amount)} Solaris prize for ${row.name ?? row.playerId} will be paid again once they are offline.`,
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={() => void load()}>
          <Phrase>{'Refresh'}</Phrase>
        </Button>
        {message && (
          <p role="status" className="text-sm text-ibad-300">
            {message}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
      {rows && rows.length === 0 && (
        <Card as="div" className="panel p-5 text-sm text-sand-300">
          <Phrase>{'No prize payments are waiting for a check.'}</Phrase>
        </Card>
      )}
      {rows && rows.length > 0 && (
        <ul className="grid gap-3">
          {rows.map((row) => {
            const key = `${row.board}:${row.week}:${row.place}`;
            const landed = landedHint(row);
            return (
              <li key={key}>
                <Card as="div" className="panel grid gap-3 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-sand-50">
                      #{row.place} {row.name ?? row.playerId} · {solaris(fmt, row.amount)} <Phrase>{'Solaris'}</Phrase>
                    </p>
                    <p className="text-sm text-sand-300">
                      {row.board === 'solaris' ? (
                        <Phrase>{'Solaris leaderboard'}</Phrase>
                      ) : (
                        <Phrase>{'Dungeon leaderboard'}</Phrase>
                      )}{' '}
                      · <Phrase>{'Week of'}</Phrase> {row.week}
                    </p>
                  </div>
                  <dl className="grid gap-x-4 gap-y-1 text-xs text-sand-300 sm:grid-cols-4">
                    <div>
                      <dt className="text-sand-400">
                        <Phrase>{'Player ID'}</Phrase>
                      </dt>
                      <dd className="font-mono">{row.playerId}</dd>
                    </div>
                    <div>
                      <dt className="text-sand-400">
                        <Phrase>{'Sent'}</Phrase>
                      </dt>
                      <dd>{fmt.dateTime(row.sentAt)}</dd>
                    </div>
                    <div>
                      <dt className="text-sand-400">
                        <Phrase>{'Balance before'}</Phrase>
                      </dt>
                      <dd>{row.before === null ? <Phrase>{'Not recorded'}</Phrase> : solaris(fmt, row.before)}</dd>
                    </div>
                    <div>
                      <dt className="text-sand-400">
                        <Phrase>{'Balance now'}</Phrase>
                      </dt>
                      <dd>{row.now === null ? <Phrase>{'Could not be read'}</Phrase> : solaris(fmt, row.now)}</dd>
                    </div>
                  </dl>
                  {row.interrupted && (
                    <p className="text-xs text-status-warn">
                      <Phrase>{'The dashboard stopped while this payment was being sent.'}</Phrase>
                    </p>
                  )}
                  {landed !== null && (
                    <p className={`text-xs ${landed ? 'text-ibad-300' : 'text-status-warn'}`}>
                      {landed ? (
                        <Phrase>{'The balance has grown by at least the prize, so it most likely landed.'}</Phrase>
                      ) : (
                        <Phrase>{'The balance has not grown by the prize, so it most likely did not land.'}</Phrase>
                      )}
                    </p>
                  )}
                  {open !== key && (
                    <Button
                      type="button"
                      onClick={() => (
                        setOpen(key),
                        setStepUp(null),
                        setReason(''),
                        setOutcome(landed === false ? 'not_paid' : 'paid')
                      )}
                    >
                      <Phrase>{'Resolve…'}</Phrase>
                    </Button>
                  )}
                  {open === key && (
                    <form
                      className="grid gap-3 border-t border-sand-200/10 pt-3"
                      onSubmit={(event) => {
                        event.preventDefault();
                        void resolve(row);
                      }}
                    >
                      <fieldset className="grid gap-2 text-sm text-sand-200">
                        <legend className="mb-1 font-semibold">
                          <Phrase>{'What does the Console show?'}</Phrase>
                        </legend>
                        <label className="flex items-start gap-2">
                          <input
                            type="radio"
                            name={`outcome-${key}`}
                            checked={outcome === 'paid'}
                            onChange={() => setOutcome('paid')}
                          />
                          <span>
                            <Phrase>{'The prize landed: mark it paid.'}</Phrase>
                          </span>
                        </label>
                        <label className="flex items-start gap-2">
                          <input
                            type="radio"
                            name={`outcome-${key}`}
                            checked={outcome === 'not_paid'}
                            onChange={() => setOutcome('not_paid')}
                          />
                          <span>
                            <Phrase>{'The prize never landed: pay it again once the winner is offline.'}</Phrase>
                          </span>
                        </label>
                      </fieldset>
                      <label className="grid gap-1 text-sm text-sand-200">
                        <Phrase>{'Reason (kept in the audit log)'}</Phrase>
                        <textarea
                          className={`${adminInputClass} min-h-20 py-2`}
                          value={reason}
                          minLength={5}
                          maxLength={500}
                          required
                          onChange={(event) => setReason(event.target.value)}
                        />
                      </label>
                      {stepUp && <StepUpPrompt reason={stepUp} onVerified={() => void resolve(row)} />}
                      <div className="flex flex-wrap gap-2">
                        <Button type="submit" variant="primary" disabled={busy}>
                          {busy ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Save'}</Phrase>}
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => setOpen(null)}>
                          <Phrase>{'Cancel'}</Phrase>
                        </Button>
                      </div>
                    </form>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
