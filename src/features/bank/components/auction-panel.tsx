'use client';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import type { PublicAuction, PublicBankLot } from '../contracts';
import { bankCall as call, formatSolaris as format } from './bank-api';
import { ItemFacts } from './item-facts';
import { useFormat } from '../../../lib/i18n/use-format';

/** How long a new auction runs. The server accepts 1 to 168 hours; these are the choices offered. */
const DURATIONS = [1, 6, 12, 24, 48, 72, 168] as const;

/** Gear lots (`g:`) hold one piece each and are auctioned one at a time; stackable lots can be split. */
const isGear = (entry: PublicBankLot) => entry.lot.startsWith('g:');

const STATE_TEXT: Record<PublicAuction['state'], string> = {
  listing: 'Being listed',
  open: 'Open',
  settling: 'Finishing the sale',
  sold: 'Sold',
  closing: 'Returning the item',
  closed: 'Ended without a sale',
};

const YOU_TEXT: Record<PublicAuction['you'], string | null> = {
  seller: 'Your auction',
  top: 'You are winning',
  outbid: 'You were outbid',
  none: null,
};

function timeLeft(endsAt: number, now: number): string {
  const minutes = Math.max(0, Math.round((endsAt - now) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? `${hours} h ${minutes % 60} min` : `${Math.floor(hours / 24)} d ${hours % 24} h`;
}

/**
 * The auction house on the bank page (#147). Members list one item from their bank with a minimum bid and a duration,
 * and bid Solaris from their bank on other members' auctions. Every bid's Solaris stays reserved in the bidder's bank
 * until they are outbid or the auction ends; the server re-checks everything and names the revision each bid saw.
 */
export function AuctionPanel({
  enabled,
  lots,
  solaris,
  onBankChanged,
}: {
  enabled: boolean;
  lots: PublicBankLot[];
  solaris: string;
  onBankChanged(): Promise<void>;
}) {
  const fmt = useFormat();
  const [board, setBoard] = useState<PublicAuction[]>([]);
  const [mine, setMine] = useState<PublicAuction[]>([]);
  const [bids, setBids] = useState<Record<string, string>>({});
  const [lot, setLot] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [minBid, setMinBid] = useState('');
  const [hours, setHours] = useState<number>(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  // A retried listing after a network failure reuses its key, so it can never list the item twice.
  const key = useRef<string | null>(null);

  const reload = async () => {
    try {
      const data = await call<{ board: PublicAuction[]; mine: PublicAuction[] }>('/auctions');
      setBoard(data.board);
      setMine(data.mine);
      setNow(Date.now());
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
    }
  };

  const available = lots.filter((entry) => entry.available > 0);
  const picked = available.find((entry) => entry.lot === lot);

  const list = (event: React.FormEvent) => {
    event.preventDefault();
    if (!picked) return;
    key.current ??= crypto.randomUUID();
    void run(async () => {
      await call('/auctions', {
        action: 'list',
        lot: picked.lot,
        quantity: isGear(picked) ? 1 : Number(quantity),
        minBid,
        hours,
        idempotencyKey: key.current,
      });
      key.current = null;
      setLot('');
      setQuantity('1');
      setMinBid('');
      return 'Your auction is listed. The item stays reserved in your bank until it ends.';
    });
  };

  const bid = (auction: PublicAuction) =>
    run(async () => {
      await call('/auctions', {
        action: 'bid',
        id: auction.id,
        rev: auction.rev,
        amount: bids[auction.id] ?? auction.nextBid,
      });
      setBids((current) => ({ ...current, [auction.id]: '' }));
      return 'Bid placed. The Solaris stays reserved in your bank until you are outbid or the auction ends.';
    });

  const withdraw = (auction: PublicAuction) =>
    run(async () => {
      await call('/auctions', { action: 'withdraw', id: auction.id });
      return 'Auction withdrawn. The item is back in your bank.';
    });

  return (
    <Card as="section" aria-labelledby="bank-auctions" className="panel grid gap-5 p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="bank-auctions" className="eyebrow">
          <Phrase>{'Auction house'}</Phrase>
        </h2>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => void reload()}>
          <Phrase>{'Refresh'}</Phrase>
        </Button>
      </div>
      <p className="text-sm text-sand-300">
        <Phrase>
          {
            'Sell items from your bank to the highest bidder. Bids come from your bank and stay reserved until you are outbid or the auction ends; the winner gets the item in their bank and the seller gets the Solaris.'
          }
        </Phrase>
      </p>
      {error && (
        <p role="alert" className="text-sm text-spice-300">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-sand-100">
          <Phrase>{notice}</Phrase>
        </p>
      )}

      <div className="grid gap-3">
        <h3 className="font-semibold text-sand-50">
          <Phrase>{'Open auctions'}</Phrase>
        </h3>
        {board.length === 0 ? (
          <p className="text-sm text-sand-500">
            <Phrase>{'No auctions are open right now.'}</Phrase>
          </p>
        ) : (
          <ul className="grid gap-3" data-auction-board>
            {board.map((auction) => (
              <li key={auction.id} className="grid gap-2 border-b border-sand-200/10 pb-3">
                <span className="text-sand-100">
                  {auction.quantity} × {auction.item.name} <ItemFacts item={auction.item} />
                </span>
                <span className="text-xs text-sand-400">
                  <Phrase>{'Seller'}</Phrase> {auction.sellerName} · <Phrase>{'Ends in'}</Phrase>{' '}
                  {timeLeft(auction.endsAt, now)} · {auction.bids} <Phrase>{'bids'}</Phrase>
                  {YOU_TEXT[auction.you] && (
                    <>
                      {' · '}
                      <Phrase>{YOU_TEXT[auction.you]!}</Phrase>
                    </>
                  )}
                </span>
                <span className="text-sm text-sand-200">
                  {auction.topBid ? (
                    <>
                      <Phrase>{'Top bid'}</Phrase> {format(auction.topBid)} Solaris ({auction.topBidderName})
                    </>
                  ) : (
                    <>
                      <Phrase>{'Minimum bid'}</Phrase> {format(auction.minBid)} Solaris
                    </>
                  )}
                </span>
                {enabled && auction.canBid && (
                  <form
                    className="flex flex-wrap items-end gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void bid(auction);
                    }}
                  >
                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                        <Phrase>{'Your bid'}</Phrase> ({format(solaris)} <Phrase>{'in your bank'}</Phrase>)
                      </span>
                      <input
                        inputMode="numeric"
                        autoComplete="off"
                        className="w-48"
                        aria-label={`Bid on ${auction.item.name}`}
                        placeholder={format(auction.nextBid)}
                        value={bids[auction.id] ?? ''}
                        disabled={busy}
                        onChange={(event) =>
                          setBids((current) => ({
                            ...current,
                            [auction.id]: event.target.value.replace(/[^0-9]/g, '').slice(0, 13),
                          }))
                        }
                      />
                    </label>
                    <Button type="submit" variant="primary" disabled={busy}>
                      <Phrase>{'Bid'}</Phrase>
                    </Button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {enabled && (
        <form className="grid gap-3" onSubmit={list}>
          <h3 className="font-semibold text-sand-50">
            <Phrase>{'Sell an item'}</Phrase>
          </h3>
          {available.length === 0 ? (
            <p className="text-sm text-sand-500">
              <Phrase>{'No items in your bank to sell. Deposit some first.'}</Phrase>
            </p>
          ) : (
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                  <Phrase>{'Item'}</Phrase>
                </span>
                <select value={lot} disabled={busy} onChange={(event) => setLot(event.target.value)}>
                  <option value="">—</option>
                  {available.map((entry) => (
                    <option key={entry.lot} value={entry.lot}>
                      {entry.item.name} ({entry.available})
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                  <Phrase>{'Quantity'}</Phrase>
                </span>
                <input
                  inputMode="numeric"
                  className="w-24"
                  value={quantity}
                  disabled={busy || !picked || isGear(picked)}
                  onChange={(event) => setQuantity(event.target.value.replace(/[^0-9]/g, '').slice(0, 7))}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                  <Phrase>{'Minimum bid'}</Phrase>
                </span>
                <input
                  inputMode="numeric"
                  autoComplete="off"
                  className="w-40"
                  value={minBid}
                  disabled={busy}
                  onChange={(event) => setMinBid(event.target.value.replace(/[^0-9]/g, '').slice(0, 13))}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                  <Phrase>{'Runs for'}</Phrase>
                </span>
                <select value={hours} disabled={busy} onChange={(event) => setHours(Number(event.target.value))}>
                  {DURATIONS.map((value) => (
                    <option key={value} value={value}>
                      {value < 24 ? `${value} h` : `${value / 24} d`}
                    </option>
                  ))}
                </select>
              </label>
              <Button type="submit" variant="primary" disabled={busy || !picked || !minBid || Number(minBid) < 1}>
                <Phrase>{'List for auction'}</Phrase>
              </Button>
            </div>
          )}
        </form>
      )}

      <div className="grid gap-3">
        <h3 className="font-semibold text-sand-50">
          <Phrase>{'Your auctions'}</Phrase>
        </h3>
        {mine.length === 0 ? (
          <p className="text-sm text-sand-500">
            <Phrase>{'You have not sold or bid on anything yet.'}</Phrase>
          </p>
        ) : (
          <ul className="grid gap-2 text-sm" data-auction-history>
            {mine.map((auction) => (
              <li key={auction.id} className="grid gap-0.5 border-b border-sand-200/10 pb-2">
                <span className="text-sand-100">
                  {auction.quantity} × {auction.item.name} · <Phrase>{STATE_TEXT[auction.state]}</Phrase>
                  {YOU_TEXT[auction.you] && (
                    <>
                      {' · '}
                      <Phrase>{YOU_TEXT[auction.you]!}</Phrase>
                    </>
                  )}
                </span>
                <span className="text-xs text-sand-400">
                  {auction.topBid ? (
                    <>
                      <Phrase>{auction.state === 'sold' ? 'Sold for' : 'Top bid'}</Phrase> {format(auction.topBid)}{' '}
                      Solaris
                      {auction.topBidderName ? ` (${auction.topBidderName})` : ''}
                    </>
                  ) : (
                    <>
                      <Phrase>{'Minimum bid'}</Phrase> {format(auction.minBid)} Solaris
                    </>
                  )}
                  {' · '}
                  {fmt.dateTime(auction.state === 'open' ? auction.endsAt : auction.updatedAt)}
                </span>
                {auction.waitingOn === 'VAULT_FULL' && (
                  <span className="text-xs text-spice-300">
                    <Phrase>{'Waiting for room in the winner’s bank.'}</Phrase>
                  </span>
                )}
                {auction.canWithdraw && (
                  <span>
                    <Button type="button" variant="ghost" disabled={busy} onClick={() => void withdraw(auction)}>
                      <Phrase>{'Withdraw'}</Phrase>
                    </Button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
