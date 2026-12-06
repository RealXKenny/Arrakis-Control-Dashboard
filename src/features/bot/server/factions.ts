import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { readFactionSplit } from '../../factions/server/split';
import { refuseBotRequest } from './auth';

/** Atreides vs Harkonnen for the bot's `/factions`: counts only, never names or ids. */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:factions', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const reading = await readFactionSplit();
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    fetchedAt: new Date(reading.fetchedAt).toISOString(),
    ...reading.data,
  });
}
