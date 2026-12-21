'use client';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import { RECURRING_SKIP_TEXT, type PublicRecurring, type RecurringEvery } from '../recurring/model';
import { bankCall as call, formatSolaris as format } from './bank-api';

const inputClass =
  'rounded-md border border-sand-200/20 bg-obsidian-900 px-3 py-2 text-sm text-sand-50 focus:border-spice-400 focus:outline-none';

const STATE_TEXT: Record<PublicRecurring['state'], string> = {
  pending: 'Waiting for the other member to enter the code',
  active: 'Active',
  paused: 'Paused',
  cancelled: 'Cancelled',
};

const EVERY_TEXT: Record<RecurringEvery, string> = { week: 'every week', month: 'every month' };

/** Amount and how often, shared by the member and guild forms. */
function Schedule({
  idPrefix,
  amount,
  every,
  note,
  onAmount,
  onEvery,
  onNote,
}: {
  idPrefix: string;
  amount: string;
  every: RecurringEvery;
  note: string;
  onAmount(value: string): void;
  onEvery(value: RecurringEvery): void;
  onNote(value: string): void;
}) {
  return (
    <>
      <label className="grid gap-1 text-sm" htmlFor={`${idPrefix}-amount`}>
        <span>
          <Phrase>{'Solaris each time'}</Phrase>
        </span>
        <input
          id={`${idPrefix}-amount`}
          className={inputClass}
          inputMode="numeric"
          value={amount}
          maxLength={13}
          onChange={(event) => onAmount(event.target.value.replace(/[^0-9]/g, ''))}
        />
      </label>
      <label className="grid gap-1 text-sm" htmlFor={`${idPrefix}-every`}>
        <span>
          <Phrase>{'How often'}</Phrase>
        </span>
        <select
          id={`${idPrefix}-every`}
          className={inputClass}
          value={every}
          onChange={(event) => onEvery(event.target.value as RecurringEvery)}
        >
          <option value="week">Every week</option>
          <option value="month">Every month</option>
        </select>
      </label>
      <label className="grid gap-1 text-sm" htmlFor={`${idPrefix}-note`}>
        <span>
          <Phrase>{'Note (optional)'}</Phrase>
        </span>
        <input
          id={`${idPrefix}-note`}
          className={inputClass}
          value={note}
          maxLength={120}
          onChange={(event) => onNote(event.target.value)}
        />
      </label>
    </>
  );
}

/**
 * Recurring transfers on the bank page (#167): every recurring transfer the member pays or receives, with pause,
 * resume and cancel; a form that sets one up to another member (it gives a share code); and a box to accept a code.
 * Transfers into a guild bank are set up on that guild's Bank tab and managed here. Payments are made by the server
 * when they are due, never from this page.
 */
export function RecurringPanel({ enabled, onBankChanged }: { enabled: boolean; onBankChanged(): Promise<void> }) {
  const fmt = useFormat();
  const [items, setItems] = useState<PublicRecurring[]>([]);
  const [amount, setAmount] = useState('');
  const [every, setEvery] = useState<RecurringEvery>('week');
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const reload = async () => {
    try {
      setItems((await call<{ recurring: PublicRecurring[] }>('/recurring')).recurring);
    } catch (caught) {
      setError((caught as Error).message);
    }
  };

  useEffect(() => {
    void reload();
  }, []);

  const run = async (action: () => Promise<string>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      setNotice(await action());
      await reload();
      await onBankChanged();
    } catch (caught) {
      setError((caught as Error).message);
      await reload();
    } finally {
      setBusy(false);
      setCancelling(null);
    }
  };

  const create = (event: React.FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await call('/recurring', { action: 'create', target: 'member', amount, every, ...(note.trim() ? { note } : {}) });
      setAmount('');
      setNote('');
      return 'Set up. Share the code with the member who should receive it; payments start once they enter it.';
    });
  };

  const accept = (event: React.FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await call('/recurring', { action: 'accept', code: code.trim() });
      setCode('');
      return 'Accepted. The payments will arrive in your bank.';
    });
  };

  const act = (item: PublicRecurring, action: 'pause' | 'resume' | 'cancel') =>
    run(async () => {
      await call('/recurring', { action, id: item.id });
      return action === 'pause'
        ? 'Paused. Nothing is paid until you resume it.'
        : action === 'resume'
          ? 'Resumed. Dates missed while it was paused are not paid.'
          : 'Cancelled. No more payments will be made.';
    });

  const open = items.filter((item) => item.state !== 'cancelled');
  const ended = items.filter((item) => item.state === 'cancelled').slice(0, 5);

  return (
    <Card as="section" aria-labelledby="bank-recurring" className="panel grid gap-4 p-6">
      <div>
        <h2 id="bank-recurring" className="eyebrow">
          <Phrase>{'Recurring transfers'}</Phrase>
        </h2>
        <p className="mt-2 text-sm text-sand-300">
          <Phrase>
            {
              'Pay the same amount from your bank every week or every month, to another member or into your guild bank (set that up on your guild’s Bank tab). A payment your bank cannot cover is skipped and you are told here and in your inbox.'
            }
          </Phrase>
        </p>
      </div>

      {(error || notice) && (
        <p
          role={error ? 'alert' : 'status'}
          className={`text-sm ${error ? 'text-status-danger' : 'text-status-success'}`}
        >
          {error ?? notice}
        </p>
      )}

      {open.length === 0 ? (
        <p className="text-sm text-sand-500">
          <Phrase>{'No recurring transfers.'}</Phrase>
        </p>
      ) : (
        <ul className="grid gap-3 text-sm">
          {open.map((item) => {
            const last = item.history[0];
            return (
              <li key={item.id} className="grid gap-1 border-b border-sand-200/10 pb-3">
                <span className="text-sand-100">
                  {item.role === 'payer' ? <Phrase>{'You pay'}</Phrase> : <Phrase>{'You receive'}</Phrase>}{' '}
                  <strong className="font-mono">{format(item.amount, fmt.locale)}</strong> Solaris{' '}
                  {EVERY_TEXT[item.every]}
                  {item.otherName
                    ? item.role === 'payer'
                      ? ` → ${item.target === 'guild' ? `${item.otherName} (guild bank)` : item.otherName}`
                      : ` ← ${item.otherName}`
                    : ''}
                </span>
                <span className="text-xs text-sand-400">
                  {STATE_TEXT[item.state]}
                  {item.nextRunAt ? ` · Next payment ${fmt.dateTime(item.nextRunAt)}` : ''}
                  {item.pausedReason === 'LEFT_GUILD' ? ` · ${RECURRING_SKIP_TEXT.LEFT_GUILD}` : ''}
                  {item.note ? ` · ${item.note}` : ''}
                </span>
                {item.code && (
                  <span className="text-xs text-sand-300">
                    <Phrase>{'Share code'}</Phrase>: <code className="font-mono text-sand-50">{item.code}</code>
                    {item.codeExpiresAt ? ` · Valid until ${fmt.dateTime(item.codeExpiresAt)}` : ''}
                  </span>
                )}
                {last && (
                  <span className={`text-xs ${last.outcome === 'skipped' ? 'text-spice-300' : 'text-sand-400'}`}>
                    {last.outcome === 'paid' ? 'Last payment made' : 'Last payment skipped'} {fmt.dateTime(last.at)}
                    {last.reason && item.role === 'payer' ? ` · ${RECURRING_SKIP_TEXT[last.reason]}` : ''}
                  </span>
                )}
                <div className="flex flex-wrap gap-2">
                  {item.canPause && (
                    <Button type="button" variant="secondary" disabled={busy} onClick={() => void act(item, 'pause')}>
                      <Phrase>{'Pause'}</Phrase>
                    </Button>
                  )}
                  {item.canResume && enabled && (
                    <Button type="button" variant="secondary" disabled={busy} onClick={() => void act(item, 'resume')}>
                      <Phrase>{'Resume'}</Phrase>
                    </Button>
                  )}
                  {item.canCancel &&
                    (cancelling === item.id ? (
                      <>
                        <Button
                          type="button"
                          variant="primary"
                          disabled={busy}
                          onClick={() => void act(item, 'cancel')}
                        >
                          <Phrase>{'Yes, cancel it'}</Phrase>
                        </Button>
                        <Button type="button" variant="ghost" disabled={busy} onClick={() => setCancelling(null)}>
                          <Phrase>{'Back'}</Phrase>
                        </Button>
                      </>
                    ) : (
                      <Button type="button" variant="ghost" disabled={busy} onClick={() => setCancelling(item.id)}>
                        <Phrase>{'Cancel'}</Phrase>
                      </Button>
                    ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {ended.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-sand-300">
            <Phrase>{'Ended'}</Phrase> ({ended.length})
          </summary>
          <ul className="mt-2 grid gap-1 text-xs text-sand-400">
            {ended.map((item) => (
              <li key={item.id}>
                {format(item.amount, fmt.locale)} Solaris {EVERY_TEXT[item.every]}
                {item.otherName ? ` · ${item.otherName}` : ''}
                {item.cancelledBy === 'system' ? ' · The code was not used within 7 days.' : ''}
              </li>
            ))}
          </ul>
        </details>
      )}

      {enabled && (
        <div className="grid gap-5 lg:grid-cols-2">
          <form className="grid content-start gap-3" onSubmit={create} aria-labelledby="recurring-member-title">
            <h3 id="recurring-member-title" className="font-semibold text-sand-50">
              <Phrase>{'Pay another member regularly'}</Phrase>
            </h3>
            <Schedule
              idPrefix="recurring-member"
              amount={amount}
              every={every}
              note={note}
              onAmount={setAmount}
              onEvery={setEvery}
              onNote={setNote}
            />
            <Button type="submit" disabled={busy || !/^[1-9][0-9]*$/.test(amount)}>
              <Phrase>{'Create share code'}</Phrase>
            </Button>
          </form>
          <form className="grid content-start gap-3" onSubmit={accept} aria-labelledby="recurring-accept-title">
            <h3 id="recurring-accept-title" className="font-semibold text-sand-50">
              <Phrase>{'Receive a recurring transfer'}</Phrase>
            </h3>
            <label className="grid gap-1 text-sm" htmlFor="recurring-code">
              <span>
                <Phrase>{'Share code'}</Phrase>
              </span>
              <input
                id="recurring-code"
                className={`${inputClass} font-mono uppercase`}
                value={code}
                maxLength={8}
                autoComplete="off"
                onChange={(event) => setCode(event.target.value.toUpperCase())}
              />
            </label>
            <Button type="submit" disabled={busy || code.trim().length !== 8}>
              <Phrase>{'Accept'}</Phrase>
            </Button>
          </form>
        </div>
      )}
    </Card>
  );
}

/**
 * The guild Bank tab's "Pay into the guild bank regularly" form (#167). The server checks fresh guild membership when
 * it is set up and again before every payment; the transfer is then managed on the bank page.
 */
export function GuildRecurringForm({ guildId, enabled }: { guildId: string; enabled: boolean }) {
  const [amount, setAmount] = useState('');
  const [every, setEvery] = useState<RecurringEvery>('month');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  if (!enabled) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await call('/recurring', {
        action: 'create',
        target: 'guild',
        guildId,
        amount,
        every,
        ...(note.trim() ? { note } : {}),
      });
      setAmount('');
      setNote('');
      setNotice('Set up. The first payment is made within a minute; pause or cancel it on your bank page.');
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card as="section" aria-labelledby="guild-recurring" className="panel grid gap-3 p-6">
      <h2 id="guild-recurring" className="eyebrow">
        <Phrase>{'Pay into the guild bank regularly'}</Phrase>
      </h2>
      <p className="text-sm text-sand-300">
        <Phrase>
          {
            'For guild dues or shared costs: the same amount from your own bank every week or every month. You must still be in the guild on each payment date.'
          }
        </Phrase>
      </p>
      {(error || notice) && (
        <p
          role={error ? 'alert' : 'status'}
          className={`text-sm ${error ? 'text-status-danger' : 'text-status-success'}`}
        >
          {error ?? notice}
        </p>
      )}
      <form className="grid gap-3 sm:grid-cols-3 sm:items-end" onSubmit={(event) => void submit(event)}>
        <Schedule
          idPrefix="guild-recurring"
          amount={amount}
          every={every}
          note={note}
          onAmount={setAmount}
          onEvery={setEvery}
          onNote={setNote}
        />
        <Button type="submit" disabled={busy || !/^[1-9][0-9]*$/.test(amount)}>
          <Phrase>{'Set up recurring transfer'}</Phrase>
        </Button>
      </form>
    </Card>
  );
}
