import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { noteEconomyEvent } from '../../bank/server/weekly-economy';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { getDuneClient, type DuneConsoleClient } from '../../../server/integrations/dune';
import type { BankMember } from '../../bank/server/service';
import { vaultStore } from '../../bank/server/vault-store';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { guildIdOfCharacter } from '../../player/server/handler';
import {
  BOUNTY_CLAIM_HOURS,
  BOUNTY_COOLDOWN_HOURS,
  BOUNTY_DAYS,
  BOUNTY_MAX_ACTIVE,
  BOUNTY_MIN,
  type BountyBoardResponse,
  type PublicBounty,
} from '../model';
import {
  cancelBounty,
  claimBounty,
  madeKill,
  postBounty,
  resolveTarget,
  sweepBounties,
  type Bounty,
  type BountyDeps,
  type BountySweep,
} from './engine';
import { FEED_KILLS, parseCombatFeed } from './feed';
import { bountyStore, readActiveBounties, readTargets, saveTargets } from './store';

/**
 * The bounty board for a member, on the website or from Discord. The member's account, name and character come from
 * the verified session (or the bot's named Discord member) and a fresh Discord adapter link check; requests name only
 * a target's character name, an amount, an idempotency key or a bounty id.
 */

const ERRORS: Record<string, [number, string]> = {
  INVALID_REQUEST: [400, 'Invalid request.'],
  INVALID_AMOUNT: [400, 'Enter a whole number of Solaris.'],
  BOUNTY_TOO_SMALL: [400, `A bounty needs at least ${BOUNTY_MIN.toLocaleString('en-US')} Solaris.`],
  TARGET_NOT_FOUND: [404, 'No player with PvP history has that name. Check the spelling on the PvP leaderboard.'],
  TARGET_AMBIGUOUS: [409, 'Several characters share that name, so a bounty cannot be placed on it.'],
  OWN_CHARACTER: [409, 'You cannot put a bounty on your own character.'],
  TOO_MANY_BOUNTIES: [409, `You already have ${BOUNTY_MAX_ACTIVE} bounties running. Wait for one to finish first.`],
  INSUFFICIENT_BANK_FUNDS: [409, 'Not enough Solaris in your bank (some may be reserved for something else).'],
  IDEMPOTENCY_CONFLICT: [409, 'That request key was already used.'],
  BOUNTY_NOT_FOUND: [404, 'That bounty no longer exists.'],
  BOUNTY_WON: [409, 'A kill is already recorded on this bounty, so it can no longer be taken down.'],
  NOT_CANCELLABLE: [409, 'This bounty is already finished.'],
  NOT_YOUR_KILL: [403, 'Only the player whose recorded kill won this bounty can collect it.'],
  OWN_BOUNTY: [403, 'You cannot collect your own bounty. It is back on the board for someone else.'],
  SAME_GUILD: [
    403,
    'You are in the same guild as the target, so this kill does not count. The bounty is back on the board.',
  ],
  BOUNTY_COOLDOWN: [
    403,
    `You already collected a kill of this player in the last ${BOUNTY_COOLDOWN_HOURS} hours. The bounty is back on the board.`,
  ],
  GUILD_CHECK_UNAVAILABLE: [503, 'Guilds could not be checked right now. Try again shortly; your kill still counts.'],
  STATE_CONFLICT: [409, 'That bounty changed while you were looking. Refresh and try again.'],
  BALANCE_LIMIT: [409, 'Your bank cannot hold that much Solaris. Withdraw some first.'],
};

export function toBountyError(error: unknown): unknown {
  if (error instanceof AppError) return error;
  const code = (error as { code?: unknown } | null)?.code;
  const known = typeof code === 'string' ? ERRORS[code] : undefined;
  return known ? new AppError(known[1], known[0], String(code), true) : error;
}

async function guard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw toBountyError(error);
  }
}

export function bountyDeps(): BountyDeps {
  return {
    vault: vaultStore,
    bounties: bountyStore,
    now: () => Date.now(),
    audit: (event) => {
      void recordAudit(event);
      // Weekly totals for the bot's recap (#154); never fails the transfer.
      void noteEconomyEvent(event);
    },
    assertEnabled() {
      if (!getServerEnv().BANK_ENABLED)
        throw new AppError('The player bank is closed, so bounties are paused.', 403, 'FEATURE_DISABLED', true);
    },
  };
}

/** One worker tick: read recent kills and PvP characters from the Console, then move every bounty along. */
export async function tickBounties(
  client: Pick<DuneConsoleClient, 'request'> = getDuneClient(),
): Promise<BountySweep & { kills: number; supported: boolean }> {
  let feed: ReturnType<typeof parseCombatFeed> | undefined;
  try {
    feed = parseCombatFeed(
      await client.request('GET', '/api/players/combat', {
        query: { leaderboardLimit: 'all', killsLimit: FEED_KILLS },
        retryRead: true,
      }),
    );
    if (feed) await saveTargets(feed.targets);
  } catch {
    feed = undefined;
  }
  // Recovery and refunds run even when combat could not be read; only new wins need a reading.
  const sweep = await sweepBounties(bountyDeps(), feed ? feed.kills : null);
  return { ...sweep, kills: feed?.kills.length ?? 0, supported: feed !== null };
}

type Character = { linked: boolean; ids: Set<string>; name: string | null };

async function character(member: BankMember): Promise<Character> {
  try {
    const player = await getLinkedPlayer(
      {
        guildId: member.guildId,
        channelId: member.source,
        userId: member.id,
        username: member.username,
        roleIds: member.roleIds,
        interactionId: `bounty-${Date.now()}`,
        commandName: 'bounty',
      },
      { timeout: 5000 },
    );
    const ids = new Set(
      [player.pawnId, player.controllerId]
        .map((value) => (value == null ? '' : String(value)))
        .filter((id) => /^[1-9]\d{0,19}$/.test(id)),
    );
    return { linked: player.linked && ids.size > 0, ids, name: player.characterName?.trim().slice(0, 64) || null };
  } catch {
    throw new AppError('Your linked character could not be checked. Try again shortly.', 503, 'LINK_UNAVAILABLE', true);
  }
}

function owner(member: BankMember): string {
  if (!/^[A-Za-z0-9_.-]{1,64}$/.test(member.id)) throw new AppError('Invalid account.', 403, 'FORBIDDEN', true);
  return member.id;
}

async function limit(account: string, bucket: string, max: number) {
  const result = await checkRateLimit(`bounty:${bucket}:${account}`, { limit: max, windowMs: 60_000 });
  if (!result.allowed)
    throw new AppError(
      'You are going too fast. Try again in a moment.',
      result.storageUnavailable ? 503 : 429,
      'RATE_LIMITED',
      true,
    );
}

const publicState = (bounty: Bounty): PublicBounty['state'] => {
  if (bounty.state === 'won' || bounty.state === 'paying') return 'won';
  if (bounty.state === 'claimed' || bounty.state === 'expired' || bounty.state === 'cancelled') return bounty.state;
  return bounty.state === 'refunding' ? (bounty.endedBy === 'expired' ? 'expired' : 'cancelled') : 'open';
};

/**
 * When a bounty finished (#127). A bounty's last write is the move into its final state, so `updatedAt` is when it
 * was refunded; a collected one has its own `claimedAt`. `refunding` is not finished yet: the Solaris are still on
 * their way back, so it has no end time.
 */
function endedAt(bounty: Bounty): number | null {
  if (bounty.state === 'claimed') return bounty.claimedAt ?? bounty.updatedAt;
  if (bounty.state === 'expired' || bounty.state === 'cancelled') return bounty.updatedAt;
  return null;
}

export function publicBounty(
  bounty: Bounty,
  viewer: { owner: string; ids: ReadonlySet<string>; name: string | null; staff: boolean },
): PublicBounty {
  const mine = bounty.poster.owner === viewer.owner;
  const state = publicState(bounty);
  return {
    id: bounty.id,
    targetName: bounty.target.name,
    amount: bounty.amount,
    state,
    createdAt: bounty.createdAt,
    expiresAt: bounty.expiresAt,
    kill: bounty.kill ? { at: bounty.kill.at, killerName: bounty.kill.killerName } : null,
    claimedAt: bounty.claimedAt ?? null,
    mine,
    posterName: mine || viewer.staff ? bounty.poster.name : null,
    collectable: state === 'won' && madeKill(bounty, viewer.ids, viewer.name),
    endedAt: endedAt(bounty),
    // Dev note: who pulled the plug stays between the poster and staff; the rest of the board just sees a refund.
    endReason:
      (mine || viewer.staff) && (state === 'expired' || state === 'cancelled') ? (bounty.endedBy ?? null) : null,
  };
}

const byAmount = (a: Bounty, b: Bounty) => {
  const diff = BigInt(b.amount) - BigInt(a.amount);
  return diff > 0n ? 1 : diff < 0n ? -1 : a.createdAt - b.createdAt;
};

/** The board, recent payouts and the member's own bounties. Reading works while the bank is closed. */
export async function loadBountyBoard(member: BankMember, staff: boolean): Promise<BountyBoardResponse> {
  const account = owner(member);
  await limit(account, 'read', 60);
  const who = await character(member).catch(() => ({ linked: false, ids: new Set<string>(), name: null }));
  const viewer = { owner: account, ids: who.ids, name: who.name, staff };
  const [active, recent, mine] = await guard(() =>
    Promise.all([readActiveBounties(), bountyStore.listRecent(10), bountyStore.listFor(account, 50)]),
  );
  return {
    ok: true,
    bankOpen: getServerEnv().BANK_ENABLED,
    linked: who.linked,
    staff,
    board: active
      .filter((row) => ['open', 'won', 'paying'].includes(row.state))
      .sort(byAmount)
      .map((row) => publicBounty(row, viewer)),
    recent: recent.map((row) => publicBounty(row, viewer)),
    mine: mine.map((row) => publicBounty(row, viewer)),
    limits: {
      min: BOUNTY_MIN,
      maxActive: BOUNTY_MAX_ACTIVE,
      days: BOUNTY_DAYS,
      claimHours: BOUNTY_CLAIM_HOURS,
      cooldownHours: BOUNTY_COOLDOWN_HOURS,
    },
  };
}

/**
 * Every running bounty for the public Discord board, largest first, with who posted it. Only the bot reads this: the
 * website keeps its own rule of naming posters to themselves and staff.
 */
export async function loadActiveBountyList() {
  const active = await guard(() => readActiveBounties());
  return active
    .filter((row) => ['open', 'won', 'paying'].includes(row.state))
    .sort(byAmount)
    .map((row) => ({
      targetName: row.target.name,
      amount: row.amount,
      posterName: row.poster.name,
      state: publicState(row),
      expiresAt: row.expiresAt,
    }));
}

/** Up to 10 target names containing the query, from the characters with recorded PvP history. */
export async function searchBountyTargets(member: BankMember, query: string): Promise<string[]> {
  await limit(owner(member), 'search', 60);
  const wanted = query.trim().toLowerCase();
  if (wanted.length < 2) return [];
  const targets = await guard(() => readTargets());
  return targets
    .filter((target) => target.name.toLowerCase().includes(wanted))
    .sort((a, b) => Number(!a.name.toLowerCase().startsWith(wanted)) - Number(!b.name.toLowerCase().startsWith(wanted)))
    .slice(0, 10)
    .map((target) => target.name);
}

export async function postBountyFor(
  member: BankMember,
  name: string,
  input: { targetName: string; amount: string; idempotencyKey: string },
): Promise<PublicBounty> {
  const account = owner(member);
  await limit(account, 'write', 10);
  if (!/^[A-Za-z0-9_.-]{8,64}$/.test(input.idempotencyKey))
    throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  const who = await character(member);
  if (!who.linked) throw new AppError('Link your character before posting a bounty.', 409, 'NOT_LINKED', true);
  const id = `bt_${createHash('sha256').update(`${account}\0${input.idempotencyKey}`).digest('hex').slice(0, 32)}`;
  const bounty = await guard(async () => {
    const target = resolveTarget(await readTargets(), input.targetName);
    return postBounty(bountyDeps(), {
      id,
      poster: { owner: account, name: name.slice(0, 64) || 'A member', ids: [...who.ids] },
      target,
      amount: input.amount,
    });
  });
  return publicBounty(bounty, { owner: account, ids: who.ids, name: who.name, staff: false });
}

export async function cancelBountyFor(member: BankMember, id: string, staff: boolean): Promise<PublicBounty> {
  const account = owner(member);
  await limit(account, 'write', 10);
  const bounty = await guard(() => cancelBounty(bountyDeps(), { id, by: staff ? 'staff' : 'poster', owner: account }));
  return publicBounty(bounty, { owner: account, ids: new Set(), name: null, staff });
}

export async function claimBountyFor(member: BankMember, name: string, id: string): Promise<PublicBounty> {
  const account = owner(member);
  await limit(account, 'claim', 10);
  const who = await character(member);
  if (!who.linked) throw new AppError('Link your character before collecting bounties.', 409, 'NOT_LINKED', true);
  const bounty = await guard(() =>
    claimBounty(bountyDeps(), {
      id,
      claimant: { owner: account, name: name.slice(0, 64) || 'A member' },
      ids: who.ids,
      characterName: who.name,
      guildOf: guildIdOfCharacter,
    }),
  );
  const view = publicBounty(bounty, { owner: account, ids: who.ids, name: who.name, staff: false });
  if (bounty.state === 'paying')
    throw new AppError(ERRORS.BALANCE_LIMIT![1] + ' The bounty waits for you.', 409, 'BALANCE_LIMIT', true);
  return view;
}

/** Collect every won bounty the member's character earned (used by the bot's `/bounty collect`). */
export async function claimAllBountiesFor(
  member: BankMember,
  name: string,
): Promise<{ claimed: PublicBounty[]; refused: Array<{ targetName: string; code: string; error: string }> }> {
  const account = owner(member);
  const who = await character(member);
  if (!who.linked) throw new AppError('Link your character before collecting bounties.', 409, 'NOT_LINKED', true);
  const viewer = { owner: account, ids: who.ids, name: who.name, staff: false };
  const mineToCollect = (await guard(() => readActiveBounties())).filter(
    (row) => publicBounty(row, viewer).collectable || (row.state === 'paying' && row.claimant?.owner === account),
  );
  const claimed: PublicBounty[] = [];
  const refused: Array<{ targetName: string; code: string; error: string }> = [];
  for (const row of mineToCollect.slice(0, 10)) {
    try {
      claimed.push(await claimBountyFor(member, name, row.id));
    } catch (error) {
      const known = toBountyError(error);
      if (!(known instanceof AppError) || !known.expose) throw known;
      refused.push({ targetName: row.target.name, code: known.code ?? 'REFUSED', error: known.message });
    }
  }
  return { claimed, refused };
}
