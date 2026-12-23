import '../../../lib/assert-server';
import { listCommunityEvents } from './store';
import { readEventSubmissions } from './submissions-store';

/** Pictures from community events (roadmap, dashboard #269): the newest events' staff-approved submissions. */
const EVENTS = 30;

export type GalleryPicture = { url: string; title: string; author: string; event: string };

/** Only approved pictures of published events, which every member can already open. */
export async function readGallery(): Promise<GalleryPicture[]> {
  const events = (await listCommunityEvents()).slice(-EVENTS).reverse();
  const groups = await Promise.all(
    events.map(async (event) =>
      (await readEventSubmissions(event.id).catch(() => []))
        .filter((entry) => entry.status === 'approved')
        .map((entry) => ({
          url: `/api/v2/events/${encodeURIComponent(event.id)}/submissions/${encodeURIComponent(entry.id)}/image?v=${entry.imageVersion}`,
          title: entry.title,
          author: entry.authorName,
          event: event.title,
        })),
    ),
  );
  return groups.flat();
}
