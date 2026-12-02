'use client';
import { usePhrase } from '../../../lib/i18n/context';

/** The quick supply search box, with its example placeholder in the reader's language. */
export function SupplyQueryInput() {
  const tr = usePhrase();
  return (
    <input id="quick-supply-query" type="search" name="find" maxLength={128} required placeholder={tr('e.g. Spice')} />
  );
}
