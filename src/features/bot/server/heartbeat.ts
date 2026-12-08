import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { botHeartbeatSchema, saveBotHeartbeat } from '../../server-status/server/bot-heartbeat';
import { refuseBotRequest } from './auth';

/** The bot's once-a-minute check-in for the Service status board: health flags and numbers only. */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:heartbeat', limit: 12 });
  if (refused) return refused;
  const input = botHeartbeatSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid heartbeat.' }, { status: 400 });
  try {
    await saveBotHeartbeat(input.data);
  } catch {
    return NextResponse.json({ error: 'Status storage is unavailable.' }, { status: 503 });
  }
  return NextResponse.json({ ok: true, apiVersion: '1' });
}
