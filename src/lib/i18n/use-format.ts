'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { EASTERN_TIME_ZONE } from '../time/eastern';
import { useLocale } from './context';
import { formatters, type Formatters } from './formatters';

export type { Formatters } from './formatters';

const subscribe = () => () => {};
const getServerZone = () => '';
const getClientZone = () => EASTERN_TIME_ZONE;

/**
 * Number and date formatting in the reader's dashboard language (#178), for client components. Use it instead of
 * `toLocaleString()` (which follows the runtime, so the server and the browser disagree and the dashboard language is
 * ignored) or a hard-coded `'en-US'`. Server components use the `format*In(locale, …)` functions with the request's
 * locale. Times are hydration-safe the same way as `<LocalTime>`: the fixed `formatStableEastern` form until hydrated.
 */
export function useFormat(): Formatters {
  const locale = useLocale();
  const zone = useSyncExternalStore(subscribe, getClientZone, getServerZone);
  // Before hydration (zone '') times use the fixed form, which every engine prints identically; the reader's own
  // language takes over straight after.
  return useMemo(
    () => (zone ? formatters(locale, zone) : formatters(locale, EASTERN_TIME_ZONE, { stableTimes: true })),
    [locale, zone],
  );
}
