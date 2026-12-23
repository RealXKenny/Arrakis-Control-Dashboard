import '../../../lib/assert-server';
import { json, requireApiSession } from '../../../server/http';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { AppError } from '../../../lib/errors';
import { spendReadBudget } from '../../../server/read-budget';
import { readPowerWarnings } from '../../game-records/server/load';
import { noticeboardGuildId } from '../noticeboard';
import { GUILD_OFFICER_ROLE } from '../ranks';
import { baseUpkeep } from '../upkeep';
import { guildMemberName } from '../member-identity';
import { requireGuildMember } from './member-access';

export async function getBaseUpkeep(_request: Request, ctx: { params: Promise<{ guildId: string }> }) {
  const session = await requireApiSession();
  const parsed = noticeboardGuildId.safeParse((await ctx.params).guildId);
  if (!parsed.success) throw new AppError('Invalid guild ID.', 400, 'INVALID_GUILD_ID', true);
  const limit = await checkRateLimit(`guild:upkeep:${session.user.id}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed || !(await spendReadBudget()).allowed)
    throw new AppError('Guild verification is temporarily limited. Try again shortly.', 429, 'UPKEEP_LIMITED', true);
  const access = await requireGuildMember(session, parsed.data);
  if (access.role < GUILD_OFFICER_ROLE)
    throw new AppError('Only officers can see base upkeep.', 403, 'GUILD_OFFICER_REQUIRED', true);
  const warnings = await readPowerWarnings();
  // Null: the game database is off, so the card is not shown.
  if (!warnings) return json({ ok: true, data: { bases: null } });
  const members = new Map<string, string>();
  for (const row of access.roster)
    for (const id of [row.player_id, row.playerId, row.controllerId, row.controller_id])
      if (typeof id === 'string' || typeof id === 'number') members.set(String(id), guildMemberName(row));
  return json({ ok: true, data: { bases: baseUpkeep(warnings, members, Date.now()) } });
}
