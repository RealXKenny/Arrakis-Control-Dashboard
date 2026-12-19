import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { resultsPagePath } from '../../events/results-path';
import { resultsFeed } from '../../events/server/results-store';
import { listCommunityEvents } from '../../events/server/store';
import { refuseBotRequest } from './auth';

/**
 * Finished events' published results (`GET /api/v1/bot/events/results`, dashboard #204, bot #135). The bot polls this
 * every minute and keeps one results post per event, edited when `revision` changes, in `channelId` (the dashboard's
 * `COMMUNITY_EVENTS_CHANNEL_ID`, where the event itself was announced; null when not set, so the bot uses its own
 * setting). Names, prizes and counts only; a prize counts as paid only while the winner's bank confirms it.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:event-results', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  try {
    const env = getServerEnv();
    const items = await resultsFeed(await listCommunityEvents(false));
    return NextResponse.json({
      ok: true,
      apiVersion: '1',
      channelId: env.COMMUNITY_EVENTS_CHANNEL_ID ?? null,
      results: items.map((item) => ({
        ...item,
        url: env.APP_URL ? new URL(resultsPagePath(item.eventId), env.APP_URL).toString() : null,
      })),
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Event results are temporarily unavailable.' }, { status: 503 });
  }
}
