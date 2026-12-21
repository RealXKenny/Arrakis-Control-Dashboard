'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { ItemPin } from '../item-pins';
import type { FinderResult } from '../item-finder';
import { taskDraftHref } from '../../tasks/model';
import { DataFreshness } from '../../monitoring/components/data-freshness';
import { beginCheck, emptyHealth, failedRead, sourceReadTime, successfulRead } from '../../monitoring/freshness';
import { useFormat } from '../../../lib/i18n/use-format';

export function ItemFinder({
  onPin,
  initialQuery = '',
}: { onPin?: (pin: ItemPin) => void; initialQuery?: string } = {}) {
  const fmt = useFormat();
  const tr = usePhrase();
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<FinderResult | null>(null);
  const [health, setHealth] = useState(emptyHealth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const active = useRef<AbortController | null>(null);
  // Text typed into the server-rendered field before React finishes hydrating never raises a change event.
  // Dev note: the desert remembers what you typed, even while React was still asleep.
  const adoptTypedQuery = useCallback(
    (input: HTMLInputElement | null) => {
      if (input && input.value !== initialQuery) setQuery(input.value);
    },
    [initialQuery],
  );
  useEffect(() => {
    const hide = () => {
      if (document.hidden) {
        active.current?.abort();
        setResult(null);
        setLoading(false);
        setHealth((previous) => ({ ...previous, phase: 'paused' }));
      }
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      active.current?.abort();
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);

  async function search() {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setLoading(true);
    setError('');
    setResult(null);
    setHealth((previous) => beginCheck(previous));
    let accessDenied = false;
    try {
      const response = await fetch(`/api/v2/items/find?q=${encodeURIComponent(query.trim())}`, {
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(30_000)]),
        cache: 'no-store',
      });
      const data = await response.json();
      if (!response.ok) {
        accessDenied = [401, 403, 409].includes(response.status);
        throw new Error(data.error || 'Search failed. Try again.');
      }
      if (!controller.signal.aborted) {
        if (!Array.isArray(data.items) || !Array.isArray(data.sources))
          throw new Error('Search response could not be confirmed.');
        const observedAt = sourceReadTime(data.sources);
        const partial = data.limited || data.sources.some((source: { status: string }) => source.status !== 'ok');
        setHealth((previous) => successfulRead(previous, observedAt, partial));
        setResult(data as FinderResult);
      }
    } catch (failure) {
      if (!controller.signal.aborted) {
        setHealth((previous) => failedRead(previous, accessDenied));
        setError(failure instanceof Error ? failure.message : 'Search failed.');
      }
    } finally {
      if (active.current === controller) setLoading(false);
    }
  }

  return (
    <Card as="section" className="panel mb-6 min-w-0 p-6" aria-labelledby="finder-title">
      <h2 id="finder-title" className="text-base">
        <Phrase>{'Universal item finder'}</Phrase>
      </h2>
      <p className="mt-3 text-sm text-sand-400">
        <Phrase>{'Search your character, your bases and your vehicles at once.'}</Phrase>
      </p>
      <form
        className="mt-4 flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void search();
        }}
      >
        <input
          ref={adoptTypedQuery}
          type="search"
          aria-label={tr('Find across your assets')}
          value={query}
          onChange={(event) => {
            active.current?.abort();
            setResult(null);
            setLoading(false);
            setHealth(emptyHealth());
            setQuery(event.target.value);
          }}
          required
          maxLength={128}
          placeholder={tr('Item name or template')}
          className="h-11 min-w-0 flex-1 basis-40 rounded-xl border border-sand-200/20 bg-obsidian-900 px-3 text-sm"
        />
        <Button className="btn btn-primary" disabled={loading || !query.trim()} type="submit">
          <Phrase>{'Find items'}</Phrase>
        </Button>
        {loading && (
          <Button
            className="btn"
            type="button"
            onClick={() => {
              active.current?.abort();
              setLoading(false);
              setError('Search cancelled. No results retained.');
              setHealth((previous) => ({ ...previous, phase: 'paused' }));
            }}
          >
            <Phrase>{'Cancel search'}</Phrase>
          </Button>
        )}
      </form>
      <div role="status" className="mt-4 text-sm text-sand-400">
        {loading ? (
          <Phrase>{'Checking authorized sources…'}</Phrase>
        ) : (
          error ||
          (result
            ? `${result.items.length} matching stacks${result.limited || result.sources.some((source) => source.status !== 'ok') ? ' · partial results' : ''}`
            : '')
        )}
      </div>
      <DataFreshness label={tr('Item search freshness')} health={health} />
      {result && (
        <>
          <p className="mt-2 text-xs text-sand-400">
            <Phrase>{'Started'}</Phrase> {fmt.dateTime(result.startedAt)}
            <Phrase>
              {'. These are observations, not live totals. Slot numbers use the Console’s zero-based index.'}
            </Phrase>
          </p>
          {result.items.length === 0 && (
            <p className="mt-4 text-sm">
              <Phrase>{'No matches in successfully checked sources. Review source coverage below.'}</Phrase>
            </p>
          )}
          <ul className="mt-4 grid min-w-0 gap-3 md:grid-cols-2" aria-label={tr('Item finder results')}>
            {result.items.map((item) => (
              <li key={item.id} className="min-w-0 break-words rounded-xl border border-sand-200/20 p-4">
                <strong className="text-sm">{item.name}</strong>
                <p className="mt-2 text-sm">
                  <Phrase>{'Quantity'}</Phrase> {item.quantity} <Phrase>{'· Grade'}</Phrase> {item.grade}
                </p>
                <p className="mt-1 text-xs text-sand-400">
                  <Phrase>{'Durability'}</Phrase> {item.durability}
                </p>
                {item.augments.length > 0 && (
                  <p className="mt-1 text-xs">
                    <Phrase>{'Augments:'}</Phrase> {item.augments.join(', ')}
                  </p>
                )}
                <p className="mt-3 text-xs text-sand-300">{item.location}</p>
                {onPin && item.templateId && (
                  <Button
                    type="button"
                    className="btn btn-ghost mt-3"
                    aria-label={`Pin ${item.name}`}
                    onClick={() => onPin({ templateId: item.templateId, name: item.name })}
                  >
                    <Phrase>{'Pin counter'}</Phrase>
                  </Button>
                )}
                <Link className="mt-3 inline-block text-sm text-spice-400 underline" href={item.href}>
                  <Phrase>{'Open source workspace'}</Phrase>
                </Link>
                {taskDraftHref({ type: 'item', ref: item.templateId || item.name, label: item.name.slice(0, 160) }) && (
                  <Link
                    className="mt-3 block min-h-11 text-sm text-spice-300 underline"
                    href={taskDraftHref({
                      type: 'item',
                      ref: item.templateId || item.name,
                      label: item.name.slice(0, 160),
                    })!}
                  >
                    <Phrase>{'Plan a task for'}</Phrase> {item.name}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <details
            className="mt-5 border-t border-sand-200/20 pt-4"
            open={result.sources.some((source) => source.status !== 'ok')}
          >
            <summary className="cursor-pointer text-sm">
              <Phrase>{'Source coverage and freshness'}</Phrase>
            </summary>
            <ul className="mt-3 grid gap-3 text-xs" aria-label={tr('Item finder sources')}>
              {result.sources.map((source, index) => (
                <li className="break-words" key={index}>
                  <strong>
                    {source.name}: {source.status}
                  </strong>{' '}
                  · {fmt.time(source.checkedAt)}
                  <p className="mt-1 text-sand-400">{source.detail}</p>
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </Card>
  );
}
