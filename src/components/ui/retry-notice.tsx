'use client';

import { useRouter } from 'next/navigation';
import { useTransition, type ReactNode } from 'react';
import { Card } from './card';
import { Button } from './button';
import { LocalTime } from './local-time';
import { usePhrase } from '../../lib/i18n/context';

function RetryButton() {
  const router = useRouter();
  const p = usePhrase();
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="secondary"
      className="shrink-0"
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={() => start(() => router.refresh())}
      data-retry
    >
      {pending ? p('Retrying…') : p('Retry')}
    </Button>
  );
}

/**
 * A failed read with a way out: what went wrong and a Retry button that reloads the page's data in place.
 * Pass `savedAt` when the page is still showing its last good reading, so members see how old it is.
 */
export function RetryNotice({
  title,
  message,
  savedAt,
  children,
}: {
  title?: string;
  message?: ReactNode;
  savedAt?: string;
  children?: ReactNode;
}) {
  const p = usePhrase();
  const stale = Boolean(savedAt);
  return (
    <Card
      as="div"
      role="status"
      className="panel notice notice-warn mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 sm:p-5"
      data-stale={stale || undefined}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-sand-50">
          {stale ? p('Showing the last data we saw') : p(title ?? 'This page could not load')}
          {savedAt && (
            <>
              {' · '}
              <span className="font-normal text-sand-300">
                {p('as of')} <LocalTime value={savedAt} />
              </span>
            </>
          )}
        </p>
        {(message || children) && (
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-sand-400">{message ?? children}</p>
        )}
      </div>
      <RetryButton />
    </Card>
  );
}
