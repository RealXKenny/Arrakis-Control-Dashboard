import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { donationFeed, FEED_WINDOW_MS } from '../../support/server/kofi-donations';
import { refuseBotRequest } from './auth';

/**
 * Ko-fi payments for the bot's thank-you posts (2.0.40): every payment kept from the Ko-fi webhook in the last two
 * days, oldest first, and this month's totals. The bot thanks each `id` once. Private payments carry no name, message
 * or Discord id; `test` payments come from Ko-fi's "Send a test" button and are not counted in `month`.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:donations', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const { donations, month } = await donationFeed();
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    generatedAt: new Date().toISOString(),
    windowSeconds: FEED_WINDOW_MS / 1000,
    donations,
    month,
  });
}
