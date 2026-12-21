import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { readHallOfFame } from '../../hall-of-fame/server/hall-of-fame';
import { refuseBotRequest } from './auth';

/** The hall of fame for the bot's `/leaderboard halloffame`: past weekly podiums and the most weekly wins. Names only. */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:hall-of-fame', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    generatedAt: new Date().toISOString(),
    ...(await readHallOfFame()),
  });
}
