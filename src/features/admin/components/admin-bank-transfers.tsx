'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { adminFetch, adminInputClass, type AdminResult } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';
import { useFormat } from '../../../lib/i18n/use-format';
import { usePhrase } from '../../../lib/i18n/context';

type BankTransfer = {
  owner: string;
  id: string;
  kind: 'deposit' | 'withdrawal';
  playerId: string;
  asset: 'solaris' | 'item';
  amount: string;
  itemName: string | null;
  itemId: string | null;
  state: string;
  failureCode: string | null;
  restoreNote: string | null;
  createdAt: number;
  updatedAt: number;
  resolvable: boolean;
};

const STATE_LABEL: Record<string, string> = {
  created: 'Not sent yet',
  debit_sent: 'Sending to the game',
  credit_sent: 'Sending to the game',
  game_applied: 'Game confirmed, finishing bank',
  needs_reconciliation: 'Outcome unknown',
};

const what = (row: BankTransfer) =>
  row.asset === 'solaris' ? `${row.amount} Solaris` : `${row.amount} × ${row.itemName} (${row.itemId})`;

/** Review and settle player bank transfers whose outcome the recovery sweep cannot establish. */
export function AdminBankTransfers() {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  const [rows, setRows] = useState<BankTransfer[] | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'completed' | 'failed'>('failed');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<null | 'verify-code' | 'enrol' | 'sign-in-again'>(null);

  const load = useCallback(async () => {
    const result = await adminFetch<{ transfers: BankTransfer[] }>('/api/v2/admin/bank-transfers');
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setRows(result.data.transfers);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function resolve(row: BankTransfer) {
    setBusy(true);
    setError('');
    setMessage('');
    const result: AdminResult<{ state: string; transfers: BankTransfer[] }> = await adminFetch(
      '/api/v2/admin/bank-transfers',
      { owner: row.owner, id: row.id, outcome, reason, expectedState: 'needs_reconciliation' },
    );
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
    setMessage(`${row.id} is now ${result.data.state}. The member sees the new status on their Bank page.`);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="eyebrow">{trPhrase('Player bank')}</h2>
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
          No unfinished bank transfers.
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
                      {row.kind === 'deposit' ? 'Bank deposit' : 'Bank withdrawal'} of {what(row)}
                    </p>
                    <p className={`text-sm ${row.resolvable ? 'text-status-warn' : 'text-sand-300'}`}>
                      {STATE_LABEL[row.state] ?? row.state}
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
                  {row.restoreNote && <p className="text-xs text-status-warn">{row.restoreNote}</p>}
                  {row.resolvable && open !== key && (
                    <Button type="button" onClick={() => (setOpen(key), setStepUp(null), setReason(''))}>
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
                            name={`bank-outcome-${key}`}
                            checked={outcome === 'completed'}
                            onChange={() => setOutcome('completed')}
                          />
                          <span>
                            {row.kind === 'deposit'
                              ? `The character lost ${what(row)}: complete it (it goes into the bank).`
                              : `The character received ${what(row)}: complete it (it stays out of the bank).`}
                          </span>
                        </label>
                        <label className="flex items-start gap-2">
                          <input
                            type="radio"
                            name={`bank-outcome-${key}`}
                            checked={outcome === 'failed'}
                            onChange={() => setOutcome('failed')}
                          />
                          <span>
                            {row.kind === 'deposit'
                              ? 'The character still has it: fail it (nothing goes into the bank).'
                              : 'The character never received it: fail it (it returns to the bank).'}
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
