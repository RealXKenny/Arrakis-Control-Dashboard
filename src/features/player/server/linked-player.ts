import '../../../lib/assert-server';
import { z } from 'zod';
import { getDiscordPlayer } from '../../../server/integrations/dune';
import { AppError } from '../../../lib/errors';
import { rememberMember } from '../../staff/server/member-directory';
const id = z.union([z.string(), z.number().int().safe()]);
const linkedPlayerSchema = z.object({
  linked: z.boolean(),
  onlineStatus: z.string().nullable().optional(),
  ok: z.boolean().optional(),
  pawnId: id.optional().nullable(),
  controllerId: id.optional().nullable(),
  characterName: z.string().optional(),
  online: z.boolean().optional(),
});
export function normalizeLinkedPlayer(value: unknown) {
  const parsed = linkedPlayerSchema.safeParse(value);
  if (!parsed.success) throw new AppError('Unable to read linked character', 502, 'UPSTREAM_ERROR', true);
  return parsed.data;
}
export async function getLinkedPlayer(actor: unknown, options?: { timeout?: number }) {
  const player = normalizeLinkedPlayer(await (options ? getDiscordPlayer(actor, options) : getDiscordPlayer(actor)));
  // Staff member search finds people by character name, which only this read knows (throttled, never throws).
  const who = actor && typeof actor === 'object' ? (actor as { userId?: unknown; username?: unknown }) : {};
  if (player.linked && player.characterName && typeof who.userId === 'string')
    void rememberMember(who.userId, {
      username: typeof who.username === 'string' ? who.username : null,
      character: player.characterName,
    });
  return player;
}
