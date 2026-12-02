'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Button } from '../../../../components/ui/button';
import { Card } from '../../../../components/ui/card';

type Listing = {
  id: string;
  title: string;
  author: string;
  publishedAt: string;
  moderation: { status: 'hidden' | 'removed'; reason: string; at: string } | null;
  expiresAt: number | null;
  expired: boolean;
};

/** #22: moderators hide (temporarily) or remove listings with a reason the owner sees, and can restore them. */
export function MarketplaceModeration({ initial }: { initial: Listing[] }) {
  const [listings, setListings] = useState(initial);
  const [filter, setFilter] = useState<'all' | 'moderated' | 'expired'>('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const shown = useMemo(
    () =>
      listings.filter(
        (listing) =>
          (filter === 'all' || (filter === 'moderated' ? listing.moderation : listing.expired)) &&
          `${listing.title} ${listing.author} ${listing.id}`.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [listings, filter, query],
  );

  async function act(id: string, action: 'hide' | 'remove' | 'restore') {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/v2/moderation/marketplace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action === 'restore' ? { id, action } : { id, action, reason }),
      });
      const data = (await response.json().catch(() => null)) as { listings?: Listing[]; error?: string } | null;
      if (!response.ok || !data?.listings) {
        setError(data?.error ?? 'The change was not saved.');
        return;
      }
      setListings(data.listings);
      setOpen(null);
      setReason('');
    } catch {
      setError('The dashboard could not be reached.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        <label className="grid gap-1 text-sm text-sand-200">
          Show
          <select
            className="min-h-11 rounded-md border border-sand-200/20 bg-obsidian-900 px-3"
            value={filter}
            onChange={(event) => setFilter(event.target.value as typeof filter)}
          >
            <option value="all">All listings</option>
            <option value="moderated">Hidden or removed</option>
            <option value="expired">Expired</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm text-sand-200">
          Search
          <input
            className="min-h-11 rounded-md border border-sand-200/20 bg-obsidian-900 px-3"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
      {shown.length === 0 && <p className="text-sm text-sand-400">No listings match.</p>}
      <ul className="grid gap-3">
        {shown.map((listing) => (
          <li key={listing.id}>
            <Card as="div" className="panel grid gap-2 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/bases/${listing.id}`} className="font-semibold text-sand-50 hover:underline">
                  {listing.title}
                </Link>
                <span className="text-xs text-sand-400">
                  by {listing.author} · {new Date(listing.publishedAt).toLocaleDateString()}
                  {listing.expired && ' · expired'}
                </span>
              </div>
              {listing.moderation && (
                <p className="text-sm text-status-warn">
                  {listing.moderation.status === 'hidden' ? 'Hidden' : 'Removed'}: {listing.moderation.reason}
                </p>
              )}
              {open === listing.id ? (
                <form
                  className="grid gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                  }}
                >
                  <label className="grid gap-1 text-sm text-sand-200">
                    Reason (the owner sees this)
                    <input
                      className="min-h-11 rounded-md border border-sand-200/20 bg-obsidian-900 px-3"
                      value={reason}
                      minLength={5}
                      maxLength={500}
                      required
                      onChange={(event) => setReason(event.target.value)}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      disabled={busy || reason.trim().length < 5}
                      onClick={() => void act(listing.id, 'hide')}
                    >
                      Hide
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      disabled={busy || reason.trim().length < 5}
                      onClick={() => void act(listing.id, 'remove')}
                    >
                      Remove
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setOpen(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {listing.moderation ? (
                    <Button type="button" disabled={busy} onClick={() => void act(listing.id, 'restore')}>
                      Restore
                    </Button>
                  ) : (
                    <Button type="button" onClick={() => (setOpen(listing.id), setReason(''))}>
                      Hide or remove…
                    </Button>
                  )}
                </div>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
