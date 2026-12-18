import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { requireApiSession } from '../../../server/http';
import { requireAdminPageApi } from '../../admin/server/authorization';
import { eventIdSchema } from '../contracts';
import { resultsPhotoIdSchema } from '../results';
import { publicResultsView, readResultsPhoto, readResultsState } from './results-store';
import { listCommunityEvents } from './store';

type PhotoContext = { params: Promise<{ eventId: string; photoId: string }> };

const notFound = () => new AppError('Photo not found.', 404, 'RESULTS_PHOTO_NOT_FOUND', true);

/** Whether this request may see unpublished results: administrators editing them on `/admin/events`. */
async function isResultsEditor(): Promise<boolean> {
  try {
    await requireAdminPageApi('admin-events');
    return true;
  } catch {
    return false;
  }
}

/**
 * One results photo (#204). Members get photos of published results of a published, finished event; administrators
 * who can open the event editor also get photos of results they have not published yet. Anyone else gets the same
 * not-found answer as a missing photo.
 */
export async function getResultsPhoto(_request: Request, ctx: PhotoContext) {
  await requireApiSession();
  const params = await ctx.params;
  const eventId = eventIdSchema.safeParse(params.eventId);
  const photoId = resultsPhotoIdSchema.safeParse(params.photoId);
  if (!eventId.success || !photoId.success) throw notFound();
  const event = (await listCommunityEvents(true)).find((row) => row.id === eventId.data);
  if (!event) throw notFound();
  const published = await publicResultsView(event);
  let listed = Boolean(published?.photos.some((photo) => photo.id === photoId.data));
  if (!listed && (await isResultsEditor()))
    listed = Boolean((await readResultsState(event.id)).record?.photos.some((photo) => photo.id === photoId.data));
  if (!listed) throw notFound();
  const bytes = await readResultsPhoto(event.id, photoId.data);
  if (!bytes) throw notFound();
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': 'image/webp',
      'Content-Length': String(bytes.length),
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
