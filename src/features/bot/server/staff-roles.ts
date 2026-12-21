import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { parseRoleIds } from '../../auth/server/discord-roles';
import { refuseBotRequest } from './auth';

/**
 * The Discord role IDs behind each dashboard staff tier, so the bot can warn at startup when one of its own staff
 * roles gives no dashboard access. Role IDs only: owners named by user ID (`OWNER_DISCORD_USER_IDS`) and dashboard
 * grants are people, not roles, and never leave the server. An unset tier is an empty list.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:staff-roles', limit: 10 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const env = getServerEnv();
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    tiers: {
      owner: parseRoleIds(env.OWNER_DISCORD_ROLE_IDS) ?? [],
      administrator: parseRoleIds(env.ADMINISTRATOR_DISCORD_ROLE_IDS) ?? [],
      moderator: parseRoleIds(env.MODERATOR_DISCORD_ROLE_IDS) ?? [],
    },
  });
}
