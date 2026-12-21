'use client';

import { useSyncExternalStore } from 'react';
import {
  formatStableUtc,
  formatTimestamp,
  formatUtc,
  localTimeZone,
  parseTimestamp,
  type TimeVariant,
} from '../../lib/time';
import { useLocale } from '../../lib/i18n/context';
import { INTL_TAGS } from '../../lib/i18n/locales';

const subscribe = () => () => {};
// Server and hydration render share this snapshot, so markup matches; the browser zone swaps in after.
const getServerZone = () => '';
const getClientZone = () => localTimeZone();

/**
 * An absolute timestamp shown in the viewer's own timezone, in the reader's dashboard language (#178). The server (and
 * the first hydration pass) render the fixed UTC form (`2026-11-08 04:19 UTC`), so there is never a mismatch or a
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
  // The server and hydration pass print the fixed UTC form: browsers' date patterns differ from Node.js's for several
  // languages, so a localized pattern there could mismatch. See formatStableUtc.
  const text = hydrated ? formatTimestamp(date, { variant, locale }) : formatStableUtc(date, variant);
  const title = hydrated
    ? `${formatTimestamp(date, { variant: 'datetime', locale })} · ${zone} · ${formatUtc(date)}`
    : formatUtc(date);
  return (
    <time dateTime={date.toISOString()} title={title} className={className}>
      {text}
    </time>
  );
}
