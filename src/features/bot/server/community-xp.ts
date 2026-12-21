import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { refuseBotRequest } from './auth';
import { readCommunityXp } from './community-xp-store';

/**
 * The bot's feed of staff-set XP boosts and level roles (`POST /api/v1/bot/community-xp`, #88). The bot keeps its last
 * answer when this fails, so an outage never removes a role or ends a boost early.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:community-xp', limit: 60 });
  if (refused) return refused;
  try {
    const { revision, boosts, levelRoles } = await readCommunityXp();
    const now = Date.now();
    return NextResponse.json({
      ok: true,
      apiVersion: '1',
      revision,
      boosts: boosts.filter((boost) => boost.endsAt > now - 24 * 60 * 60_000),
      levelRoles,
    });
  } catch {
    return NextResponse.json({ error: 'Community XP settings are unavailable.' }, { status: 503 });
  }
}
