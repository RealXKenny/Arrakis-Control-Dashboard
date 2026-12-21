'use client';

import { useFormat } from '../../lib/i18n/use-format';

/**
 * A whole number grouped in the reader's dashboard language (#178), for server components, which cannot call
 * `useFormat()`. Client components use `useFormat().integer` directly. Exact for decimal strings and bigints.
 */
export function FormattedInteger({ value }: { value: number | string | bigint | null | undefined }) {
  return useFormat().integer(value);
}
