'use client';

import { useSyncExternalStore } from 'react';
import { formatTimestamp, formatUtc, localTimeZone, parseTimestamp, type TimeVariant } from '../../lib/time';
import { useLocale } from '../../lib/i18n/context';
import { INTL_TAGS } from '../../lib/i18n/locales';

const subscribe = () => () => {};
// Server and hydration render share this snapshot, so markup matches; the browser zone swaps in after.
const getServerZone = () => '';
const getClientZone = () => localTimeZone();

/**
 * An absolute timestamp shown in the viewer's own timezone, in the reader's dashboard language (#178). The server (and the first
 * hydration pass) render UTC with an explicit "UTC" label, so there is never a mismatch or a
 * wrong-zone guess; the tooltip always carries the full local and UTC readings.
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
  const text = hydrated
    ? formatTimestamp(date, { variant, locale })
    : formatTimestamp(date, { variant, timeZone: 'UTC', locale });
  const title = hydrated
    ? `${formatTimestamp(date, { variant: 'datetime', locale })} · ${zone} · ${formatUtc(date)}`
    : formatUtc(date);
  return (
    <time dateTime={date.toISOString()} title={title} className={className}>
      {text}
    </time>
  );
}
