import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { loadGuildWarWeek, warRivalries } from '../../guild-wars/server/war';
import { WEEK_MS, weekId, weekStart } from '../../solaris/server/weekly';
import { refuseBotRequest } from './auth';

/** Last week's guild war result for the bot's weekly post (`GET /api/v1/bot/guild-wars-report`, #119). */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:guild-wars-report', limit: 30 });
  if (refused) return refused;
  if ([...new URL(req.url, 'http://local').searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This report takes no parameters.' }, { status: 400 });
  const now = Date.now();
  let week: Awaited<ReturnType<typeof loadGuildWarWeek>>;
  try {
    week = await loadGuildWarWeek(weekId(weekStart(weekStart(now) - WEEK_MS / 2)));
  } catch {
    return NextResponse.json({ ok: false, apiVersion: '1', status: 'unavailable' }, { status: 503 });
  }
  const appUrl = getServerEnv().APP_URL;
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    generatedAt: new Date(now).toISOString(),
    // Null until last week has been closed by the worker, or when nothing was recorded for it.
    week: week?.closed
      ? {
          id: week.id,
          winners: week.closed.winners.map(({ place, guild, kills, deaths }) => ({ place, guild, kills, deaths })),
          rivalries: warRivalries(week, 3),
        }
      : null,
    url: appUrl ? new URL('/pvp?tab=guilds', appUrl).toString() : null,
  });
}
