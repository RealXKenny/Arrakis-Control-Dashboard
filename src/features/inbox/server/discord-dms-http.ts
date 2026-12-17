import '../../../lib/assert-server';
import { z } from 'zod';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { DISCORD_DM_KINDS, normalizeDigest, type DmDigest } from '../discord-dms';
import { readDmSettings, saveDmSettings, type DmSettings } from './discord-dms-store';
import { readDigestSetting, saveDigestSetting } from './dm-digest-store';

const bodySchema = z
  .object({
    off: z.array(z.enum(DISCORD_DM_KINDS)).max(DISCORD_DM_KINDS.length),
    // Daily digest (#114): `{ hour, timeZone }`, or null for instant DMs. Left out, the saved choice is kept.
    digest: z.unknown().optional(),
  })
  .strict();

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

const envelope = (settings: DmSettings, digest: DmDigest | null) =>
  json({ settings: { ...settings, digest }, kinds: DISCORD_DM_KINDS });

/** GET /api/v2/inbox/discord-dms: the member's own DM switches (#85). */
export async function getDiscordDms() {
  const id = await owner();
  const [settings, digest] = await Promise.all([readDmSettings(id), readDigestSetting(id)]);
  return envelope(settings, digest);
}

/**
 * POST /api/v2/inbox/discord-dms `{ off: kind[], digest?: { hour, timeZone } | null }`: replaces the member's list of
 * DM kinds that are off and, when sent, their choice between instant DMs (`null`) and a daily digest (#114).
 */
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
  const digest = parsed.data.digest === undefined ? undefined : normalizeDigest(parsed.data.digest);
  if (digest === undefined && parsed.data.digest !== undefined)
    throw new AppError('Choose an hour and a time zone for the daily digest.', 400, 'INVALID_DM_DIGEST', true);
  const saved = await saveDmSettings(id, parsed.data.off);
  const savedDigest = digest === undefined ? await readDigestSetting(id) : await saveDigestSetting(id, digest);
  void recordAudit({
    event: 'notifications.discord_dms_changed',
    outcome: 'success',
    actor: id,
    data: {
      off: saved.off.join(',') || 'none',
      delivery: savedDigest ? `digest ${savedDigest.hour}:00 ${savedDigest.timeZone}` : 'instant',
      source: 'dashboard',
    },
  });
  return envelope(saved, savedDigest);
}
