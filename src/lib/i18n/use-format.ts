'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { localTimeZone } from '../time';
import { useLocale } from './context';
import { formatters, type Formatters } from './formatters';

export type { Formatters } from './formatters';

const subscribe = () => () => {};
const getServerZone = () => '';
const getClientZone = () => localTimeZone();

/**
 * Number and date formatting in the reader's dashboard language (#178), for client components. Use it instead of
 * `toLocaleString()` (which follows the runtime, so the server and the browser disagree and the dashboard language is
 * ignored) or a hard-coded `'en-US'`. Server components use the `format*In(locale, …)` functions with the request's
 * locale. Times are hydration-safe the same way as `<LocalTime>`: the fixed `formatStableUtc` form until hydrated.
 */
export function useFormat(): Formatters {
  const locale = useLocale();
  const zone = useSyncExternalStore(subscribe, getClientZone, getServerZone);
  // Before hydration (zone '') times use the fixed UTC form, which every engine prints identically; the reader's own
  // language and zone take over straight after.
  return useMemo(
    () => (zone ? formatters(locale, undefined) : formatters(locale, 'UTC', { stableTimes: true })),
    [locale, zone],
  );
}
