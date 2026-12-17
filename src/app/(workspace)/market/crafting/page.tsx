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
  CRAFT_COUNT_MAX,
  CRAFT_MATERIAL_MAX,
  CRAFT_QUANTITY_MAX,
  craftingHref,
  parseCraftingRecipe,
  withCraftItem,
  withMaterial,
  withoutMaterial,
  type CraftingView,
  type PriceLine,
} from '../../../../features/market/crafting';
import { compareParam } from '../../../../features/market/compare';
import { readCraftingCost } from '../../../../features/market/server/crafting';
import { searchMarket } from '../../../../features/market/server/history-lookup';
import { CompareLink } from '../../../../features/market/components/compare-link';

export const metadata: Metadata = { title: 'Crafting cost' };

const inputClass = 'rounded-md border border-sand-200/20 bg-obsidian-950/60 px-3 py-2';

/**
 * Crafting cost calculator (#142). The member picks the item and enters what one item takes (the game publishes no
 * recipes); the page prices the materials and the item at the exchange's current sell orders. Everything lives in
 * the link, so the page is server-rendered, works without JavaScript and can be shared. `q` searches the exchange.
 */
export default async function CraftingCostPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const locale = await requestLocale(session.user.id);
  const params = await searchParams;
  const recipe = parseCraftingRecipe(params);
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const q = (rawQuery ?? '').trim().slice(0, 64);
  const money = (value: string) => formatDecimalFor(locale, value);
  // Search links keep the search open, so several materials can be added from one search.
  const keepSearch = (href: string) =>
    q.length >= 2 ? `${href}${href.includes('?') ? '&' : '?'}${new URLSearchParams({ q })}` : href;

  let view: CraftingView | null = null;
  let failure: string | null = null;
  if (recipe.item && recipe.materials.length) {
    try {
      view = await readCraftingCost(session.user.id, recipe);
    } catch (error) {
      failure =
        error instanceof AppError && error.expose ? error.message : 'The calculation could not be read right now.';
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
  const names = new Map<string, string>();
  for (const item of matches ?? []) if (item.templateId) names.set(item.templateId.toLowerCase(), item.name);
  for (const line of view ? [view.item, ...view.materials] : [])
    if (line.name) names.set(line.templateId.toLowerCase(), line.name);
  const nameOf = (templateId: string) => names.get(templateId.toLowerCase()) ?? templateId;
  const compactMaterials = recipe.materials.map((entry) => `${entry.templateId}*${entry.quantity}`).join(',');
  const stateInputs = (
    <>
      {recipe.item && <input type="hidden" name="item" value={compareParam([recipe.item])} />}
      {recipe.count !== 1 && <input type="hidden" name="n" value={recipe.count} />}
      {compactMaterials && <input type="hidden" name="materials" value={compactMaterials} />}
    </>
  );

  const costCell = (line: PriceLine) => {
    if (line.status === 'priced') return <span className="font-mono">{money(line.cost!)}</span>;
    if (line.status === 'short')
      return (
        <span className="text-status-warn">
          <Phrase>{'Not enough listed'}</Phrase>{' '}
          <span className="font-mono text-xs">
            ({money(line.listed!)} / {money(line.quantity)})
          </span>
        </span>
      );
    return (
      <span className="text-sand-400">
        <Phrase>{line.status === 'none' ? 'None listed' : 'Unknown'}</Phrase>
      </span>
    );
  };

  return (
    <>
      <PageHeader eyebrow="CHOAM exchange" title="Crafting cost">
        <Link href="/market" className="btn btn-ghost">
          <Phrase>{'Back to market'}</Phrase>
        </Link>
      </PageHeader>

      <div className="grid min-w-0 gap-6">
        <Card as="section" className="panel grid min-w-0 gap-4 p-6" aria-labelledby="crafting-recipe">
          <h2 id="crafting-recipe" className="text-base">
            <Phrase>{'What you want to craft'}</Phrase>
          </h2>
          <p className="text-sm text-sand-400">
            <Phrase>
              {
                'The game does not publish recipes, so enter what one item takes. Materials and the item are priced at the cheapest sell orders listed now.'
              }
            </Phrase>
          </p>
          <p className="text-sm">
            <span className="text-sand-300">
              <Phrase>{'Item'}</Phrase>:
            </span>{' '}
            {recipe.item ? (
              <>
                {nameOf(recipe.item.templateId)}
                {recipe.item.grade !== null && (
                  <span className="ml-1 font-mono text-xs text-sand-400">G{recipe.item.grade}</span>
                )}
              </>
            ) : (
              <span className="text-sand-400">
                <Phrase>{'Search for the item below.'}</Phrase>
              </span>
            )}
          </p>

          <form method="get" action="/market/crafting" className="grid gap-3" aria-label="Materials">
            {recipe.item && <input type="hidden" name="item" value={compareParam([recipe.item])} />}
            {q.length >= 2 && <input type="hidden" name="q" value={q} />}
            <label className="grid max-w-40 gap-1 text-sm">
              <span>
                <Phrase>{'How many to craft'}</Phrase>
              </span>
              <input
                name="n"
                type="number"
                min={1}
                max={CRAFT_COUNT_MAX}
                defaultValue={recipe.count}
                className={inputClass}
              />
            </label>
            {recipe.materials.length > 0 ? (
              <ul className="grid gap-2" aria-label="Materials for one item">
                {recipe.materials.map((entry) => (
                  <li key={entry.templateId} className="flex flex-wrap items-end gap-2 text-sm">
                    <input type="hidden" name="m" value={entry.templateId} />
                    <label className="grid gap-1">
                      <span>{nameOf(entry.templateId)}</span>
                      <input
                        name="qty"
                        type="number"
                        min={1}
                        max={CRAFT_QUANTITY_MAX}
                        defaultValue={entry.quantity}
                        className={`${inputClass} w-32`}
                      />
                    </label>
                    <Link
                      href={craftingHref(withoutMaterial(recipe, entry.templateId))}
                      prefetch={false}
                      className="pb-2 text-xs text-sand-300 underline"
                      aria-label={`Remove ${nameOf(entry.templateId)}`}
                    >
                      <Phrase>{'Remove'}</Phrase>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-sand-400">
                <Phrase>{'No materials yet. Search for each material and add it.'}</Phrase>
              </p>
            )}
            <div>
              <Button type="submit" className="btn btn-ghost">
                <Phrase>{'Update'}</Phrase>
              </Button>
            </div>
          </form>

          <form
            method="get"
            action="/market/crafting"
            className="flex flex-wrap items-end gap-2"
            aria-label="Find an item"
          >
            {stateInputs}
            <label className="grid min-w-56 flex-1 gap-1 text-sm">
              <span>
                <Phrase>{'Find an item'}</Phrase>
              </span>
              <input name="q" type="search" defaultValue={q} minLength={2} maxLength={64} className={inputClass} />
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
                  const isItem =
                    recipe.item?.templateId.toLowerCase() === item.templateId.toLowerCase() &&
                    recipe.item.grade === item.grade;
                  const isMaterial = recipe.materials.some(
                    (entry) => entry.templateId.toLowerCase() === item.templateId.toLowerCase(),
                  );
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
                      <span className="flex flex-wrap gap-2">
                        {!isItem && (
                          <Link
                            href={keepSearch(
                              craftingHref(withCraftItem(recipe, { templateId: item.templateId, grade: item.grade })),
                            )}
                            prefetch={false}
                            className="btn btn-ghost"
                            aria-label={`Craft ${item.name}`}
                          >
                            <Phrase>{'Craft this'}</Phrase>
                          </Link>
                        )}
                        {isMaterial ? (
                          <span className="text-xs text-sand-400">
                            <Phrase>{'In the materials'}</Phrase>
                          </span>
                        ) : (
                          !isItem &&
                          recipe.materials.length < CRAFT_MATERIAL_MAX && (
                            <Link
                              href={keepSearch(craftingHref(withMaterial(recipe, item.templateId)))}
                              prefetch={false}
                              className="btn btn-ghost"
                              aria-label={`Add ${item.name} as a material`}
                            >
                              <Phrase>{'Add as material'}</Phrase>
                            </Link>
                          )
                        )}
                      </span>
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
          {recipe.materials.length >= CRAFT_MATERIAL_MAX && (
            <p className="text-xs text-sand-400">
              <Phrase>{'Twelve materials is the most.'}</Phrase>
            </p>
          )}
          {recipe.item && recipe.materials.length > 0 && (
            <CompareLink href={craftingHref(recipe)} label="Link to this calculation" />
          )}
        </Card>

        {failure && <Notice tone="warn" title={failure} />}

        {view && (
          <Card as="section" className="panel min-w-0 overflow-x-auto p-6" aria-labelledby="crafting-result">
            <h2 id="crafting-result" className="text-base">
              <Phrase>{'Craft or buy'}</Phrase>
            </h2>
            <table className="mt-4 w-full min-w-[32rem] text-sm">
              <caption className="sr-only">
                <Phrase>{'Material costs'}</Phrase>
              </caption>
              <thead>
                <tr className="text-left text-sand-400">
                  <th scope="col">
                    <Phrase>{'Material'}</Phrase>
                  </th>
                  <th scope="col">
                    <Phrase>{'Needed'}</Phrase>
                  </th>
                  <th scope="col">
                    <Phrase>{'Lowest ask'}</Phrase>
                  </th>
                  <th scope="col">
                    <Phrase>{'Cost'}</Phrase>
                  </th>
                </tr>
              </thead>
              <tbody>
                {view.materials.map((line) => (
                  <tr key={line.templateId} className="border-t border-sand-200/10">
                    <th scope="row" className="py-2 pr-4 text-left font-normal">
                      {line.name ?? line.templateId}
                    </th>
                    <td className="py-2 pr-4 font-mono">{money(line.quantity)}</td>
                    <td className="py-2 pr-4 font-mono">
                      {line.lowest === null ? (
                        <span className="text-sand-400">
                          <Phrase>{'Unknown'}</Phrase>
                        </span>
                      ) : (
                        money(line.lowest)
                      )}
                    </td>
                    <td className="py-2 pr-4">{costCell(line)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <dl className="mt-6 grid gap-2 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
              <dt className="text-sand-300">
                <Phrase>{'Materials total'}</Phrase>
              </dt>
              <dd className="font-mono">
                {view.totals.materials !== null ? (
                  money(view.totals.materials)
                ) : (
                  <span className="font-sans text-sand-400">
                    <Phrase>{'Unknown'}</Phrase>
                    {view.totals.pricedMaterials !== '0' && (
                      <>
                        {' '}
                        (<Phrase>{'priced so far'}</Phrase>: {money(view.totals.pricedMaterials)})
                      </>
                    )}
                  </span>
                )}
              </dd>
              <dt className="text-sand-300">
                <Phrase>{'Buying the item'}</Phrase>
                {view.count > 1 && <span className="font-mono"> ×{money(String(view.count))}</span>}
              </dt>
              <dd>
                {view.item.status === 'priced' ? (
                  <span className="font-mono">{money(view.totals.buy!)}</span>
                ) : (
                  costCell(view.item)
                )}
              </dd>
            </dl>

            <p className="mt-4 text-sm" role="status">
              {view.totals.cheaper === 'craft' && (
                <>
                  <Phrase>{'Crafting is cheaper by'}</Phrase>{' '}
                  <span className="font-mono">{money(view.totals.saving!)}</span>
                </>
              )}
              {view.totals.cheaper === 'buy' && (
                <>
                  <Phrase>{'Buying is cheaper by'}</Phrase>{' '}
                  <span className="font-mono">{money(view.totals.saving!.replace('-', ''))}</span>
                </>
              )}
              {view.totals.cheaper === 'same' && <Phrase>{'Crafting and buying cost the same.'}</Phrase>}
              {view.totals.cheaper === null && (
                <span className="text-sand-400">
                  <Phrase>{'Not every price is known, so the two cannot be compared yet.'}</Phrase>
                </span>
              )}
            </p>
            <p className="mt-4 text-xs text-sand-400">
              <Phrase>
                {
                  'Costs walk the current sell orders cheapest first. They are estimates, not quotes: orders can sell out or change before you buy. Materials are priced at any grade.'
                }
              </Phrase>
            </p>
          </Card>
        )}
      </div>
    </>
  );
}
