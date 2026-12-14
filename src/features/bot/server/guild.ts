import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { botGuildSchema, saveBotGuild } from './control-store';
import { refuseBotRequest } from './auth';

/**
 * The bot's server directory for the portal's Bot page (shard 0, about every five minutes): channel and role names
 * and ids for the pickers, the panels it keeps, and its channel/role settings with the values it runs on. No members,
 * messages or permissions.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:guild', limit: 6 });
  if (refused) return refused;
  const input = botGuildSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid server directory.' }, { status: 400 });
  try {
    await saveBotGuild(input.data);
  } catch {
    return NextResponse.json(
      { error: 'Bot control storage is unavailable.', code: 'CONTROL_UNAVAILABLE' },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true, apiVersion: '1' });
}
