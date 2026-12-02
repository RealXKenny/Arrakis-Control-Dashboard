import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { dungeonWeeklyView } from '../../dungeons/server/http';
import { weeklyView } from '../../solaris/server/http';
import { refuseBotRequest } from './auth';

/** Standings shown in Discord; the dashboard page has the full list. */
const BOT_STANDINGS = 10;

/**
 * Weekly leaderboards for the bot's `/leaderboard` command: this week's top characters and last week's winners for
 * the Solaris race and the dungeon runs race, with each prize's payment status. Character names only, never ids.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:weekly-leaderboards', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const [solaris, dungeons] = await Promise.all([
    weeklyView().catch(() => null),
    dungeonWeeklyView().catch(() => null),
  ]);
  const trim = <T extends { week: { standings: unknown[] } }>(body: T | undefined) =>
    body
      ? { ...body, ok: undefined, week: { ...body.week, standings: body.week.standings.slice(0, BOT_STANDINGS) } }
      : null;
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    generatedAt: new Date().toISOString(),
    solaris: trim(solaris?.body),
    dungeons: trim(dungeons?.body),
  });
}
