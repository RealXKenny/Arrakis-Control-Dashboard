import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { REMINDER_WINDOW_MS, ANNOUNCE_WINDOW_MS, reminderFeed } from '../../guilds/server/discord-reminders';
import { refuseBotRequest } from './auth';

/**
 * Discord reminders feed for the bot (#29): what is due now. The bot posts each item once, keyed by `id`. Items carry
 * Discord user IDs of the members to remind and nothing else about them.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:reminders', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    generatedAt: new Date().toISOString(),
    reminderWindowSeconds: REMINDER_WINDOW_MS / 1000,
    announceWindowSeconds: ANNOUNCE_WINDOW_MS / 1000,
    items: await reminderFeed(),
  });
}
