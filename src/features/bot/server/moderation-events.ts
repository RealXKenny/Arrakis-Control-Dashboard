import '../../../lib/assert-server';
import { z } from 'zod';
import { NextResponse } from '../../../server/pages-api';
import { DISCORD_ACTIONS } from '../../staff/model';
import { rememberMember, saveDiscordActions } from '../../staff/server/member-directory';
import { refuseBotRequest } from './auth';

const snowflake = z.string().regex(/^\d{15,25}$/);
const name = z.string().trim().max(100).nullable();
const iso = z.iso.datetime({ offset: true });

const eventSchema = z
  .object({
    id: snowflake,
    action: z.enum(DISCORD_ACTIONS),
    targetId: snowflake,
    targetName: name,
    moderatorId: snowflake.nullable(),
    moderatorName: name,
    viaBot: z.boolean(),
    reason: z.string().max(500).nullable(),
    until: iso.nullable(),
    at: iso,
  })
  .strip();

export const moderationEventsSchema = z.object({ events: z.array(eventSchema).min(1).max(50) }).strip();

/**
 * Discord moderation actions from the bot (bans, unbans, kicks, timeouts, AutoMod), read from the server's audit log.
 * Each lands on the member's history on the Members page; the target's Discord name also feeds member search.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:moderation-events', limit: 30 });
  if (refused) return refused;
  const input = moderationEventsSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid moderation events.' }, { status: 400 });
  try {
    const saved = await saveDiscordActions(
      input.data.events.map((event) => ({
        id: event.id,
        targetId: event.targetId,
        action: event.action,
        moderatorId: event.moderatorId,
        moderatorName: event.moderatorName,
        viaBot: event.viaBot,
        reason: event.reason,
        until: event.until ? Date.parse(event.until) : null,
        at: Date.parse(event.at),
      })),
    );
    for (const event of input.data.events)
      if (event.targetName) void rememberMember(event.targetId, { username: event.targetName });
    return NextResponse.json({ ok: true, apiVersion: '1', saved });
  } catch {
    return NextResponse.json({ error: 'Moderation history storage is unavailable.' }, { status: 503 });
  }
}
