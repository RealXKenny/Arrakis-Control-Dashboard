import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { bountyClaimFeed, CLAIM_FEED_WINDOW_MS, type BountyClaim } from '../../bounties/server/claims';
import { refuseBotRequest } from './auth';

/**
 * Collected bounties for the bot's public "bounty claimed" posts (#73), oldest first; the bot posts each `id` once.
 * See `features/bounties/server/claims.ts` for what is (and is not) sent.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:bounty-claims', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  let claims: BountyClaim[];
  try {
    claims = await bountyClaimFeed();
  } catch {
    // Without Redis there is no board; the bot keeps its place and asks again next minute.
    return NextResponse.json({ ok: false, apiVersion: '1', status: 'unavailable' }, { status: 503 });
  }
  const appUrl = getServerEnv().APP_URL;
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    generatedAt: new Date().toISOString(),
    windowSeconds: CLAIM_FEED_WINDOW_MS / 1000,
    claims,
    url: appUrl ? new URL('/pvp?tab=bounties', appUrl).toString() : null,
  });
}
