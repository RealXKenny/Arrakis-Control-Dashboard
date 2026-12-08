import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { botStatsSchema, saveBotStats } from './bot-stats-store';
import { refuseBotRequest } from './auth';

/** The bot's counts for the staff dashboards (tickets, suggestions, giveaways, honeypot and more). Numbers only. */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:stats', limit: 6 });
  if (refused) return refused;
  const input = botStatsSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid bot stats.' }, { status: 400 });
  try {
    await saveBotStats(input.data);
  } catch {
    return NextResponse.json({ error: 'Bot stats storage is unavailable.' }, { status: 503 });
  }
  return NextResponse.json({ ok: true, apiVersion: '1' });
}
