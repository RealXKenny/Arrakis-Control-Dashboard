import '../../../lib/assert-server';
import { randomInt } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertMayDuel } from '../../casino/server/service';
import { stakeLimitPort } from '../../casino/server/play-limits';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { assertFeatureOn } from '../../staff/server/feature-switches';
import { readRestriction } from '../../staff/server/store';
import { duelAmount, playDuel, recoverDuels, type Duel, type DuelDeps, type DuelGame } from '../duels/service';
import { duelStore } from './duel-store';
import { toBankError, type BankMember } from './service';
import { vaultStore } from './vault-store';

/** The casino's scope for daily limits, so duel stakes count against the same allowance as table bets. */
const CASINO_SCOPE = 'arrakis';

function deps(): DuelDeps {
  const limits = stakeLimitPort();
  return {
    store: duelStore,
    memberVault: (owner, op) => vaultStore.apply(owner, op),
    stakes: {
      claim: (owner, key, amount) => limits.claim(owner, CASINO_SCOPE, key, amount),
      release: (owner, key) => limits.release(owner, CASINO_SCOPE, key),
    },
    random: (max) => randomInt(max),
    now: () => Date.now(),
    audit: (event) => void recordAudit(event),
  };
}

/** Duels are casino play with bank money, so both features must be on and the casino's table ceiling applies. */
function assertEnabled(amount: string) {
  const env = getServerEnv();
  if (!env.BANK_ENABLED || !env.CASINO_SOLARIS_ENABLED)
    throw new AppError('Duels are closed. They need the bank and Solaris play.', 403, 'FEATURE_DISABLED', true);
  if (BigInt(amount) > BigInt(env.CASINO_MAX_WAGER))
    throw new AppError(`The largest stake is ${env.CASINO_MAX_WAGER} Solaris.`, 400, 'STAKE_TOO_LARGE', true);
}

async function assertPlayer(asker: BankMember, userId: string): Promise<void> {
  const player = await getLinkedPlayer({
    guildId: asker.guildId,
    channelId: asker.source,
    userId,
    roleIds: [],
    interactionId: `duel-${Date.now()}`,
    commandName: 'bank',
  });
  if ((await readRestriction(userId)) || !player.linked || !(player.pawnId ?? player.controllerId))
    throw new AppError('Both players need a linked game character.', 409, 'PLAYER_NOT_LINKED', true);
  await assertMayDuel(userId);
}

export async function duelFor(
  challenger: BankMember,
  input: { opponentId: string; amount: string; game: DuelGame; idempotencyKey: string },
): Promise<Duel> {
  const limit = await checkRateLimit(`bank:duel:${challenger.id}`, { limit: 10, windowMs: 60_000 });
  if (!limit.allowed) throw new AppError('You are going too fast. Try again in a moment.', 429, 'RATE_LIMITED', true);
  try {
    if (input.opponentId === challenger.id) throw new AppError('You cannot duel yourself.', 409, 'DUEL_SELF', true);
    const amount = duelAmount(input.amount);
    assertEnabled(amount);
    // The route belongs to the casino switch; the stakes are bank money, so the bank switch closes duels too.
    await assertFeatureOn('bank');
    // A repeated request for a duel that already exists is answered from its record, even if a player has since
    // used up their limit or paused: the stakes were checked when it was first played.
    if (!(await duelStore.get(`${challenger.id}.${input.idempotencyKey}`))) {
      await assertPlayer(challenger, challenger.id);
      await assertPlayer(challenger, input.opponentId);
    }
    return await playDuel(deps(), {
      challenger: challenger.id,
      opponent: input.opponentId,
      amount,
      game: input.game,
      idempotencyKey: input.idempotencyKey,
    });
  } catch (error) {
    throw toBankError(error);
  }
}

/** Worker entry: finishes interrupted duels. Held stakes are settled even while duels are closed. */
export function recoverDuelsNow(): Promise<number> {
  return recoverDuels(deps());
}
