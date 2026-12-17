import '../../../lib/assert-server';
import { z } from 'zod';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { DISCORD_DM_KINDS } from '../discord-dms';
import { readDmSettings, saveDmSettings, type DmSettings } from './discord-dms-store';

const bodySchema = z.object({ off: z.array(z.enum(DISCORD_DM_KINDS)).max(DISCORD_DM_KINDS.length) }).strict();

/**
 * The signed-in member's Discord user ID. Accounts are keyed by Discord user ID (sign-in is Discord OAuth), so the
 * dashboard and the bot's `/notify` edit the same setting.
 */
async function owner() {
  const session = await requireApiSession();
  const limit = await checkRateLimit(`v2:discord-dms:${session.user.id}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Discord DM settings are temporarily limited.',
      limit.storageUnavailable ? 503 : 429,
      'DM_SETTINGS_LIMITED',
      true,
    );
  return session.user.id;
}

const envelope = (settings: DmSettings) => json({ settings, kinds: DISCORD_DM_KINDS });

/** GET /api/v2/inbox/discord-dms: the member's own DM switches (#85). */
export async function getDiscordDms() {
  return envelope(await readDmSettings(await owner()));
}

/** POST /api/v2/inbox/discord-dms `{ off: kind[] }`: replaces the member's list of DM kinds that are off. */
export async function putDiscordDms(request: Request) {
  assertSameOrigin(request);
  const id = await owner();
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send Discord DM settings as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, 1024);
  if (!bytes) throw new AppError('Discord DM settings exceed the request limit.', 413, 'PAYLOAD_TOO_LARGE', true);
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new AppError('Choose which Discord DMs to turn off.', 400, 'INVALID_DM_SETTINGS', true);
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) throw new AppError('Choose which Discord DMs to turn off.', 400, 'INVALID_DM_SETTINGS', true);
  const saved = await saveDmSettings(id, parsed.data.off);
  void recordAudit({
    event: 'notifications.discord_dms_changed',
    outcome: 'success',
    actor: id,
    data: { off: saved.off.join(',') || 'none', source: 'dashboard' },
  });
  return envelope(saved);
}
