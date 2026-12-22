import { Phrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { MARKET_OWNERS, MARKET_SORTS, marketHref, parseMarketQuery } from '../../../features/market/normalize';
import { formatDecimalFor } from '../../../lib/format';
import { loadMarket } from '../../../features/market/server/load';
import { requireSession } from '../../../features/auth/server/session';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { RetryNotice } from '../../../components/ui/retry-notice';
import { MostWantedCard } from '../../../features/market/components/most-wanted-card';
import { PriceIndexCard } from '../../../features/market/components/price-index-card';
import { MarketTable } from '../../../features/market/components/market-table';
import { recordSearch } from '../../../features/market/server/planner-store';
import { requestLocale } from '../../../features/language/server/locale';

export const metadata: Metadata = { title: 'Market' };

const SORT_LABELS = { listed: 'Most listed', price: 'Lowest price', name: 'Name' } as const;
const OWNER_LABELS = { all: 'All listings', mine: 'My listings' } as const;

export default async function MarketPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const locale = await requestLocale(session.user.id);
  const query = parseMarketQuery(await searchParams);
  const result = await loadMarket(query, session);
  // N049: private recent-search history. Best effort; a history failure never affects the market page.
  if (query.q && query.page === 1) await recordSearch(session.user.id, query.q);

  return (
    <>
      <PageHeader eyebrow="CHOAM exchange" title="Market">
        <div className="flex flex-wrap items-center gap-4">
          {result.status === 'ok' && (
            <p className="font-mono text-xs uppercase tracking-widest text-sand-400">
              {formatDecimalFor(locale, String(result.data.total))} <Phrase>{'listings'}</Phrase>
            </p>
          )}
          <Link href="/market/planner" prefetch={false} className="btn btn-ghost">
            <Phrase>{'Market planner'}</Phrase>
          </Link>
          <Link href="/market/crafting" prefetch={false} className="btn btn-ghost">
            <Phrase>{'Crafting cost'}</Phrase>
          </Link>
        </div>
      </PageHeader>

      {!query.q && query.page === 1 && (
        <Suspense fallback={null}>
          <PriceIndexCard />
          <MostWantedCard />
        </Suspense>
      )}

      {/* Plain GET form: search, sort and filter live in the URL, so no client JS is needed. */}
      <form action="/market" method="get" className="mb-8 grid gap-4 sm:grid-cols-[1fr_auto_auto_auto]">
        <label className="grid gap-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-sand-400">
          <Phrase>{'Search'}</Phrase>
          <input
            type="search"
            name="q"
            defaultValue={query.q}
            maxLength={128}
            placeholder="Item, category or template ID"
            className="h-11 rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 text-sm font-normal normal-case tracking-normal text-sand-50 placeholder:text-sand-600"
          />
        </label>
        <label className="grid gap-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-sand-400">
          <Phrase>{'Sort'}</Phrase>
          <select
            name="sort"
            defaultValue={query.sort}
            className="h-11 rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 text-sm font-normal normal-case tracking-normal text-sand-50"
          >
            {MARKET_SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {SORT_LABELS[sort]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-sand-400">
          <Phrase>{'Show'}</Phrase>
          <select
            name="owner"
            defaultValue={query.owner}
            className="h-11 rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 text-sm font-normal normal-case tracking-normal text-sand-50"
          >
            {MARKET_OWNERS.map((owner) => (
              <option key={owner} value={owner}>
                {OWNER_LABELS[owner]}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" className="btn btn-primary self-end">
          <Phrase>{'Apply'}</Phrase>
        </Button>
      </form>

      {result.status === 'limited' && (
        <Notice tone="warn" title="Slow down, traveller">
          <Phrase>{'Too many market reads from your connection. Try again in'}</Phrase> {result.retryAfter} seconds.
        </Notice>
      )}
      {result.status === 'unavailable' && <RetryNotice title="Market unavailable" message={result.message} />}
      {result.status === 'ok' && (
        <>
          {result.stale && <RetryNotice savedAt={result.stale.savedAt} message={result.stale.message} />}
          {result.data.items.length === 0 && (
            <div className="mb-6">
              <Notice title="No matching listings">
                <Phrase>{'Adjust the search or filters to see more of the market.'}</Phrase>
              </Notice>
            </div>
          )}
          {result.data.items.length > 0 && <MarketTable items={result.data.items} />}
          <nav aria-label="Market pages" className="mt-8 flex items-center justify-between gap-4">
            {result.data.page > 1 ? (
              <Link href={marketHref(query, { page: result.data.page - 1 })} rel="prev" className="btn btn-ghost">
                <Phrase>{'Previous'}</Phrase>
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            <span aria-live="polite" className="font-mono text-xs uppercase tracking-widest text-sand-400">
              <Phrase>{'Page'}</Phrase> {result.data.page} <Phrase>{'of'}</Phrase> {result.data.pageCount}
            </span>
            {result.data.page < result.data.pageCount ? (
              <Link href={marketHref(query, { page: result.data.page + 1 })} rel="next" className="btn btn-ghost">
                <Phrase>{'Next'}</Phrase>
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
          </nav>
        </>
      )}
    </>
  );
}
