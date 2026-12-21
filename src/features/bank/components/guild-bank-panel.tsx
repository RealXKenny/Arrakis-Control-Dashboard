'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { GuildBankLimitsCard } from './guild-bank-limits';
import { GuildBankGoalCard } from './guild-bank-goal';
import {
  GUILD_BANK_FAILURE_TEXT,
  type GuildBankView,
  type PublicBankItem,
  type PublicBankLot,
  type PublicGuildMove,
  type PublicGuildRequest,
} from '../contracts';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { HistoryDownload } from './history-download';
import { GuildRecurringForm } from './recurring-panel';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

/** Browser client for `/api/v2/guilds/<guild>/bank`. Everything is checked again on the server; this only transports. */
async function call<T>(url: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    throw Object.assign(new Error('Could not reach the server. Check your connection and try again.'), {
      code: 'NETWORK',
    });
  }
  const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; code?: string } & T;
  if (!response.ok || data.ok === false)
    throw Object.assign(new Error(data.error ?? 'Something went wrong. Please try again.'), {
      code: data.code ?? 'ERROR',
    });
  return data;
}

const format = (fmt: Formatters, value: string | number) => {
  try {
    return fmt.integer(value);
  } catch {
    return '0';
  }
};

const isGear = (item: PublicBankItem) => item.durability !== null || item.augments > 0;

const what = (fmt: Formatters, asset: 'solaris' | 'item', amount: string, itemName: string | null) =>
  asset === 'solaris' ? `${format(fmt, amount)} Solaris` : `${amount} × ${itemName ?? 'item'}`;

type Pending =
  | { action: 'deposit' | 'withdraw' | 'request'; asset: 'solaris'; amount: string; note?: string }
  | {
      action: 'deposit' | 'withdraw' | 'request';
      asset: 'item';
      lot: string;
      quantity: number;
      name: string;
      note?: string;
    }
  | { action: 'approve' | 'deny' | 'cancel'; requestId: string; label: string; reason?: string };

function question(fmt: Formatters, pending: Pending): string {
  if ('requestId' in pending) {
    if (pending.action === 'approve') return `Approve ${pending.label}? It goes to their bank right away.`;
    if (pending.action === 'deny') return `Deny ${pending.label}?`;
    return `Cancel your request for ${pending.label}?`;
  }
  const thing =
    pending.asset === 'solaris' ? `${format(fmt, pending.amount)} Solaris` : `${pending.quantity} × ${pending.name}`;
  if (pending.action === 'deposit') return `Move ${thing} from your bank into the guild bank?`;
  if (pending.action === 'withdraw') return `Take ${thing} from the guild bank into your bank?`;
  return `Ask the guild officers for ${thing}?`;
}

const MOVE_STATE: Record<PublicGuildMove['state'], string> = {
  created: 'Starting',
  reserved: 'Finishing',
  completed: 'Done',
  failed: 'Not moved',
};
const REQUEST_STATE: Record<PublicGuildRequest['status'], string> = {
  pending: 'Waiting for an officer',
  approved: 'Approved',
  failed: 'Approved, but nothing moved',
  denied: 'Denied',
  cancelled: 'Cancelled',
};

function Quantity({
  max,
  value,
  onChange,
  label,
}: {
  max: number;
  value: string;
  onChange(v: string): void;
  label: string;
}) {
  return (
    <input
      aria-label={label}
      inputMode="numeric"
      autoComplete="off"
      className="w-24"
      value={value}
      onChange={(event) => {
        const digits = event.target.value.replace(/[^0-9]/g, '').slice(0, 7);
        onChange(digits && Number(digits) > max ? String(max) : digits);
      }}
    />
  );
}

function ItemLine({ lot, extra }: { lot: PublicBankLot; extra?: string }) {
  const fmt = useFormat();
  return (
    <span className="grid">
      <span className="font-semibold text-sand-50">
        {lot.item.name} <span className="text-sand-300">× {format(fmt, lot.available)}</span>
      </span>
      <span className="text-xs text-sand-400">
        <Phrase>{'Grade'}</Phrase> {lot.item.quality}
        {lot.item.durability && (
          <>
            {' · '}
            <Phrase>{'Durability'}</Phrase> {Math.round(lot.item.durability.current)} /{' '}
            {Math.round(lot.item.durability.max)}
          </>
        )}
        {lot.item.augments > 0 && (
          <>
            {' · '}
            {lot.item.augments} <Phrase>{'augments'}</Phrase>
          </>
        )}
        {extra ? ` · ${extra}` : ''}
      </span>
    </span>
  );
}

/**
 * The guild bank: a shared vault beside each member's own bank. Members put Solaris and items in from their bank and ask
 * for withdrawals; the guild Leader and Officers take from it (into their own bank) and answer requests. Every move is
 * logged. Nothing here reaches a game character: members use their own bank for that.
 */
export function GuildBankPanel({ guildId }: { guildId: string }) {
  const fmt = useFormat();
  const url = `/api/v2/guilds/${encodeURIComponent(guildId)}/bank`;
  const tr = usePhrase();
  const [bank, setBank] = useState<GuildBankView | null>(null);
  const [olderLog, setOlderLog] = useState<PublicGuildMove[]>([]);
  const [olderMore, setOlderMore] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<Pending | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  // A retry after a network failure reuses the key, so the server can never move anything twice.
  const keys = useRef(new Map<string, string>());

  const reload = useCallback(async () => {
    try {
      setBank((await call<{ bank: GuildBankView }>(url)).bank);
      setOlderLog([]);
      setOlderMore(null);
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setLoading(false);
    }
  }, [url]);
  useEffect(() => {
    void reload();
  }, [reload]);

  const loadOlder = async () => {
    if (!bank) return;
    setBusy(true);
    try {
      const offset = bank.log.length + olderLog.length;
      const next = (await call<{ bank: GuildBankView }>(`${url}?offset=${offset}`)).bank;
      setOlderLog((rows) => [...rows, ...next.log]);
      setOlderMore(next.logHasMore);
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (pending: Pending) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    const id = JSON.stringify(pending);
    const moving = pending.action === 'deposit' || pending.action === 'withdraw';
    const key = moving ? (keys.current.get(id) ?? crypto.randomUUID()) : undefined;
    if (key) keys.current.set(id, key);
    const body =
      'requestId' in pending
        ? {
            action: pending.action,
            requestId: pending.requestId,
            ...(pending.action === 'deny' && pending.reason ? { reason: pending.reason } : {}),
          }
        : {
            action: pending.action,
            ...(pending.asset === 'solaris'
              ? { asset: 'solaris', amount: pending.amount }
              : { asset: 'item', lot: pending.lot, quantity: pending.quantity }),
            ...(pending.note ? { note: pending.note } : {}),
            ...(key ? { idempotencyKey: key } : {}),
          };
    try {
      const result = await call<{ move?: PublicGuildMove; request?: PublicGuildRequest; overLimit?: boolean }>(
        url,
        body,
      );
      keys.current.delete(id);
      const failure = result.move?.failureCode ?? result.request?.failureCode ?? null;
      setNotice(
        failure
          ? (GUILD_BANK_FAILURE_TEXT[failure] ?? 'Nothing moved.')
          : result.overLimit
            ? tr('That is over your daily withdrawal limit, so it now waits for another manager to approve it.')
            : pending.action === 'request'
              ? 'Request sent to the guild officers.'
              : 'Done.',
      );
      setAmount('');
      setNote('');
      setQuantities({});
      await reload();
    } catch (caught) {
      if ((caught as { code?: string }).code !== 'NETWORK') keys.current.delete(id);
      setError((caught as Error).message);
    } finally {
      setBusy(false);
      setConfirming(null);
    }
  };

  const ask = (pending: Pending) => {
    setError(null);
    setNotice(null);
    setConfirming(pending);
  };
  const quantityFor = (id: string, max: number) => {
    const value = Number(quantities[id] ?? String(max));
    return Number.isSafeInteger(value) && value >= 1 && value <= max ? value : 0;
  };

  if (!bank)
    return (
      <Card as="section" className="panel p-6" aria-busy={loading}>
        {loading ? (
          <SkeletonStatus>
            <Phrase>{'Loading the guild bank...'}</Phrase>
          </SkeletonStatus>
        ) : (
          <p role="alert" className="text-sm text-status-danger">
            {error ?? 'The guild bank could not be loaded. Refresh to try again.'}
          </p>
        )}
      </Card>
    );

  const open = bank.enabled && !busy;
  const amountValid = /^[1-9][0-9]{0,11}$/.test(amount);
  const trimmedNote = note.trim() || undefined;
  const log = [...bank.log, ...olderLog];
  const logHasMore = olderMore ?? bank.logHasMore;
  const pendingRequests = bank.requests.filter((row) => row.status === 'pending');

  return (
    <div className="grid gap-6">
      {!bank.enabled && (
        <p
          role="status"
          className="rounded-xl border border-spice-400/60 bg-spice-500/10 px-4 py-3 text-sm text-sand-100"
        >
          <Phrase>
            {
              'The bank is switched off on this server. Deposits and withdrawals are refused until an administrator enables it. Everything in the guild bank stays where it is.'
            }
          </Phrase>
        </p>
      )}

      {(error || notice) && (
        <p
          role={error ? 'alert' : 'status'}
          className={`text-sm ${error ? 'text-status-danger' : 'text-status-success'}`}
        >
          {error ?? notice}
        </p>
      )}

      {confirming && (
        <Card as="section" aria-labelledby="guild-bank-confirm" className="panel border-spice-400/60 p-5">
          <h2 id="guild-bank-confirm" className="font-semibold text-sand-50">
            {question(fmt, confirming)}
          </h2>
          {confirming.action === 'deny' && (
            <label className="mt-3 flex max-w-md flex-col gap-2">
              <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                <Phrase>{'Reason (optional)'}</Phrase>
              </span>
              <input
                maxLength={200}
                value={confirming.reason ?? ''}
                onChange={(event) => setConfirming({ ...confirming, reason: event.target.value })}
              />
            </label>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant="primary" disabled={busy} onClick={() => void submit(confirming)}>
              {busy ? <Phrase>{'Working...'}</Phrase> : <Phrase>{'Confirm'}</Phrase>}
            </Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setConfirming(null)}>
              <Phrase>{'Cancel'}</Phrase>
            </Button>
          </div>
        </Card>
      )}

      <Card as="section" aria-labelledby="guild-bank-solaris" className="panel p-6">
        <h2 id="guild-bank-solaris" className="eyebrow">
          <Phrase>{'Guild Solaris'}</Phrase>
        </h2>
        <p className="mt-3 text-3xl font-bold text-sand-50">
          {format(fmt, bank.solaris)} <Phrase>{'Solaris'}</Phrase>
        </p>
        <p className="text-sm text-sand-400">
          <Phrase>{'In your own bank'}</Phrase>:{' '}
          <strong className="text-sand-50">{format(fmt, bank.myBank.solaris)}</strong>
          {'. '}
          {bank.canManage ? (
            <Phrase>{'As a Leader or Officer you can take from the guild bank into your own bank.'}</Phrase>
          ) : (
            <Phrase>{'Only the Leader and Officers can take from the guild bank. Ask them below.'}</Phrase>
          )}
        </p>
        <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(event) => event.preventDefault()}>
          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              <Phrase>{'Amount (Solaris)'}</Phrase>
            </span>
            <input
              inputMode="numeric"
              autoComplete="off"
              value={amount}
              disabled={!open}
              onChange={(event) => setAmount(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))}
            />
          </label>
          <label className="flex min-w-[14rem] flex-1 flex-col gap-2">
            <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              <Phrase>{'Note for the log (optional)'}</Phrase>
            </span>
            <input maxLength={200} value={note} disabled={!open} onChange={(event) => setNote(event.target.value)} />
          </label>
          <Button
            type="button"
            variant="primary"
            disabled={!open || !amountValid || BigInt(amountValid ? amount : '0') > BigInt(bank.myBank.solaris)}
            onClick={() => ask({ action: 'deposit', asset: 'solaris', amount, note: trimmedNote })}
          >
            <Phrase>{'Deposit from my bank'}</Phrase>
          </Button>
          {bank.canManage ? (
            <Button
              type="button"
              disabled={!open || !amountValid || BigInt(amountValid ? amount : '0') > BigInt(bank.solaris)}
              onClick={() => ask({ action: 'withdraw', asset: 'solaris', amount, note: trimmedNote })}
            >
              <Phrase>{'Withdraw to my bank'}</Phrase>
            </Button>
          ) : (
            <Button
              type="button"
              disabled={!open || !amountValid}
              onClick={() => ask({ action: 'request', asset: 'solaris', amount, note: trimmedNote })}
            >
              <Phrase>{'Ask the officers'}</Phrase>
            </Button>
          )}
        </form>
      </Card>

      <GuildBankGoalCard
        bank={bank}
        disabled={busy}
        onSave={async (goal) => {
          setBusy(true);
          setError(null);
          setNotice(null);
          try {
            await call(url, { action: 'goal', ...goal });
            setNotice(tr('clear' in goal ? 'Savings goal removed.' : 'Savings goal saved.'));
            await reload();
            return true;
          } catch (caught) {
            setError((caught as Error).message);
            return false;
          } finally {
            setBusy(false);
          }
        }}
      />

      <GuildBankLimitsCard
        bank={bank}
        disabled={busy}
        onSave={async (limits) => {
          setBusy(true);
          setError(null);
          setNotice(null);
          try {
            await call(url, { action: 'limits', ...limits });
            setNotice(tr('Withdrawal limits saved.'));
            await reload();
            return true;
          } catch (caught) {
            setError((caught as Error).message);
            return false;
          } finally {
            setBusy(false);
          }
        }}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card as="section" aria-labelledby="guild-bank-items" className="panel p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="guild-bank-items" className="eyebrow">
              <Phrase>{'Guild items'}</Phrase>
            </h2>
            <span className="text-xs text-sand-400">
              {bank.lots.length} / {bank.maxLots}
            </span>
          </div>
          {bank.lots.length === 0 ? (
            <p className="mt-3 text-sm text-sand-500">
              <Phrase>{'The guild bank holds no items yet.'}</Phrase>
            </p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {bank.lots.map((lot) => {
                const id = `guild:${lot.lot}`;
                const units = isGear(lot.item) ? lot.available : quantityFor(id, lot.available);
                return (
                  <li
                    key={lot.lot}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200/10 px-4 py-3"
                  >
                    <ItemLine lot={lot} extra={lot.reserved > 0 ? `${lot.reserved} on the way out` : undefined} />
                    {lot.available > 0 && (
                      <span className="flex items-center gap-2">
                        {!isGear(lot.item) && (
                          <Quantity
                            label={`How many ${lot.item.name}`}
                            max={lot.available}
                            value={quantities[id] ?? String(lot.available)}
                            onChange={(value) => setQuantities((all) => ({ ...all, [id]: value }))}
                          />
                        )}
                        <Button
                          type="button"
                          disabled={!open || units < 1}
                          onClick={() =>
                            ask({
                              action: bank.canManage ? 'withdraw' : 'request',
                              asset: 'item',
                              lot: lot.lot,
                              quantity: units,
                              name: lot.item.name,
                              note: trimmedNote,
                            })
                          }
                        >
                          {bank.canManage ? <Phrase>{'Withdraw'}</Phrase> : <Phrase>{'Ask for it'}</Phrase>}
                        </Button>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card as="section" aria-labelledby="guild-bank-mine" className="panel p-6">
          <h2 id="guild-bank-mine" className="eyebrow">
            <Phrase>{'Items in your bank'}</Phrase>
          </h2>
          <p className="mt-2 max-w-prose text-xs text-sand-400">
            <Phrase>
              {
                'Put items in your own bank first (Assets → Bank), then move them to the guild here. Gear keeps its grade, wear and augments.'
              }
            </Phrase>
          </p>
          {bank.myBank.lots.length === 0 ? (
            <p className="mt-3 text-sm text-sand-500">
              <Phrase>{'Your bank holds no items.'}</Phrase>
            </p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {bank.myBank.lots.map((lot) => {
                const id = `mine:${lot.lot}`;
                const units = isGear(lot.item) ? lot.available : quantityFor(id, lot.available);
                return (
                  <li
                    key={lot.lot}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200/10 px-4 py-3"
                  >
                    <ItemLine lot={lot} />
                    {lot.available > 0 && (
                      <span className="flex items-center gap-2">
                        {!isGear(lot.item) && (
                          <Quantity
                            label={`How many ${lot.item.name} to give the guild`}
                            max={lot.available}
                            value={quantities[id] ?? String(lot.available)}
                            onChange={(value) => setQuantities((all) => ({ ...all, [id]: value }))}
                          />
                        )}
                        <Button
                          type="button"
                          disabled={!open || units < 1}
                          onClick={() =>
                            ask({
                              action: 'deposit',
                              asset: 'item',
                              lot: lot.lot,
                              quantity: units,
                              name: lot.item.name,
                              note: trimmedNote,
                            })
                          }
                        >
                          <Phrase>{'Deposit'}</Phrase>
                        </Button>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card as="section" aria-labelledby="guild-bank-requests" className="panel p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="guild-bank-requests" className="eyebrow">
            {bank.canManage ? <Phrase>{'Withdrawal requests'}</Phrase> : <Phrase>{'Your requests'}</Phrase>}
          </h2>
          {bank.canManage && pendingRequests.length > 0 && (
            <span className="text-xs text-sand-400">
              {pendingRequests.length} <Phrase>{'waiting'}</Phrase>
            </span>
          )}
        </div>
        {bank.requests.length === 0 ? (
          <p className="mt-3 text-sm text-sand-500">
            <Phrase>{'No requests.'}</Phrase>
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 text-sm">
            {bank.requests.map((row) => {
              const label = `${what(fmt, row.asset, row.amount, row.itemName)} for ${row.requesterName}`;
              return (
                <li
                  key={row.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200/10 px-4 py-3"
                >
                  <span className="grid gap-0.5">
                    <span className="text-sand-100">
                      <strong className="text-sand-50">{row.requesterName}</strong>{' '}
                      {what(fmt, row.asset, row.amount, row.itemName)}
                      {row.overLimit && (
                        <span className="ml-2 rounded-full border border-spice-400/60 px-2 py-0.5 text-xs text-spice-200">
                          <Phrase>{'Over daily limit'}</Phrase>
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-sand-400">
                      {REQUEST_STATE[row.status]}
                      {row.deciderName ? ` · ${row.deciderName}` : ''}
                      {row.reason ? ` · ${row.reason}` : ''}
                      {row.failureCode && GUILD_BANK_FAILURE_TEXT[row.failureCode]
                        ? ` · ${GUILD_BANK_FAILURE_TEXT[row.failureCode]}`
                        : ''}
                      {' · '}
                      {fmt.dateTime(row.createdAt)}
                    </span>
                    {row.note && <span className="text-xs text-sand-300">“{row.note}”</span>}
                  </span>
                  {row.status === 'pending' && (
                    <span className="flex flex-wrap gap-2">
                      {bank.canManage && !row.canDecide && row.mine && (
                        <span className="self-center text-xs text-sand-400">
                          <Phrase>{'Another manager must decide this one.'}</Phrase>
                        </span>
                      )}
                      {row.canDecide && (
                        <>
                          <Button
                            type="button"
                            variant="primary"
                            disabled={!open}
                            onClick={() => ask({ action: 'approve', requestId: row.id, label })}
                          >
                            <Phrase>{'Approve'}</Phrase>
                          </Button>
                          <Button
                            type="button"
                            disabled={!open}
                            onClick={() => ask({ action: 'deny', requestId: row.id, label })}
                          >
                            <Phrase>{'Deny'}</Phrase>
                          </Button>
                        </>
                      )}
                      {row.mine && (
                        <Button
                          type="button"
                          variant="ghost"
                          disabled={!open}
                          onClick={() =>
                            ask({
                              action: 'cancel',
                              requestId: row.id,
                              label: what(fmt, row.asset, row.amount, row.itemName),
                            })
                          }
                        >
                          <Phrase>{'Cancel request'}</Phrase>
                        </Button>
                      )}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card as="section" aria-labelledby="guild-bank-log" className="panel p-6">
        <h2 id="guild-bank-log" className="eyebrow">
          <Phrase>{'Deposit and withdrawal log'}</Phrase>
        </h2>
        {log.length === 0 ? (
          <p className="mt-3 text-sm text-sand-500">
            <Phrase>{'Nothing has moved yet.'}</Phrase>
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 text-sm">
            {log.map((row) => (
              <li key={row.id} className="grid gap-0.5 border-b border-sand-200/10 pb-2">
                <span className="text-sand-100">
                  {row.kind === 'deposit' ? (
                    <>
                      <strong className="text-sand-50">{row.memberName}</strong> <Phrase>{'deposited'}</Phrase>
                    </>
                  ) : row.fromRequest ? (
                    <>
                      <strong className="text-sand-50">{row.actorName}</strong> <Phrase>{'paid'}</Phrase>{' '}
                      <strong className="text-sand-50">{row.memberName}</strong>
                    </>
                  ) : (
                    <>
                      <strong className="text-sand-50">{row.actorName}</strong> <Phrase>{'withdrew'}</Phrase>
                    </>
                  )}{' '}
                  {what(fmt, row.asset, row.amount, row.itemName)}
                  {row.state !== 'completed' && (
                    <span className={row.state === 'failed' ? 'text-spice-300' : 'text-sand-300'}>
                      {' · '}
                      {MOVE_STATE[row.state]}
                    </span>
                  )}
                </span>
                <span className="text-xs text-sand-400">
                  {fmt.dateTime(row.createdAt)}
                  {row.overLimit && row.approvedByName && (
                    <>
                      {' · '}
                      <span className="text-spice-200">
                        <Phrase>{'Over daily limit, approved by'}</Phrase> {row.approvedByName}
                      </span>
                    </>
                  )}
                  {row.note ? ` · “${row.note}”` : ''}
                  {row.state === 'failed' && row.failureCode && GUILD_BANK_FAILURE_TEXT[row.failureCode]
                    ? ` · ${GUILD_BANK_FAILURE_TEXT[row.failureCode]}`
                    : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
        {logHasMore && (
          <Button type="button" variant="ghost" className="mt-3" disabled={busy} onClick={() => void loadOlder()}>
            <Phrase>{'Show older entries'}</Phrase>
          </Button>
        )}
      </Card>

      <GuildRecurringForm guildId={guildId} enabled={bank.enabled} />

      <HistoryDownload
        endpoint={`${url}/history`}
        prefix="guild-bank"
        description="Every deposit and withdrawal in these days, as a CSV file for your own records."
      />
    </div>
  );
}
