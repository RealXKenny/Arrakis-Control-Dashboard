import '../../../lib/assert-server';
import { currentPassSeason, seasonPassSummary, type SeasonPassSummary } from '../pass-summary';
import { claimState, loadGameClaims } from './claims';
import { listSeasons, loadMember } from './store';

/**
 * Reads one member's season pass summary (#207, bot #134) for the Portal card and the bot's `/season`.
 *
 * Read-only: it never syncs objectives or claims anything. XP is what the member's last sync on the season pass page
 * stored, so a member who has not opened the pass recently can be a few objectives behind; both views say so and
 * link to the pass, where opening it syncs.
 *
 * @param owner The member's Discord user ID, taken from the session or the bot's verified request, never a body field
 *   that names someone else.
 * @returns `null` when there is no published season at all. Throws when Redis or a record cannot be read, so callers
 *   can show "unavailable" instead of an empty pass.
 */
export async function readSeasonPassSummary(owner: string, now = Date.now()): Promise<SeasonPassSummary | null> {
  const season = currentPassSeason(await listSeasons(0), now);
  if (!season) return null;
  const [member, claims] = await Promise.all([loadMember(season.id, owner), loadGameClaims(season.id, owner)]);
  const definition = member.season.value.definition;
  const xp = member.progress.value.xp;
  return seasonPassSummary(
    member.season.value,
    xp,
    (reward) => claimState(definition, xp, reward, claims.value[reward.id]),
    now,
  );
}
