import '../../../lib/assert-server';
import { CARD_SLUG, type PlayerCardView } from '../model';
import { buildCardView } from './load';
import { readCardBySlug } from './store';

/** The card behind a public link, or null when the link is unknown, old or turned off. Never throws. */
export async function loadPublicCard(slug: string): Promise<{ slug: string; view: PlayerCardView } | null> {
  if (!CARD_SLUG.test(slug)) return null;
  try {
    const record = await readCardBySlug(slug);
    return record ? { slug, view: await buildCardView(record) } : null;
  } catch {
    return null;
  }
}
