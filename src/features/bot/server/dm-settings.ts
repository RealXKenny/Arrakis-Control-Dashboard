import '../../../lib/assert-server';
import { z } from 'zod';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { recordAudit } from '../../../lib/security/audit';
import { NextResponse } from '../../../server/pages-api';
import { DISCORD_DM_KINDS, DM_SNOOZE_DAYS } from '../../inbox/discord-dms';
import { readDmSettings, saveDmSettings, snoozeDmKind } from '../../inbox/server/discord-dms-store';
import { refuseBotRequest } from './auth';

const requestSchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    action: z.enum(['status', 'set', 'snooze']),
    kind: z.enum(DISCORD_DM_KINDS).optional(),
    days: z.union([z.literal(0), z.literal(DM_SNOOZE_DAYS)]).optional(),
    off: z.array(z.enum(DISCORD_DM_KINDS)).max(DISCORD_DM_KINDS.length).optional(),
  })
  .strict()
  .refine((value) => (value.action === 'set') === (value.off !== undefined), 'off goes with set only')
  .refine(
    (value) => (value.action === 'snooze') === (value.kind !== undefined && value.days !== undefined),
    'kind and days go with snooze only',
  );

/**
 * Discord DM settings from the bot (`POST /api/v1/bot/dm-settings`, #85): `/notify` and the Notification settings
 * button under each bot DM. The bot sends only the member who pressed or typed, and the answer carries only that
 * member's own switches. It is the same setting as the dashboard's notification settings
 * (`/api/v2/inbox/discord-dms`), and the reminders feed leaves out recipients who turned a kind off.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:dm-settings', limit: 120 });
  if (refused) return refused;
  const input = requestSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid DM settings request.' }, { status: 400 });
  const { userId, action, off, kind, days } = input.data;
  const answer = (body: Record<string, unknown>, status = 200) =>
    NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
  // A member's own budget, so one member pressing buttons quickly can't use up the bot's shared budget.
  const limit = await checkRateLimit(`bot:v1:dm-settings:${userId}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited', retryAfter: limit.retryAfter }, 429);
  try {
    const settings =
      action === 'set'
        ? await saveDmSettings(userId, off!)
        : action === 'snooze'
          ? await snoozeDmKind(userId, kind!, days as 0 | typeof DM_SNOOZE_DAYS)
          : await readDmSettings(userId);
    if (action === 'set')
      void recordAudit({
        event: 'notifications.discord_dms_changed',
        outcome: 'success',
        actor: userId,
        data: { off: settings.off.join(',') || 'none', source: 'discord' },
      });
    return answer({
      status: 'ok',
      kinds: DISCORD_DM_KINDS,
      off: settings.off,
      ...(settings.snoozed ? { snoozed: settings.snoozed } : {}),
    });
  } catch {
    return answer({ status: 'unavailable' });
  }
}
