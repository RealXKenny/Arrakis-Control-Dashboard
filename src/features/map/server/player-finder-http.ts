import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { isLiveMapName } from '../maps';
import { loadPlayerFinder, setPositionSharing } from './player-finder';

/**
 * `/api/v2/map/players` (GET, the finder's list) and `/api/v2/map/players/sharing` (POST, the guild sharing switch)
 * for the live map player finder (#101). `json()` already marks every answer no-store: they hold live positions.
 */

const sharingSchema = z.object({ share: z.boolean() }).strict();

async function limit(key: string, perMinute: number) {
  const result = await checkRateLimit(key, { limit: perMinute, windowMs: 60_000 });
  if (!result.allowed)
    throw new AppError(
      'The player finder is temporarily limited. Try again shortly.',
      result.storageUnavailable ? 503 : 429,
      'MAP_FINDER_LIMITED',
      true,
    );
}

export async function getFindablePlayers(request: Request) {
  const session = await requireApiSession();
  const map = new URL(request.url).searchParams.get('map') ?? '';
  if (!isLiveMapName(map)) throw new AppError('Choose a live map.', 400, 'INVALID_MAP', true);
  // The open finder polls every five seconds; this leaves room for a second tab and manual refreshes.
  await limit(`map-finder:${session.user.id}`, 30);
  return json({ ok: true, data: await loadPlayerFinder(session, map) });
}

export async function setFinderSharing(request: Request) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  await limit(`map-sharing:${session.user.id}`, 10);
  const bytes = await readBoundedBody(request, 256);
  if (!bytes) throw new AppError('Request too large.', 413, 'MAP_SHARING_BODY_TOO_LARGE', true);
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new AppError('Choose on or off.', 400, 'INVALID_MAP_SHARING', true);
  }
  const input = sharingSchema.safeParse(raw);
  if (!input.success) throw new AppError('Choose on or off.', 400, 'INVALID_MAP_SHARING', true);
  const sharingUntil = await setPositionSharing(session, input.data.share);
  return json({ ok: true, data: { sharingUntil } });
}
