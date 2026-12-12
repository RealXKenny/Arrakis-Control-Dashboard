'use client';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import {
  BANK_FAILURE_TEXT,
  type BankReadiness,
  type BankView,
  type DepositCandidate,
  type PublicBankItem,
  type PublicBankLot,
  type PublicBankTransfer,
} from '../contracts';

/** Browser client for `/api/v2/bank`. Everything is validated again on the server; this only transports. */
async function call<T>(path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/v2/bank${path}`, {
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

const format = (value: string | number) => {
  try {
    return BigInt(value).toLocaleString('en-US');
  } catch {
    return '0';
  }
};

const STATE_TEXT: Record<string, string> = {
  created: 'Starting',
  debit_sent: 'Taking from your character',
  credit_sent: 'Sending to your character',
  game_applied: 'Finishing',
  needs_reconciliation: 'Waiting for an administrator',
  completed: 'Done',
  failed: 'Not moved',
};

function ItemFacts({ item }: { item: PublicBankItem }) {
  return (
    <span className="text-xs text-sand-400">
      <Phrase>{'Grade'}</Phrase> {item.quality}
      {item.durability && (
        <>
          {' · '}
          <Phrase>{'Durability'}</Phrase> {Math.round(item.durability.current)} / {Math.round(item.durability.max)}
        </>
      )}
      {item.augments > 0 && (
        <>
          {' · '}
          {item.augments} <Phrase>{'augments'}</Phrase>
        </>
      )}
    </span>
  );
}

function Check({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span aria-hidden="true" className={ok ? 'text-status-success' : 'text-spice-300'}>
        {ok ? '✓' : '✗'}
      </span>
      <span>{children}</span>
    </li>
  );
}

type Pending =
  | { kind: 'deposit' | 'withdrawal'; asset: 'solaris'; amount: string }
  | { kind: 'deposit'; asset: 'item'; rowId: string; quantity: number; name: string }
  | { kind: 'withdrawal'; asset: 'item'; lot: string; quantity: number; name: string };

const signature = (pending: Pending) => JSON.stringify(pending);

function describe(pending: Pending) {
  const what =
    pending.asset === 'solaris' ? `${format(pending.amount)} Solaris` : `${pending.quantity} × ${pending.name}`;
  return pending.kind === 'deposit' ? `Put ${what} in your bank?` : `Send ${what} back to your character?`;
}

/** Counter for one stack: how many units to move, at most `max`. Gear always moves as one whole piece. */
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

/**
 * The player bank: Solaris and items from the member's offline character, kept in their dashboard vault. Nothing
 * moves until the member confirms; the server re-checks the character, that it is offline, and the item itself.
 */
export function BankPanel({ initial }: { initial: BankView }) {
  const [bank, setBank] = useState(initial);
  const [readiness, setReadiness] = useState<BankReadiness | null>(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<Pending | null>(null);
  const [amount, setAmount] = useState('');
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  // A retry after a network failure reuses the key, so the server can never move anything twice.
  const keys = useRef(new Map<string, string>());

  const check = useCallback(async () => {
    setChecking(true);
    try {
      setReadiness((await call<{ readiness: BankReadiness }>('/readiness')).readiness);
    } catch {
      setReadiness(null); // every transfer still checks everything itself
    } finally {
      setChecking(false);
    }
  }, []);
  const reload = useCallback(async () => {
    try {
      setBank((await call<{ bank: BankView }>('')).bank);
    } catch (caught) {
      setError((caught as Error).message);
    }
  }, []);
  useEffect(() => {
    if (initial.enabled) void check();
  }, [initial.enabled, check]);

  const ready = Boolean(bank.enabled && readiness?.linked && readiness.offline);

  const submit = async (pending: Pending) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    const id = signature(pending);
    const key = keys.current.get(id) ?? crypto.randomUUID();
    keys.current.set(id, key);
    try {
      const { transfer } = await call<{ transfer: PublicBankTransfer }>('/transfers', {
        ...pending,
        ...('name' in pending ? { name: undefined } : {}),
        idempotencyKey: key,
      });
      keys.current.delete(id);
      setNotice(
        transfer.state === 'completed'
          ? 'Done.'
          : (BANK_FAILURE_TEXT[transfer.failureCode ?? ''] ?? STATE_TEXT[transfer.state] ?? transfer.state),
      );
      setAmount('');
      setQuantities({});
      await Promise.all([reload(), check()]);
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

  const solarisValid =
    /^[1-9][0-9]{0,11}$/.test(amount) &&
    ((readiness?.gameSolaris != null && BigInt(amount) <= BigInt(readiness.gameSolaris)) ||
      BigInt(amount) <= BigInt(bank.solaris));

  return (
    <div className="grid gap-6">
      {!bank.enabled && (
        <p
          role="status"
          className="rounded-xl border border-spice-400/60 bg-spice-500/10 px-4 py-3 text-sm text-sand-100"
        >
          <Phrase>
            {
              'The bank is switched off on this server. Deposits and withdrawals are refused until an administrator enables it. Anything already in your bank stays yours.'
            }
          </Phrase>
        </p>
      )}

      {bank.enabled && (
        <Card as="section" aria-labelledby="bank-ready" className="panel p-5">
          <h2 id="bank-ready" className="eyebrow">
            <Phrase>{'Before you start'}</Phrase>
          </h2>
          {readiness ? (
            <ul className="mt-3 grid gap-1 text-sm text-sand-200" aria-live="polite">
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
            <p className="mt-3 text-sm text-sand-400" aria-live="polite">
              {checking ? <Phrase>{'Checking...'}</Phrase> : <Phrase>{'Could not check your character.'}</Phrase>}
            </p>
          )}
          <p className="mt-3 max-w-prose text-xs text-sand-400">
            <Phrase>
              {
                'The bank only works while your character is offline, because the game would otherwise overwrite the change. Items you withdraw appear the next time you join.'
              }
            </Phrase>
          </p>
          <Button type="button" className="btn btn-ghost mt-3" disabled={checking} onClick={() => void check()}>
            {checking ? <Phrase>{'Checking...'}</Phrase> : <Phrase>{'Check again'}</Phrase>}
          </Button>
        </Card>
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
        <Card as="section" aria-labelledby="bank-confirm" className="panel border-spice-400/60 p-5">
          <h2 id="bank-confirm" className="font-semibold text-sand-50">
            {describe(confirming)}
          </h2>
          {confirming.kind === 'withdrawal' && confirming.asset === 'item' && (
            <p className="mt-2 text-sm text-sand-300">
              <Phrase>
                {
                  'The bank gives back the same item, grade, augments and wear. If the game sets a different maximum durability, it is shown in your history.'
                }
              </Phrase>
            </p>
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

      <Card as="section" aria-labelledby="bank-solaris" className="panel p-6">
        <h2 id="bank-solaris" className="eyebrow">
          <Phrase>{'Solaris'}</Phrase>
        </h2>
        <p className="mt-3 text-3xl font-bold text-sand-50">
          {format(bank.solaris)} <Phrase>{'Solaris'}</Phrase>
        </p>
        <p className="text-sm text-sand-400">
          <Phrase>{'In your bank.'}</Phrase>{' '}
          {BigInt(bank.solarisReserved) > 0n && (
            <>
              {format(bank.solarisReserved)} <Phrase>{'on the way to your character'}</Phrase>.
            </>
          )}{' '}
          <Phrase>{'On your character'}</Phrase>:{' '}
          <strong className="text-sand-50">
            {readiness?.gameSolaris != null ? format(readiness.gameSolaris) : '—'}
          </strong>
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
              disabled={!ready || busy}
              onChange={(event) => setAmount(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))}
            />
          </label>
          <Button
            type="button"
            variant="primary"
            disabled={!ready || busy || !solarisValid}
            onClick={() => ask({ kind: 'deposit', asset: 'solaris', amount })}
          >
            <Phrase>{'Deposit to bank'}</Phrase>
          </Button>
          <Button
            type="button"
            disabled={!ready || busy || !solarisValid}
            onClick={() => ask({ kind: 'withdrawal', asset: 'solaris', amount })}
          >
            <Phrase>{'Withdraw to character'}</Phrase>
          </Button>
        </form>
      </Card>

      <Card as="section" aria-labelledby="bank-items" className="panel p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="bank-items" className="eyebrow">
            <Phrase>{'Stored items'}</Phrase>
          </h2>
          <span className="text-xs text-sand-400">
            {bank.lots.length} / {bank.maxLots}
          </span>
        </div>
        {bank.lots.length === 0 ? (
          <p className="mt-3 text-sm text-sand-500">
            <Phrase>{'Nothing stored yet. Deposit items from your backpack below.'}</Phrase>
          </p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {bank.lots.map((lot: PublicBankLot) => {
              const id = `lot:${lot.lot}`;
              const gear = lot.item.durability !== null || lot.item.augments > 0;
              const units = gear ? lot.available : quantityFor(id, lot.available);
              return (
                <li
                  key={lot.lot}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200/10 px-4 py-3"
                >
                  <span className="grid">
                    <span className="font-semibold text-sand-50">
                      {lot.item.name} <span className="text-sand-300">× {format(lot.available)}</span>
                    </span>
                    <ItemFacts item={lot.item} />
                    {lot.reserved > 0 && (
                      <span className="text-xs text-sand-400">
                        {lot.reserved} <Phrase>{'on the way to your character'}</Phrase>
                      </span>
                    )}
                  </span>
                  {lot.available > 0 && (
                    <span className="flex items-center gap-2">
                      {!gear && (
                        <Quantity
                          label={`How many ${lot.item.name} to withdraw`}
                          max={lot.available}
                          value={quantities[id] ?? String(lot.available)}
                          onChange={(value) => setQuantities((all) => ({ ...all, [id]: value }))}
                        />
                      )}
                      <Button
                        type="button"
                        disabled={!ready || busy || units < 1}
                        onClick={() =>
                          ask({ kind: 'withdrawal', asset: 'item', lot: lot.lot, quantity: units, name: lot.item.name })
                        }
                      >
                        <Phrase>{'Withdraw'}</Phrase>
                      </Button>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card as="section" aria-labelledby="bank-backpack" className="panel p-6">
        <h2 id="bank-backpack" className="eyebrow">
          <Phrase>{'Your backpack'}</Phrase>
        </h2>
        <p className="mt-2 max-w-prose text-xs text-sand-400">
          <Phrase>
            {
              'Only backpack items can be deposited. Unequip gear first. Gear keeps its grade, wear and augments; resources of the same kind and grade are stored together.'
            }
          </Phrase>
        </p>
        {!readiness?.inventory ? (
          <p className="mt-3 text-sm text-sand-500">
            {readiness?.linked === false ? (
              <Phrase>{'Link your game character to see its backpack.'}</Phrase>
            ) : (
              <Phrase>{'Your backpack could not be read right now.'}</Phrase>
            )}
          </p>
        ) : readiness.inventory.length === 0 ? (
          <p className="mt-3 text-sm text-sand-500">
            <Phrase>{'Your backpack is empty.'}</Phrase>
          </p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {readiness.inventory.map((row: DepositCandidate) => {
              const id = `row:${row.rowId}`;
              const units = row.stackable ? quantityFor(id, row.stack) : row.stack;
              return (
                <li
                  key={row.rowId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200/10 px-4 py-3"
                >
                  <span className="grid">
                    <span className="font-semibold text-sand-50">
                      {row.item.name} <span className="text-sand-300">× {format(row.stack)}</span>
                    </span>
                    <ItemFacts item={row.item} />
                    {row.blocked && <span className="text-xs text-spice-300">{row.blocked}</span>}
                  </span>
                  {!row.blocked && (
                    <span className="flex items-center gap-2">
                      {row.stackable && (
                        <Quantity
                          label={`How many ${row.item.name} to deposit`}
                          max={row.stack}
                          value={quantities[id] ?? String(row.stack)}
                          onChange={(value) => setQuantities((all) => ({ ...all, [id]: value }))}
                        />
                      )}
                      <Button
                        type="button"
                        disabled={!ready || busy || units < 1}
                        onClick={() =>
                          ask({
                            kind: 'deposit',
                            asset: 'item',
                            rowId: row.rowId,
                            quantity: units,
                            name: row.item.name,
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

      <Card as="section" aria-labelledby="bank-history" className="panel p-6">
        <h2 id="bank-history" className="eyebrow">
          <Phrase>{'Recent bank transfers'}</Phrase>
        </h2>
        {bank.transfers.length === 0 ? (
          <p className="mt-3 text-sm text-sand-500">
            <Phrase>{'No transfers yet.'}</Phrase>
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 text-sm">
            {bank.transfers.map((row) => (
              <li key={row.id} className="grid gap-0.5 border-b border-sand-200/10 pb-2">
                <span className="text-sand-100">
                  {row.kind === 'deposit' ? <Phrase>{'Deposit'}</Phrase> : <Phrase>{'Withdrawal'}</Phrase>}{' '}
                  {row.asset === 'solaris' ? `${format(row.amount)} Solaris` : `${row.amount} × ${row.itemName}`}
                  {' · '}
                  <span className={row.state === 'failed' ? 'text-spice-300' : 'text-sand-300'}>
                    {STATE_TEXT[row.state] ?? row.state}
                  </span>
                </span>
                <span className="text-xs text-sand-400">
                  {new Date(row.updatedAt).toLocaleString()}
                  {row.state !== 'completed' && row.failureCode && BANK_FAILURE_TEXT[row.failureCode]
                    ? ` · ${BANK_FAILURE_TEXT[row.failureCode]}`
                    : ''}
                  {row.restoreNote ? ` · ${row.restoreNote}` : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
