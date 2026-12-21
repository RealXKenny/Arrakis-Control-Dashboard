'use client';
import { Phrase } from '../../../lib/i18n/context';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch, adminInputClass, type AdminResult } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';
import { useFormat } from '../../../lib/i18n/use-format';

type Transfer = {
  owner: string;
  id: string;
  kind: 'deposit' | 'withdrawal';
  playerId: string;
  amount: string;
  state: string;
  failureCode: string | null;
  createdAt: number;
  updatedAt: number;
  resolvable: boolean;
};

const STATE_LABEL: Record<string, string> = {
  created: 'Not sent yet',
  debit_sent: 'Sending to the game',
  credit_sent: 'Sending to the game',
  game_applied: 'Game confirmed, finishing wallet',
  needs_reconciliation: 'Outcome unknown',
};

function age(since: number): string {
  const minutes = Math.max(0, Math.round((Date.now() - since) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? `${hours} h` : `${Math.round(hours / 24)} days`;
}

/** #21: review and settle transfers whose outcome the recovery sweep cannot establish. */
export function AdminTransfers() {
  const fmt = useFormat();
  const [rows, setRows] = useState<Transfer[] | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'completed' | 'failed'>('failed');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<null | 'verify-code' | 'enrol' | 'sign-in-again'>(null);

  const load = useCallback(async () => {
    const result = await adminFetch<{ transfers: Transfer[] }>('/api/v2/admin/transfers');
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setRows(result.data.transfers);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function resolve(row: Transfer) {
    setBusy(true);
    setError('');
    setMessage('');
    const result: AdminResult<{ state: string; transfers: Transfer[] }> = await adminFetch('/api/v2/admin/transfers', {
      owner: row.owner,
      id: row.id,
      outcome,
      reason,
      expectedState: 'needs_reconciliation',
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
    setRows(result.data.transfers);
    setMessage(
      `${row.id} is now ${result.data.state === 'completed' ? 'completed' : 'failed'}. The member sees the new status in their wallet.`,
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
          <Phrase>{'No unfinished transfers. Everything has settled.'}</Phrase>
        </Card>
      )}
      {rows && rows.length > 0 && (
        <ul className="grid gap-3">
          {rows.map((row) => {
            const key = `${row.owner}:${row.id}`;
            return (
              <li key={key}>
                <Card as="div" className="panel grid gap-3 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-sand-50">
                      {row.kind === 'deposit' ? <Phrase>{'Deposit'}</Phrase> : <Phrase>{'Withdrawal'}</Phrase>}{' '}
                      <Phrase>{'of'}</Phrase> {row.amount} <Phrase>{'Solaris'}</Phrase>
                    </p>
                    <p className={`text-sm ${row.resolvable ? 'text-status-warn' : 'text-sand-300'}`}>
                      {STATE_LABEL[row.state] ?? row.state} · {age(row.updatedAt)}
                    </p>
                  </div>
                  <dl className="grid gap-x-4 gap-y-1 text-xs text-sand-300 sm:grid-cols-4">
                    <div>
                      <dt className="text-sand-400">
                        <Phrase>{'Member (Discord ID)'}</Phrase>
                      </dt>
                      <dd className="font-mono">{row.owner}</dd>
                    </div>
                    <div>
                      <dt className="text-sand-400">
                        <Phrase>{'Player ID'}</Phrase>
                      </dt>
                      <dd className="font-mono">{row.playerId}</dd>
                    </div>
                    <div>
                      <dt className="text-sand-400">
                        <Phrase>{'Transfer'}</Phrase>
                      </dt>
                      <dd className="font-mono">{row.id}</dd>
                    </div>
                    <div>
                      <dt className="text-sand-400">
                        <Phrase>{'Started'}</Phrase>
                      </dt>
                      <dd>{fmt.dateTime(row.createdAt)}</dd>
                    </div>
                  </dl>
                  {row.resolvable && open !== key && (
                    <Button type="button" onClick={() => (setOpen(key), setStepUp(null), setReason(''))}>
                      <Phrase>{'Resolve…'}</Phrase>
                    </Button>
                  )}
                  {!row.resolvable && (
                    <p className="text-xs text-sand-400">
                      <Phrase>
                        {
                          'The recovery sweep is still handling this one; it can be resolved here once it is marked “Outcome unknown”.'
                        }
                      </Phrase>
                    </p>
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
                            checked={outcome === 'completed'}
                            onChange={() => setOutcome('completed')}
                          />
                          <span>
                            <Phrase>{'The game'}</Phrase>{' '}
                            {row.kind === 'deposit' ? <Phrase>{'took'}</Phrase> : <Phrase>{'received'}</Phrase>}{' '}
                            <Phrase>{'the'}</Phrase> {row.amount} <Phrase>{'Solaris: complete it ('}</Phrase>
                            {row.kind === 'deposit' ? (
                              <Phrase>{'credit the casino wallet'}</Phrase>
                            ) : (
                              <Phrase>{'keep it out of the wallet'}</Phrase>
                            )}
                            ).
                          </span>
                        </label>
                        <label className="flex items-start gap-2">
                          <input
                            type="radio"
                            name={`outcome-${key}`}
                            checked={outcome === 'failed'}
                            onChange={() => setOutcome('failed')}
                          />
                          <span>
                            <Phrase>{'The game balance never changed: fail it ('}</Phrase>
                            {row.kind === 'deposit' ? (
                              <Phrase>{'nothing is credited'}</Phrase>
                            ) : (
                              <Phrase>{'the reserved Solaris returns to the wallet'}</Phrase>
                            )}
                            ).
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
                          {busy ? (
                            <Phrase>{'Saving…'}</Phrase>
                          ) : outcome === 'completed' ? (
                            <Phrase>{'Mark completed'}</Phrase>
                          ) : (
                            <Phrase>{'Mark failed'}</Phrase>
                          )}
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
