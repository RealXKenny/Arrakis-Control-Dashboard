import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { dungeonWeeklyView } from '../../dungeons/server/http';
import { weeklyView } from '../../solaris/server/http';
import { guildWarsView } from '../../guild-wars/server/war';
import { raceWeeklyView } from '../../weekly-races/server/http';
import { weeklyEconomyView } from '../../bank/server/weekly-economy';
import { refuseBotRequest } from './auth';

/** Standings shown in Discord; the dashboard page has the full list. */
const BOT_STANDINGS = 10;

/**
 * Weekly leaderboards for the bot's `/leaderboard` command: this week's top characters and last week's winners for
 * the Solaris, dungeon runs, PvP kills and playtime races, with each prize's payment status, plus the guild wars
 * scoreboard (this week's guild standings and rivalries, last week's top guilds), and last week's bank and bounty totals (no names). Names only, never ids.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:weekly-leaderboards', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const [solaris, dungeons, pvp, playtime, guilds, economy] = await Promise.all([
    weeklyView().catch(() => null),
    dungeonWeeklyView().catch(() => null),
    raceWeeklyView('pvp').catch(() => null),
    raceWeeklyView('playtime').catch(() => null),
    guildWarsView().catch(() => null),
    weeklyEconomyView().catch(() => null),
  ]);
  const trim = <T extends { week: { standings: unknown[] } }>(body: T | undefined) =>
    body
      ? {
          ...body,
          ok: undefined,
          // The bonus flag is for the dashboard's own pages; the bot feed's shape stays as it was.
          prizeBonus: undefined,
          week: { ...body.week, standings: body.week.standings.slice(0, BOT_STANDINGS) },
        }
      : null;
  // PvP scores are kills and playtime scores are seconds; the bank switch is the dashboard's own business.
  const race = (body: Awaited<ReturnType<typeof raceWeeklyView>>['body'] | undefined) => {
    if (!body) return null;
    const field = body.board === 'pvp' ? 'kills' : 'seconds';
    return {
      week: {
        ...body.week,
        standings: body.week.standings
          .slice(0, BOT_STANDINGS)
          .map(({ rank, name, score }) => ({ rank, name, [field]: score })),
      },
      prizes: body.prizes,
      last: body.last
        ? {
            id: body.last.id,
            winners: body.last.winners.map(({ place, name, score, prize, payment }) => ({
              place,
              name,
              [field]: score,
              prize,
              payment,
            })),
          }
        : null,
    };
  };
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    generatedAt: new Date().toISOString(),
    solaris: trim(solaris?.body),
    dungeons: trim(dungeons?.body),
    pvp: race(pvp?.body),
    playtime: race(playtime?.body),
    guildWars:
      guilds && guilds.supported
        ? {
            week: {
              ...guilds.week,
              standings: guilds.week.standings.slice(0, BOT_STANDINGS),
              rivalries: guilds.week.rivalries.slice(0, 5),
            },
            last: guilds.last,
          }
        : null,
    // Last week's bank and bounty totals for the recap post, null while the bank is off (2.0.43, #154).
    economy,
  });
}
