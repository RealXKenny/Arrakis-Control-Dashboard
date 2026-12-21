'use client';
import { useRef, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import type { BankPageTrade, PublicBankLot, PublicTrade, PublicTradeSide, TradePreview } from '../contracts';
import { bankCall as call, formatSolaris as format } from './bank-api';
import { ItemFacts } from './item-facts';
import { useFormat } from '../../../lib/i18n/use-format';

const MAX_LINES = 10;

const STATE_TEXT: Record<PublicTrade['state'], string> = {
  offering: 'Reserving your side',
  open: 'Waiting for the other player',
  answering: 'The other player is answering',
  answered: 'Waiting for the proposer to accept',
  settling: 'Completing',
  completed: 'Completed',
  cancelling: 'Cancelling',
  cancelled: 'Cancelled',
};

const CANCEL_TEXT: Record<string, string> = {
  proposer: 'Cancelled by the proposer.',
  partner: 'Declined by the other player.',
  expired: 'Expired after 24 hours.',
  system: 'Stopped before it started.',
};

/**
 * The second confirmation of a large trade (#168): the Solaris changing hands in both directions and the threshold,
 * above both sides' lists, with a box the member must tick. Nothing is sent until they do.
 */
function LargeTradeSummary({
  trade,
  checked,
  onChecked,
}: {
  trade: BankPageTrade;
  checked: boolean;
  onChecked(value: boolean): void;
}) {
  const fmt = useFormat();
  const large = trade.large!;
  return (
    <div className="grid gap-2 text-sm">
      <p>
        <Phrase>{'Solaris changing hands'}</Phrase>:{' '}
        <strong className="font-mono">{format(large.solaris, fmt.locale)}</strong> · <Phrase>{'You give'}</Phrase>{' '}
        <span className="font-mono">{format(trade.youGive.solaris, fmt.locale)}</span> · <Phrase>{'You get'}</Phrase>{' '}
        <span className="font-mono">{format(trade.youGet?.solaris ?? '0', fmt.locale)}</span>
      </p>
      <p className="text-xs text-sand-400">
        <Phrase>{'Trades from this amount need a second confirmation from both players'}</Phrase>:{' '}
        <span className="font-mono">{format(large.threshold, fmt.locale)}</span>
      </p>
      <label className="flex items-start gap-2">
        <input
          type="checkbox"
          className="mt-1"
          checked={checked}
          onChange={(event) => onChecked(event.target.checked)}
        />
        <span>
          <Phrase>{'I checked both sides. Once accepted, the trade cannot be undone.'}</Phrase>
        </span>
      </label>
    </div>
  );
}

type Offer = { solaris: string; items: Array<{ lot: string; quantity: number }> };
type Picks = { solaris: string; quantities: Record<string, string> };
const emptyPicks: Picks = { solaris: '', quantities: {} };

function toOffer(picks: Picks, lots: PublicBankLot[]): Offer | null {
  const solaris = picks.solaris === '' ? '0' : picks.solaris;
  if (!/^(0|[1-9][0-9]{0,12})$/.test(solaris)) return null;
  const items: Offer['items'] = [];
  for (const lot of lots) {
    const quantity = Number(picks.quantities[lot.lot] ?? 0);
    if (!quantity) continue;
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > lot.available) return null;
    items.push({ lot: lot.lot, quantity });
  }
  return items.length > MAX_LINES ? null : { solaris, items };
}

const isEmpty = (offer: Offer) => offer.solaris === '0' && offer.items.length === 0;

function SideList({ side, empty }: { side: PublicTradeSide | null; empty: string }) {
  if (!side || (side.solaris === '0' && side.items.length === 0))
    return (
      <p className="text-sm text-sand-500">
        <Phrase>{empty}</Phrase>
      </p>
    );
  return (
    <ul className="grid gap-1 text-sm text-sand-100">
      {side.solaris !== '0' && (
        <li>
          {format(side.solaris)} <Phrase>{'Solaris'}</Phrase>
        </li>
      )}
      {side.items.map((line, index) => (
        <li key={index} className="grid">
          <span>
            {line.quantity} × {line.item.name}
          </span>
          <ItemFacts item={line.item} />
        </li>
      ))}
    </ul>
  );
}

/** Pick what to give from the member's own bank: Solaris and units of stored lots (gear one whole piece). */
function OfferPicker({
  id,
  lots,
  solaris,
  picks,
  onChange,
  disabled,
}: {
  id: string;
  lots: PublicBankLot[];
  solaris: string;
  picks: Picks;
  onChange(picks: Picks): void;
  disabled: boolean;
}) {
  const available = lots.filter((lot) => lot.available > 0);
  return (
    <div className="grid gap-3">
      <label className="flex flex-col gap-2">
        <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
          <Phrase>{'Solaris from your bank'}</Phrase> ({format(solaris)})
        </span>
        <input
          id={`${id}-solaris`}
          inputMode="numeric"
          autoComplete="off"
          className="w-48"
          value={picks.solaris}
          disabled={disabled}
          onChange={(event) => onChange({ ...picks, solaris: event.target.value.replace(/[^0-9]/g, '').slice(0, 13) })}
        />
      </label>
      {available.length === 0 ? (
        <p className="text-sm text-sand-500">
          <Phrase>{'No items in your bank to offer. Deposit some first.'}</Phrase>
        </p>
      ) : (
        <ul className="grid gap-2">
          {available.map((lot) => {
            const gear = lot.item.durability !== null || lot.item.augments > 0;
            const value = picks.quantities[lot.lot] ?? '';
            const set = (next: string) => onChange({ ...picks, quantities: { ...picks.quantities, [lot.lot]: next } });
            return (
              <li
                key={lot.lot}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200/10 px-4 py-2"
              >
                <span className="grid">
                  <span className="text-sand-50">
                    {lot.item.name} <span className="text-sand-300">× {format(lot.available)}</span>
                  </span>
                  <ItemFacts item={lot.item} />
                </span>
                {gear ? (
                  <label className="flex items-center gap-2 text-sm text-sand-200">
                    <input
                      type="checkbox"
                      checked={value === '1'}
                      disabled={disabled}
                      onChange={(event) => set(event.target.checked ? '1' : '')}
                    />
                    <Phrase>{'Offer'}</Phrase>
                  </label>
                ) : (
                  <input
                    aria-label={`How many ${lot.item.name} to offer`}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="0"
                    className="w-24"
                    value={value}
                    disabled={disabled}
                    onChange={(event) => {
                      const digits = event.target.value.replace(/[^0-9]/g, '').slice(0, 7);
                      set(digits && Number(digits) > lot.available ? String(lot.available) : digits);
                    }}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

type Confirming =
  | { kind: 'create'; offer: Offer }
  | { kind: 'answer'; offer: Offer; preview: TradePreview }
  | { kind: 'accept'; trade: BankPageTrade }
  /** The second confirmation of a large trade (#168): the proposer's accept, or the partner's confirm. */
  | { kind: 'large'; trade: BankPageTrade }
  | { kind: 'cancel'; trade: BankPageTrade };

/**
 * Trades between two members' banks. The proposer reserves their side and shares a code; the other player looks it
 * up, reserves their side, and the proposer accepts the exact deal. Nothing goes through the game.
 */
export function TradePanel({
  enabled,
  lots,
  solaris,
  initial,
  onBankChanged,
}: {
  enabled: boolean;
  lots: PublicBankLot[];
  solaris: string;
  initial: BankPageTrade[];
  onBankChanged(): Promise<void>;
}) {
  const fmt = useFormat();
  const [trades, setTrades] = useState(initial);
  const [mine, setMine] = useState<Picks>(emptyPicks);
  const [answer, setAnswer] = useState<Picks>(emptyPicks);
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState<TradePreview | null>(null);
  const [confirming, setConfirming] = useState<Confirming | null>(null);
  // The large-trade summary (#168) needs this ticked before its Confirm button works.
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // A retried proposal after a network failure reuses its key, so it can never open two trades.
  const key = useRef<string | null>(null);

  const reload = async () => {
    try {
      setTrades((await call<{ trades: BankPageTrade[] }>('/trades')).trades);
    } catch (caught) {
      setError((caught as Error).message);
    }
    await onBankChanged();
  };

  const run = async (action: () => Promise<string>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      setNotice(await action());
      await reload();
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
      setConfirming(null);
    }
  };

  const confirm = (next: Confirming) => {
    setError(null);
    setNotice(null);
    setChecked(false);
    setConfirming(next);
  };

  const submit = (pending: Confirming) =>
    run(async () => {
      if (pending.kind === 'create') {
        key.current ??= crypto.randomUUID();
        try {
          const { trade } = await call<{ trade: PublicTrade }>('/trades', {
            action: 'create',
            ...pending.offer,
            idempotencyKey: key.current,
          });
          setMine(emptyPicks);
          key.current = null;
          return trade.code ? `Trade created. Share the code ${trade.code} with the other player.` : 'Trade created.';
        } catch (caught) {
          if ((caught as { code?: string }).code !== 'NETWORK') key.current = null;
          throw caught;
        }
      }
      if (pending.kind === 'answer') {
        await call('/trades', { action: 'answer', code: code.trim(), rev: pending.preview.rev, ...pending.offer });
        setPreview(null);
        setCode('');
        setAnswer(emptyPicks);
        return 'Your side is reserved. The trade completes when the other player accepts.';
      }
      if (pending.kind === 'large' && pending.trade.role === 'partner') {
        await call('/trades', { action: 'confirm', id: pending.trade.id, rev: pending.trade.rev });
        return 'Confirmed a second time. The other player can accept the trade now.';
      }
      if (pending.kind === 'accept' || pending.kind === 'large') {
        const { trade } = await call<{ trade: PublicTrade }>('/trades', {
          action: 'accept',
          id: pending.trade.id,
          rev: pending.trade.rev,
          // Sent only from the large-trade summary: this is the proposer's second confirmation.
          ...(pending.kind === 'large' ? { confirmLarge: true } : {}),
        });
        return trade.state === 'completed'
          ? 'Trade completed. Both banks are updated.'
          : 'Accepted. The trade finishes as soon as both banks have room.';
      }
      await call('/trades', { action: 'cancel', id: pending.trade.id });
      return 'Trade cancelled. Everything reserved went back to the banks.';
    });

  const lookUp = () =>
    run(async () => {
      const result = await call<{ preview: TradePreview }>('/trades', { action: 'lookup', code: code.trim() });
      setPreview(result.preview);
      return `Trade found from ${result.preview.proposerName}. Choose what you give back.`;
    });

  const myOffer = toOffer(mine, lots);
  const answerOffer = toOffer(answer, lots);

  return (
    <Card as="section" aria-labelledby="bank-trades" className="panel grid gap-5 p-6">
      <div>
        <h2 id="bank-trades" className="eyebrow">
          <Phrase>{'Trade with another player'}</Phrase>
        </h2>
        <p className="mt-2 max-w-prose text-xs text-sand-400">
          <Phrase>
            {
              'Trades move Solaris and items between two banks, never through the game, so neither of you needs to log out. What you offer is reserved in your bank until the trade completes or is cancelled. Open trades expire after 24 hours.'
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

      {confirming && (
        <div className="grid gap-3 rounded-xl border border-spice-400/60 p-4" aria-labelledby="trade-confirm">
          <h3 id="trade-confirm" className="font-semibold text-sand-50">
            {confirming.kind === 'create' && <Phrase>{'Reserve this and create the trade?'}</Phrase>}
            {confirming.kind === 'answer' && <Phrase>{'Reserve your side and send it?'}</Phrase>}
            {confirming.kind === 'accept' && <Phrase>{'Accept this trade? It cannot be undone.'}</Phrase>}
            {confirming.kind === 'cancel' && <Phrase>{'Cancel this trade?'}</Phrase>}
            {confirming.kind === 'large' && <Phrase>{'Large trade: confirm a second time'}</Phrase>}
          </h3>
          {confirming.kind === 'large' && confirming.trade.large && (
            <LargeTradeSummary trade={confirming.trade} checked={checked} onChecked={setChecked} />
          )}
          {(confirming.kind === 'create' || confirming.kind === 'answer') && (
            <SideList
              side={{
                solaris: confirming.offer.solaris,
                items: confirming.offer.items.map((line) => ({
                  item: lots.find((lot) => lot.lot === line.lot)!.item,
                  quantity: line.quantity,
                })),
              }}
              empty="You give nothing."
            />
          )}
          {(confirming.kind === 'accept' || confirming.kind === 'large') && (
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <p className="eyebrow">
                  <Phrase>{'You give'}</Phrase>
                </p>
                <SideList side={confirming.trade.youGive} empty="Nothing." />
              </div>
              <div>
                <p className="eyebrow">
                  <Phrase>{'You get'}</Phrase>
                </p>
                <SideList side={confirming.trade.youGet} empty="Nothing." />
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="primary"
              disabled={busy || (confirming.kind === 'large' && !checked)}
              onClick={() =>
                // A large trade's accept opens the second confirmation instead of sending (#168).
                confirming.kind === 'accept' && confirming.trade.large
                  ? confirm({ kind: 'large', trade: confirming.trade })
                  : void submit(confirming)
              }
            >
              {busy ? <Phrase>{'Working...'}</Phrase> : <Phrase>{'Confirm'}</Phrase>}
            </Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setConfirming(null)}>
              <Phrase>{'Back'}</Phrase>
            </Button>
          </div>
        </div>
      )}

      {enabled && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="grid content-start gap-3">
            <h3 className="font-semibold text-sand-50">
              <Phrase>{'Start a trade'}</Phrase>
            </h3>
            <OfferPicker
              id="trade-offer"
              lots={lots}
              solaris={solaris}
              picks={mine}
              onChange={setMine}
              disabled={busy}
            />
            <Button
              type="button"
              variant="primary"
              className="justify-self-start"
              disabled={busy || !myOffer || isEmpty(myOffer)}
              onClick={() => myOffer && confirm({ kind: 'create', offer: myOffer })}
            >
              <Phrase>{'Create trade'}</Phrase>
            </Button>
          </div>

          <div className="grid content-start gap-3">
            <h3 className="font-semibold text-sand-50">
              <Phrase>{'Answer a trade'}</Phrase>
            </h3>
            <form
              className="flex flex-wrap items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void lookUp();
              }}
            >
              <label className="flex flex-col gap-2">
                <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                  <Phrase>{'Trade code'}</Phrase>
                </span>
                <input
                  autoComplete="off"
                  className="w-40 font-mono uppercase"
                  value={code}
                  disabled={busy}
                  onChange={(event) => {
                    setCode(
                      event.target.value
                        .replace(/[^A-Za-z0-9]/g, '')
                        .slice(0, 8)
                        .toUpperCase(),
                    );
                    setPreview(null);
                  }}
                />
              </label>
              <Button type="submit" disabled={busy || code.length !== 8}>
                <Phrase>{'Find trade'}</Phrase>
              </Button>
            </form>
            {preview && (
              <div className="grid gap-3 rounded-xl border border-sand-200/10 p-4">
                <p className="text-sm text-sand-200">
                  <strong className="text-sand-50">{preview.proposerName}</strong> <Phrase>{'gives you'}</Phrase>:
                </p>
                <SideList side={preview.youGet} empty="Nothing. They are asking for something." />
                <p className="text-sm text-sand-200">
                  <Phrase>{'You give'}</Phrase>:
                </p>
                <OfferPicker
                  id="trade-answer"
                  lots={lots}
                  solaris={solaris}
                  picks={answer}
                  onChange={setAnswer}
                  disabled={busy}
                />
                <Button
                  type="button"
                  variant="primary"
                  className="justify-self-start"
                  disabled={
                    busy ||
                    !answerOffer ||
                    (isEmpty(answerOffer) && preview.youGet.solaris === '0' && preview.youGet.items.length === 0)
                  }
                  onClick={() => answerOffer && confirm({ kind: 'answer', offer: answerOffer, preview })}
                >
                  <Phrase>{'Send my side'}</Phrase>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-2">
        <h3 className="font-semibold text-sand-50">
          <Phrase>{'Your trades'}</Phrase>
        </h3>
        {trades.length === 0 ? (
          <p className="text-sm text-sand-500">
            <Phrase>{'No trades yet.'}</Phrase>
          </p>
        ) : (
          <ul className="grid gap-3">
            {trades.map((trade) => (
              <li key={trade.id} className="grid gap-3 rounded-xl border border-sand-200/10 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sand-100">
                    {trade.otherName ? (
                      <>
                        <Phrase>{'With'}</Phrase> <strong className="text-sand-50">{trade.otherName}</strong>
                      </>
                    ) : (
                      <Phrase>{'No partner yet'}</Phrase>
                    )}
                    {' · '}
                    <span className={trade.state === 'cancelled' ? 'text-spice-300' : 'text-sand-300'}>
                      <Phrase>{STATE_TEXT[trade.state]}</Phrase>
                    </span>
                  </span>
                  {trade.code && (
                    <span className="text-sm text-sand-300">
                      <Phrase>{'Code'}</Phrase>{' '}
                      <code className="font-mono text-base tracking-widest text-sand-50">{trade.code}</code>
                    </span>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="eyebrow">
                      <Phrase>{'You give'}</Phrase>
                    </p>
                    <SideList side={trade.youGive} empty="Nothing." />
                  </div>
                  <div>
                    <p className="eyebrow">
                      <Phrase>{'You get'}</Phrase>
                    </p>
                    <SideList side={trade.youGet} empty={trade.youGet ? 'Nothing.' : 'Not answered yet.'} />
                  </div>
                </div>
                <p className="text-xs text-sand-400">
                  {fmt.dateTime(trade.updatedAt)}
                  {trade.state === 'cancelled' && trade.cancelledBy ? ` · ${CANCEL_TEXT[trade.cancelledBy]}` : ''}
                  {trade.waitingOn === 'VAULT_FULL' ? ' · Waiting for room in a bank.' : ''}
                  {trade.waitingOn === 'BALANCE_LIMIT' ? ' · Waiting until a bank can hold the Solaris.' : ''}
                  {trade.state === 'open' || trade.state === 'answered'
                    ? ` · Expires ${fmt.dateTime(trade.expiresAt)}`
                    : ''}
                </p>
                {trade.large && trade.state === 'answered' && (
                  <p className="text-sm text-spice-300">
                    {trade.large.partnerConfirmed && trade.role === 'partner' ? (
                      <Phrase>{'Large trade: you confirmed a second time. The other player can accept now.'}</Phrase>
                    ) : trade.large.partnerConfirmed ? (
                      <Phrase>{'Large trade: the other player confirmed a second time.'}</Phrase>
                    ) : trade.role === 'partner' ? (
                      <Phrase>{'Large trade: confirm it a second time before the other player can accept.'}</Phrase>
                    ) : (
                      <Phrase>{'Large trade: waiting for the other player to confirm a second time.'}</Phrase>
                    )}
                  </p>
                )}
                {(trade.canAccept || trade.canCancel || trade.canConfirm) && (
                  <div className="flex flex-wrap gap-2">
                    {trade.canConfirm && enabled && (
                      <Button
                        type="button"
                        variant="primary"
                        disabled={busy}
                        onClick={() => confirm({ kind: 'large', trade })}
                      >
                        <Phrase>{'Confirm large trade'}</Phrase>
                      </Button>
                    )}
                    {trade.canAccept && enabled && (
                      <Button
                        type="button"
                        variant="primary"
                        disabled={busy}
                        onClick={() => confirm({ kind: 'accept', trade })}
                      >
                        <Phrase>{'Accept'}</Phrase>
                      </Button>
                    )}
                    {trade.canCancel && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => confirm({ kind: 'cancel', trade })}
                      >
                        {trade.role === 'partner' ? <Phrase>{'Back out'}</Phrase> : <Phrase>{'Cancel'}</Phrase>}
                      </Button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
