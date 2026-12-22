'use client';

import { EASTERN_TIME_ZONE } from '../../lib/time/eastern';
import { useSyncExternalStore } from 'react';
import {
  formatStableEastern,
  formatTimestamp,
  formatEasternStamp,
  parseTimestamp,
  type TimeVariant,
} from '../../lib/time';
import { useLocale } from '../../lib/i18n/context';
import { INTL_TAGS } from '../../lib/i18n/locales';

const subscribe = () => () => {};
// Server and hydration render share this snapshot, so markup matches; the browser zone swaps in after.
const getServerZone = () => '';
const getClientZone = () => EASTERN_TIME_ZONE;

/**
 * An absolute timestamp in New York time, in the reader's dashboard language (#178). The server (and the first
 * hydration pass) render the fixed form (`2026-11-07 23:19 ET`), so there is never a mismatch.
 */
export function LocalTime({
  value,
  variant = 'datetime',
  className,
}: {
  value: string | number | Date | null | undefined;
  variant?: TimeVariant;
  className?: string;
}) {
  const zone = useSyncExternalStore(subscribe, getClientZone, getServerZone);
  const locale = INTL_TAGS[useLocale()];
  const date = parseTimestamp(value);
  if (!date) return <span className={className}>—</span>;

  const hydrated = zone !== '';
  // The server and hydration pass print the fixed form: browsers' date patterns differ from Node.js's for several
  // languages, so a localized pattern there could mismatch. See formatStableEastern.
  const text = hydrated ? formatTimestamp(date, { variant, locale }) : formatStableEastern(date, variant);
  const title = hydrated
    ? `${formatTimestamp(date, { variant: 'datetime', locale })} · ${formatEasternStamp(date)}`
    : formatEasternStamp(date);
  return (
    <time dateTime={date.toISOString()} title={title} className={className}>
      {text}
    </time>
  );
}
