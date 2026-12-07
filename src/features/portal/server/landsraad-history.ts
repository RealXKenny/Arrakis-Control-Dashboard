import '../../../lib/assert-server';
import { getDuneClient } from '../../../server/integrations/dune';
import { readShared, type CachePolicy } from '../../../lib/cache/shared-cache';
import {
  LANDSRAAD_TERMS_LIMIT,
  parseDecrees,
  parseHistory,
  parseTerms,
  type LandsraadHistory,
} from '../landsraad-history';

const FRESH_MS = 5 * 60_000;
const DAY_MS = 86_400_000;

const policy: CachePolicy<LandsraadHistory> = {
  name: 'landsraad-history',
  version: 1,
  freshMs: FRESH_MS,
  retainMs: 7 * DAY_MS,
  validate: parseHistory,
  maxBytes: 256 * 1024,
};

/** Both reads together; one failing still keeps the other. Only names, numbers and flags are stored. */
async function fetchHistory(): Promise<LandsraadHistory> {
  const client = getDuneClient();
  const [terms, decrees] = await Promise.allSettled([
    client.request('GET', '/api/admin/landsraad/terms', { query: { limit: LANDSRAAD_TERMS_LIMIT }, retryRead: true }),
    client.request('GET', '/api/admin/landsraad/decrees', { retryRead: true }),
  ]);
  // Dev note: history is written by the victors, and cached by us for five minutes.
  return {
    terms: terms.status === 'fulfilled' ? parseTerms(terms.value) : null,
    decrees: decrees.status === 'fulfilled' ? parseDecrees(decrees.value) : null,
  };
}

/** Shared for every viewer (no player data); null when neither part could be read. */
export async function loadLandsraadHistory(): Promise<(LandsraadHistory & { fetchedAt: number }) | null> {
  try {
    const reading = await readShared(policy, ['all'], fetchHistory);
    return { ...reading.data, fetchedAt: reading.fetchedAt };
  } catch {
    return null;
  }
}
