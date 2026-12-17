import { Phrase } from '../../../../lib/i18n/context';
import type { Metadata } from 'next';
import Link from 'next/link';
import { requireSession } from '../../../../features/auth/server/session';
import { Notice, PageHeader } from '../../../../components/ui/page-header';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { formatDecimalFor } from '../../../../lib/format';
import { AppError } from '../../../../lib/errors';
import { requestLocale } from '../../../../features/language/server/locale';
import {
  COMPARE_MAX,
  COMPARE_MIN,
  compareHref,
  compareRows,
  parseCompareItems,
  withCompareItem,
  type CompareKey,
  type CompareView,
} from '../../../../features/market/compare';
import { readComparison } from '../../../../features/market/server/compare';
import { searchMarket } from '../../../../features/market/server/history-lookup';
import { CompareLink } from '../../../../features/market/components/compare-link';

export const metadata: Metadata = { title: 'Compare items' };

const GROUPS = { stats: 'Stats', materials: 'Materials', market: 'Market' } as const;
const PRICE_ROWS = new Set([
  'Lowest ask',
  'Lowest player ask',
  'Lowest broker ask',
  'Units listed',
  '30-day low',
  '30-day high',
]);

/**
 * Compare two to four market items side by side (#169). Everything lives in the link (`?items=`), so the page is
 * server-rendered, works without JavaScript and can be shared. `q` searches the exchange to add an item.
 */
export default async function MarketComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const locale = await requestLocale(session.user.id);
  const params = await searchParams;
  const keys = parseCompareItems(params.items);
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const q = (rawQuery ?? '').trim().slice(0, 64);

  let view: CompareView | null = null;
  let failure: string | null = null;
  if (keys.length >= COMPARE_MIN) {
    try {
      view = await readComparison(session.user.id, keys);
    } catch (error) {
      failure =
        error instanceof AppError && error.expose ? error.message : 'The comparison could not be read right now.';
    }
  }
  let matches: Awaited<ReturnType<typeof searchMarket>> = null;
  let searchFailed = false;
  if (q.length >= 2) {
    try {
      matches = await searchMarket(q);
    } catch {
      searchFailed = true;
    }
  }
  const nameOf = (key: CompareKey) =>
    view?.items.find((item) => item.templateId === key.templateId && item.grade === key.grade)?.name ??
    matches?.find((item) => item.templateId === key.templateId && item.grade === key.grade)?.name ??
    key.templateId;
  const rows = view ? compareRows(view) : [];

  return (
    <>
      <PageHeader eyebrow="CHOAM exchange" title="Compare items">
        <Link href="/market" className="btn btn-ghost">
          <Phrase>{'Back to market'}</Phrase>
        </Link>
      </PageHeader>

      <div className="grid min-w-0 gap-6">
        <Card as="section" className="panel grid min-w-0 gap-4 p-6" aria-labelledby="compare-items">
          <h2 id="compare-items" className="text-base">
            <Phrase>{'Items to compare'}</Phrase>
          </h2>
          <p className="text-sm text-sand-400">
            <Phrase>
              {'Pick two to four items. Anything the game or the dashboard cannot read shows as Unknown.'}
            </Phrase>
          </p>
          {keys.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Compared items">
              {keys.map((key) => (
                <li
                  key={`${key.templateId}:${key.grade}`}
                  className="flex items-center gap-2 rounded-lg border border-sand-200/20 px-3 py-1 text-sm"
                >
                  <span>
                    {nameOf(key)}
                    {key.grade !== null && <span className="ml-1 font-mono text-xs text-sand-400">G{key.grade}</span>}
                  </span>
                  <Link
                    href={compareHref(keys.filter((other) => other !== key))}
                    prefetch={false}
                    className="text-xs text-sand-300 underline"
                    aria-label={`Remove ${nameOf(key)} from the comparison`}
                  >
                    <Phrase>{'Remove'}</Phrase>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <form
            method="get"
            action="/market/compare"
            className="flex flex-wrap items-end gap-2"
            aria-label="Find an item"
          >
            {keys.length > 0 && (
              <input
                type="hidden"
                name="items"
                value={keys
                  .map((key) => (key.grade === null ? key.templateId : `${key.templateId}:${key.grade}`))
                  .join(',')}
              />
            )}
            <label className="grid min-w-56 flex-1 gap-1 text-sm">
              <span>
                <Phrase>{'Find an item'}</Phrase>
              </span>
              <input
                name="q"
                type="search"
                defaultValue={q}
                minLength={2}
                maxLength={64}
                className="rounded-md border border-sand-200/20 bg-obsidian-950/60 px-3 py-2"
              />
            </label>
            <Button type="submit" className="btn btn-ghost">
              <Phrase>{'Search'}</Phrase>
            </Button>
          </form>
          {searchFailed && <Notice tone="warn" title="The exchange search is unavailable right now." />}
          {matches && (
            <ul className="grid gap-2" aria-label="Search results">
              {matches
                .filter((item) => item.templateId)
                .slice(0, 10)
                .map((item) => {
                  const key = { templateId: item.templateId, grade: item.grade };
                  const added = keys.some((other) => other.templateId === key.templateId && other.grade === key.grade);
                  return (
                    <li
                      key={`${item.templateId}:${item.grade}`}
                      className="flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <span>
                        {item.name}
                        {item.grade !== null && (
                          <span className="ml-1 font-mono text-xs text-sand-400">G{item.grade}</span>
                        )}
                      </span>
                      {added ? (
                        <span className="text-xs text-sand-400">
                          <Phrase>{'In the comparison'}</Phrase>
                        </span>
                      ) : (
                        <Link
                          href={compareHref(withCompareItem(keys, key))}
                          prefetch={false}
                          className="btn btn-ghost"
                          aria-label={`Add ${item.name} to the comparison`}
                        >
                          <Phrase>{'Add'}</Phrase>
                        </Link>
                      )}
                    </li>
                  );
                })}
              {matches.length === 0 && (
                <li className="text-sm text-sand-400">
                  <Phrase>{'No items match that search.'}</Phrase>
                </li>
              )}
            </ul>
          )}
          {keys.length >= COMPARE_MAX && (
            <p className="text-xs text-sand-400">
              <Phrase>{'Four items is the most. Adding another replaces the first one.'}</Phrase>
            </p>
          )}
          {keys.length >= COMPARE_MIN && <CompareLink href={compareHref(keys)} />}
        </Card>

        {failure && <Notice tone="warn" title={failure} />}
        {keys.length > 0 && keys.length < COMPARE_MIN && (
          <Notice tone="info" title="Add one more item to see the comparison." />
        )}

        {view && (
          <Card as="section" className="panel min-w-0 overflow-x-auto p-6" aria-labelledby="compare-table">
            <h2 id="compare-table" className="text-base">
              <Phrase>{'Side by side'}</Phrase>
            </h2>
            {view.catalog !== 'ok' && (
              <p className="mt-2 text-sm text-status-warn">
                <Phrase>{'The game’s item catalog could not be read, so item stats show as Unknown.'}</Phrase>
              </p>
            )}
            <table className="mt-4 w-full min-w-[32rem] text-sm">
              <caption className="sr-only">
                <Phrase>{'Compared items'}</Phrase>
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="text-left text-sand-400">
                    <span className="sr-only">
                      <Phrase>{'Detail'}</Phrase>
                    </span>
                  </th>
                  {view.items.map((item) => (
                    <th key={`${item.templateId}:${item.grade}`} scope="col" className="text-left">
                      {item.name ?? item.templateId}
                    </th>
                  ))}
                </tr>
              </thead>
              {(['stats', 'materials', 'market'] as const).map((group) => (
                <tbody key={group}>
                  <tr>
                    <th
                      colSpan={view.items.length + 1}
                      scope="colgroup"
                      className="pt-4 text-left text-xs uppercase tracking-widest text-sand-400"
                    >
                      <Phrase>{GROUPS[group]}</Phrase>
                    </th>
                  </tr>
                  {rows
                    .filter((row) => row.group === group)
                    .map((row) => (
                      <tr key={row.label} className="border-t border-sand-200/10">
                        <th scope="row" className="py-2 pr-4 text-left font-normal text-sand-300">
                          <Phrase>{row.label}</Phrase>
                        </th>
                        {row.cells.map((cell, index) => (
                          <td key={index} className={`py-2 pr-4${PRICE_ROWS.has(row.label) ? ' font-mono' : ''}`}>
                            {cell === null ? (
                              <span className="text-sand-400">
                                <Phrase>{'Unknown'}</Phrase>
                              </span>
                            ) : PRICE_ROWS.has(row.label) ? (
                              formatDecimalFor(locale, cell)
                            ) : (
                              cell
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              ))}
            </table>
            <p className="mt-4 text-xs text-sand-400">
              <Phrase>
                {
                  'Prices are the current sell orders and the lows the dashboard observed over 30 days, not quotes. The game does not publish recipes, so materials are unknown.'
                }
              </Phrase>
            </p>
          </Card>
        )}
      </div>
    </>
  );
}
