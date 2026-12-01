import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { assertSameOrigin, json } from '../../../server/http';
import {
  readReminderSettings,
  reminderSettingsSchema,
  saveReminderSettings,
  type ReminderSettings,
} from './reminder-records';
import { operationsAccess } from './operations-http';

type Context = { params: Promise<{ guildId: string }> };

export async function getGuildReminders(_request: Request, ctx: Context): Promise<Response> {
  const access = await operationsAccess(ctx, false);
  return json({
    ok: true,
    data: {
      canEdit: access.canEdit,
      botConfigured: Boolean(getServerEnv().BOT_API_TOKEN),
      settings: await readReminderSettings(access.guildId),
    },
  });
}

export async function postGuildReminders(request: Request, ctx: Context): Promise<Response> {
  assertSameOrigin(request);
  const access = await operationsAccess(ctx, true);
  if (!access.canEdit)
    throw new AppError('Only the guild leader can change Discord reminders.', 403, 'GUILD_LEADER_REQUIRED', true);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send the request as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, 2048);
  if (!bytes) throw new AppError('Request is too large.', 413, 'PAYLOAD_TOO_LARGE', true);
  let settings: ReminderSettings;
  try {
    settings = reminderSettingsSchema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    throw new AppError(
      'Choose up to three reminder times from 5 minutes to 2 days, and a channel ID for channel posts. Poll announcements need a channel.',
      400,
      'INVALID_REMINDERS',
      true,
    );
  }
  return json({ ok: true, data: { settings: await saveReminderSettings(access.guildId, settings) } });
}
