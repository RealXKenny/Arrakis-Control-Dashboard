import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { spendReadBudget } from '../../../server/read-budget';
import type { DashboardSession } from '../../auth/server/session-store';
import { MAX_TRANSFER, formatAmount, parseAmount } from '../../casino/ledger/amount';
import { guildMemberId } from '../../guilds/member-identity';
import { requireGuildMember } from '../../guilds/server/member-access';
import { GUILD_BANK_FAILURE_TEXT } from '../contracts';
import type { GuildBankView, PublicBankLot, PublicGuildMove, PublicGuildRequest } from '../contracts';
import { guildHistoryCsv, type HistoryRange } from '../history-csv';
import {
  GUILD_MOVE_TERMINAL,
  recoverGuildMoves,
  startGuildMove,
  type GuildBankDeps,
  type GuildMove,
} from '../guild/moves';
import type { VaultLot } from './vault-store';
import { readLot, readVault, vaultStore } from './vault-store';
import {
  GUILD_LOG_MAX,
  GUILD_MAX_LOTS,
  applyGuildVaultStep,
  createGuildRequest,
  guildMoveStore,
  listGuildMoves,
  readGuildLot,
  readGuildRequest,
  readGuildRequests,
  readGuildVault,
  updateGuildRequest,
  type GuildBankRequest,
} from './guild-store';
import { publicItem, toBankError } from './service';
import {
  OVER_LIMIT_PREFIX,
  isOverLimitRequest,
  parseGuildBankLimits,
  limitDay,
  type GuildBankAllowance,
} from '../guild/limits';
import {
  readAllowanceUsage,
  readGuildBankLimits,
  releaseAllowance,
  reserveAllowance,
  saveGuildBankLimits,
  type AllowanceAsset,
} from './guild-limits-store';
import { clearGuildBankGoal, readGuildBankGoal, saveGuildBankGoal } from './guild-goal-store';
import { goalProgress, parseGuildBankGoal } from '../guild/goal';

/**
 * The guild bank application service. A guild vault sits beside its members' own bank vaults: members deposit from
 * their bank into the guild's, and the guild's managers withdraw to their own bank or approve a member's request,
 * which pays into that member's bank. Nothing here calls the game: Solaris and items reach a character only through
 * the member's own bank, with its offline checks.
 *
 * Managers are the Leader plus any rank the leader gave the `bank` permission (#116; Officers by default, as they
 * have had since Kenny's 2026-12-12 decision). The Leader may set daily withdrawal limits per member (#104,
 * `guild/limits.ts`): a manager other than the Leader who would go past one gets an over-limit request instead of a
 * withdrawal, which another manager must approve. Every call verifies the session, fresh roster membership and rank;
 * accounts, guild membership and items come from the server, never from the request. Moves are refused unless
 * `BANK_ENABLED` is true; reading always works.
 */

const GUILD_ERRORS: Record<string, [number, string]> = {
  GUILD_PENDING_LIMIT: [409, 'The guild has too many open requests. Ask an officer to answer some first.'],
  MEMBER_PENDING_LIMIT: [409, 'You already have 3 open requests. Wait for an answer or cancel one.'],
};

const SELF_APPROVAL_ERROR = new AppError(
  'Another manager must decide this request: nobody can approve or deny their own withdrawal.',
  403,
  'GUILD_BANK_SELF_APPROVAL',
  true,
);

function toGuildBankError(error: unknown): unknown {
  const code = (error as { code?: unknown } | null)?.code;
  const known = typeof code === 'string' ? GUILD_ERRORS[code] : undefined;
  if (known) return new AppError(known[1], known[0], String(code), true);
  return toBankError(error);
}

async function guard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw toGuildBankError(error);
  }
}

function ownerOf(session: DashboardSession): string {
  const id = session.user.id;
  if (!/^[A-Za-z0-9_.-]{1,64}$/.test(id)) throw new AppError('Invalid account.', 403, 'FORBIDDEN', true);
  return id;
}

function assertEnabled() {
  if (!getServerEnv().BANK_ENABLED)
    throw new AppError('The bank is closed. Deposits and withdrawals are not enabled.', 403, 'FEATURE_DISABLED', true);
}

export function guildBankDeps(): GuildBankDeps {
  return {
    memberVault: (owner, op) => vaultStore.apply(owner, op),
    guildVault: applyGuildVaultStep,
    moves: guildMoveStore,
    now: () => Date.now(),
    audit: (event) => void recordAudit(event),
  };
}

let lastSweep = 0;
function sweepSometimes() {
  if (Date.now() - lastSweep < 60_000) return;
  lastSweep = Date.now();
  void recoverGuildMoves(guildBankDeps()).catch(() => undefined);
}

async function access(session: DashboardSession, guildId: string, write: boolean) {
  const owner = ownerOf(session);
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(guildId)) throw new AppError('Invalid guild ID.', 400, 'INVALID_GUILD_ID', true);
  const limit = await checkRateLimit(`guild-bank:${write ? 'write' : 'read'}:${owner}`, {
    limit: write ? 20 : 60,
    windowMs: 60_000,
  });
  if (!limit.allowed)
    throw new AppError(
      'You are going too fast. Try again in a moment.',
      limit.storageUnavailable ? 503 : 429,
      'RATE_LIMITED',
      true,
    );
  if (!(await spendReadBudget()).allowed)
    throw new AppError('Guild verification is temporarily limited.', 429, 'RATE_LIMITED', true);
  const member = await requireGuildMember(session, guildId);
  if (!member.memberId)
    throw new AppError('Your character could not be verified.', 503, 'GUILD_VERIFICATION_UNAVAILABLE', true);
  return {
    owner,
    guildId,
    memberId: member.memberId,
    name: member.authorName,
    roster: member.roster,
    canManage: member.permissions.bank,
    /** The Leader (role 100): sets the daily limits (#104) and is never held by them. */
    isLeader: member.canEdit,
  };
}

const lotView = (lot: VaultLot): PublicBankLot => ({
  lot: lot.lot,
  item: publicItem(lot.item),
  available: lot.available,
  reserved: lot.reserved,
});

export function publicGuildMove(move: GuildMove): PublicGuildMove {
  const asset = move.asset;
  return {
    id: move.id,
    kind: move.kind,
    asset: asset.type,
    amount: asset.type === 'solaris' ? asset.amount : String(asset.quantity),
    itemName: asset.type === 'item' ? asset.item.name : null,
    memberName: move.memberName,
    actorName: move.actorName,
    note: move.note ?? null,
    fromRequest: Boolean(move.requestId),
    overLimit: isOverLimitRequest(move.requestId),
    // A request's withdrawal is made by the manager who approved it, so the actor is the approver (#104 history).
    approvedByName: move.requestId ? move.actorName : null,
    state: move.state,
    failureCode: move.failureCode ?? null,
    createdAt: move.createdAt,
    updatedAt: move.updatedAt,
  };
}

export function publicGuildRequest(request: GuildBankRequest, owner: string, canManage = false): PublicGuildRequest {
  const asset = request.asset;
  return {
    id: request.id,
    requesterName: request.requesterName,
    mine: request.requester === owner,
    asset: asset.type,
    amount: asset.type === 'solaris' ? asset.amount : String(asset.quantity),
    itemName: asset.type === 'item' ? asset.itemName : null,
    lot: asset.type === 'item' ? asset.lot : null,
    note: request.note ?? null,
    status: request.status,
    overLimit: isOverLimitRequest(request.id),
    canDecide: canManage && request.status === 'pending' && request.requester !== owner,
    deciderName: request.deciderName ?? null,
    reason: request.reason ?? null,
    failureCode: request.failureCode ?? null,
    createdAt: request.createdAt,
    decidedAt: request.decidedAt ?? null,
  };
}

const LOG_PAGE = 50;

/** The guild vault, the member's own bank, requests and the log. Members only; reading works while the bank is closed. */
export async function loadGuildBank(session: DashboardSession, guildId: string, offset = 0): Promise<GuildBankView> {
  const who = await access(session, guildId, false);
  sweepSometimes();
  return guard(async () => {
    const [vault, mine, requests, log, limits, goal] = await Promise.all([
      readGuildVault(guildId),
      readVault(who.owner),
      readGuildRequests(guildId),
      listGuildMoves(guildId, LOG_PAGE + 1, offset),
      readGuildBankLimits(guildId),
      readGuildBankGoal(guildId),
    ]);
    const limited = who.canManage && !who.isLeader && (limits.solarisPerDay !== null || limits.itemsPerDay !== null);
    const allowance: GuildBankAllowance | null = limited ? await readAllowanceUsage(guildId, who.owner) : null;
    if (who.canManage) void resumeApproved(guildId, requests).catch(() => undefined);
    return {
      enabled: getServerEnv().BANK_ENABLED,
      canManage: who.canManage,
      solaris: vault.solaris,
      solarisReserved: vault.solarisReserved,
      lots: vault.lots.map(lotView),
      maxLots: GUILD_MAX_LOTS,
      myBank: { solaris: mine.solaris, lots: mine.lots.map(lotView) },
      requests: requests
        .filter((request) => who.canManage || request.requester === who.owner)
        .slice(0, 50)
        .map((request) => publicGuildRequest(request, who.owner, who.canManage)),
      log: log.slice(0, LOG_PAGE).map(publicGuildMove),
      logHasMore: log.length > LOG_PAGE,
      isLeader: who.isLeader,
      limits: { solarisPerDay: limits.solarisPerDay, itemsPerDay: limits.itemsPerDay },
      allowance,
      // Progress counts the Solaris the page shows as the guild's (available, not reserved for pending withdrawals).
      goal: goal ? { ...goal, progress: goalProgress(goal, vault.solaris, Date.now()) } : null,
    };
  });
}

/** Log entries read per Redis round trip while exporting; `listGuildMoves` reads at most 200 at a time. */
const EXPORT_PAGE = 200;

/**
 * Guild bank history download (#103): the deposit and withdrawal log inside the range as CSV. Same access as reading
 * the guild bank (session, fresh roster membership, the read rate limit and read budget), because every member can
 * already page through the whole log on the guild bank page; the file adds nothing the page does not show. The log is
 * newest first and keeps the newest `GUILD_LOG_MAX` (1,000) moves, so paging stops at the first page that reaches back
 * past the start of the range.
 */
export async function exportGuildBankHistory(
  session: DashboardSession,
  guildId: string,
  range: HistoryRange,
): Promise<string> {
  await access(session, guildId, false);
  return guard(async () => {
    const moves: GuildMove[] = [];
    for (let offset = 0; offset < GUILD_LOG_MAX; offset += EXPORT_PAGE) {
      const page = await listGuildMoves(guildId, EXPORT_PAGE, offset);
      moves.push(...page);
      const oldest = page.at(-1);
      if (page.length < EXPORT_PAGE || (oldest && oldest.createdAt < range.from)) break;
    }
    return guildHistoryCsv(moves.map(publicGuildMove), range, GUILD_BANK_FAILURE_TEXT);
  });
}

type AssetInput = { asset: 'solaris'; amount: string } | { asset: 'item'; lot: string; quantity: number };

export type GuildBankAction =
  | ({ action: 'deposit' | 'withdraw'; idempotencyKey: string; note?: string } & AssetInput)
  | ({ action: 'request'; note?: string } & AssetInput)
  | { action: 'approve'; requestId: string }
  | { action: 'deny'; requestId: string; reason?: string }
  | { action: 'cancel'; requestId: string }
  | { action: 'limits'; solarisPerDay?: string | null; itemsPerDay?: number | null }
  | { action: 'goal'; name: string; amount: string; deadline?: string | null }
  | { action: 'goal'; clear: true };

export type GuildBankActionResult = {
  move?: PublicGuildMove;
  request?: PublicGuildRequest;
  /** True when a withdrawal went past the daily limit and became a request for another manager (#104). */
  overLimit?: boolean;
  limits?: { solarisPerDay: string | null; itemsPerDay: number | null };
  /** The saved goal after a `goal` action (#129); null once cleared. */
  goal?: { name: string; amount: string; deadline: string | null } | null;
};

function requireManager(canManage: boolean) {
  if (!canManage)
    throw new AppError(
      'Only the guild Leader and Officers can take from the guild bank.',
      403,
      'GUILD_BANK_MANAGER_REQUIRED',
      true,
    );
}

/**
 * Sets or clears the guild's savings goal (#129). Leader and ranks with the Guild bank permission (`canManage`) only,
 * checked against the fresh roster; ordinary members only see it. Uses the write rate limit like every other guild
 * bank change and records `guild_bank.goal_updated` in the audit log.
 * @throws AppError 403 `GUILD_BANK_MANAGER_REQUIRED` for members without the permission, 400 `INVALID_GUILD_BANK_GOAL`
 * for a bad name, amount or deadline.
 */
async function setGuildBankGoal(
  session: DashboardSession,
  guildId: string,
  input: Extract<GuildBankAction, { action: 'goal' }>,
): Promise<GuildBankActionResult> {
  const who = await access(session, guildId, true);
  if (!who.canManage)
    throw new AppError(
      'Only the guild Leader and ranks with the Guild bank permission can set the savings goal.',
      403,
      'GUILD_BANK_MANAGER_REQUIRED',
      true,
    );
  return guard(async () => {
    if ('clear' in input) {
      await clearGuildBankGoal(guildId);
      void recordAudit({
        event: 'guild_bank.goal_updated',
        outcome: 'success',
        actor: who.owner,
        data: { guildId, cleared: true },
      });
      return { goal: null };
    }
    const goal = parseGuildBankGoal(
      { name: input.name, amount: input.amount, deadline: input.deadline ?? null },
      Date.now(),
    );
    if (!goal)
      throw new AppError(
        'Enter a name of up to 60 characters, a whole number of Solaris from 1 to 1,000,000,000,000 and, if you want one, a deadline from today up to three years ahead.',
        400,
        'INVALID_GUILD_BANK_GOAL',
        true,
      );
    const saved = await saveGuildBankGoal(guildId, goal, who.name);
    void recordAudit({
      event: 'guild_bank.goal_updated',
      outcome: 'success',
      actor: who.owner,
      data: { guildId, amount: saved.amount, deadline: saved.deadline },
    });
    return { goal: { name: saved.name, amount: saved.amount, deadline: saved.deadline } };
  });
}

/** Move Solaris or an item between the member's bank and the guild bank, or work with withdrawal requests. */
export async function actOnGuildBank(
  session: DashboardSession,
  guildId: string,
  input: GuildBankAction,
): Promise<GuildBankActionResult> {
  // A savings goal (#129) never moves, holds or reserves Solaris, so managers may set it while the bank is closed,
  // like reading the bank. Every other action moves something and needs BANK_ENABLED.
  if (input.action === 'goal') return setGuildBankGoal(session, guildId, input);
  assertEnabled();
  const who = await access(session, guildId, true);
  return guard(async () => {
    const deps = guildBankDeps();
    if (input.action === 'limits') {
      if (!who.isLeader)
        throw new AppError('Only the guild Leader can set withdrawal limits.', 403, 'GUILD_LEADER_REQUIRED', true);
      const limits = parseGuildBankLimits({
        solarisPerDay: input.solarisPerDay ?? null,
        itemsPerDay: input.itemsPerDay ?? null,
      });
      if (!limits)
        throw new AppError(
          'Enter whole numbers: Solaris up to 1,000,000,000,000 and items up to 1,000,000, or leave a limit empty.',
          400,
          'INVALID_GUILD_BANK_LIMITS',
          true,
        );
      const saved = await saveGuildBankLimits(guildId, limits, who.name);
      void recordAudit({
        event: 'guild_bank.limits_updated',
        outcome: 'success',
        actor: who.owner,
        data: { guildId, solarisPerDay: saved.solarisPerDay, itemsPerDay: saved.itemsPerDay },
      });
      return { limits: { solarisPerDay: saved.solarisPerDay, itemsPerDay: saved.itemsPerDay } };
    }

    if (input.action === 'deposit' || input.action === 'withdraw') {
      const kind = input.action === 'deposit' ? 'deposit' : 'withdrawal';
      if (kind === 'withdrawal') requireManager(who.canManage);
      const base = {
        guildId,
        kind,
        member: who.owner,
        memberName: who.name,
        actor: who.owner,
        actorName: who.name,
        idempotencyKey: input.idempotencyKey,
        note: input.note,
      } as const;
      let move: GuildMove;
      // Daily limits (#104) hold every manager's direct withdrawal except the Leader's; deposits are never limited.
      const limited = kind === 'withdrawal' && !who.isLeader;
      const day = limitDay(Date.now());
      if (input.asset === 'solaris') {
        const amount = parseAmount(input.amount, MAX_TRANSFER);
        const allowance: AllowanceAsset = { kind: 'solaris', amount };
        if (limited && (await reserveAllowance(guildId, who.owner, allowance, input.idempotencyKey)) === 'over')
          return overLimitRequest(who, guildId, input.idempotencyKey, input.note, {
            type: 'solaris',
            amount: formatAmount(amount),
          });
        move = await startGuildMove(deps, { ...base, asset: 'solaris', amount: input.amount });
      } else {
        const item = kind === 'deposit' ? await readLot(who.owner, input.lot) : await readGuildLot(guildId, input.lot);
        if (!item)
          throw new AppError(
            kind === 'deposit' ? 'That item is no longer in your bank.' : 'That item is no longer in the guild bank.',
            404,
            'NOT_FOUND',
            true,
          );
        if (
          limited &&
          (await reserveAllowance(
            guildId,
            who.owner,
            { kind: 'items', amount: input.quantity },
            input.idempotencyKey,
          )) === 'over'
        )
          return overLimitRequest(who, guildId, input.idempotencyKey, input.note, {
            type: 'item',
            lot: input.lot,
            itemName: item.name,
            quantity: input.quantity,
          });
        move = await startGuildMove(deps, { ...base, asset: 'item', lot: input.lot, item, quantity: input.quantity });
      }
      // A withdrawal that moved nothing gives its share of the day's limit back.
      if (limited && move.state === 'failed')
        await releaseAllowance(
          guildId,
          who.owner,
          input.asset === 'solaris' ? 'solaris' : 'items',
          input.idempotencyKey,
          day,
        ).catch(() => undefined);
      return { move: publicGuildMove(move) };
    }

    if (input.action === 'request') {
      let asset: GuildBankRequest['asset'];
      if (input.asset === 'solaris') {
        asset = { type: 'solaris', amount: formatAmount(parseAmount(input.amount, MAX_TRANSFER)) };
      } else {
        const lot = (await readGuildVault(guildId)).lots.find((row) => row.lot === input.lot);
        if (!lot) throw new AppError('That item is no longer in the guild bank.', 404, 'NOT_FOUND', true);
        if (!Number.isSafeInteger(input.quantity) || input.quantity < 1 || input.quantity > lot.available)
          throw new AppError('The guild bank does not have that many.', 409, 'INSUFFICIENT_ITEMS', true);
        asset = { type: 'item', lot: lot.lot, itemName: lot.item.name, quantity: input.quantity };
      }
      const request: GuildBankRequest = {
        id: randomUUID(),
        requester: who.owner,
        requesterMemberId: who.memberId,
        requesterName: who.name,
        asset,
        ...(input.note?.trim() ? { note: input.note.trim().slice(0, 200) } : {}),
        status: 'pending',
        createdAt: Date.now(),
      };
      await createGuildRequest(guildId, request);
      void recordAudit({
        event: 'guild_bank.request.created',
        outcome: 'success',
        actor: who.owner,
        data: { guildId, requestId: request.id },
      });
      return { request: publicGuildRequest(request, who.owner, who.canManage) };
    }

    if (!('requestId' in input)) throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
    const request = await readGuildRequest(guildId, input.requestId);
    if (!request) throw new AppError('That request no longer exists.', 404, 'NOT_FOUND', true);

    if (input.action === 'cancel') {
      if (request.requester !== who.owner)
        throw new AppError('Only the member who asked can cancel a request.', 403, 'FORBIDDEN', true);
      const next = await updateGuildRequest(guildId, 'pending', {
        ...request,
        status: 'cancelled',
        decidedAt: Date.now(),
      });
      return { request: publicGuildRequest(next, who.owner, who.canManage) };
    }

    requireManager(who.canManage);
    // Four eyes (#104): a manager never decides their own request, over-limit or not.
    if (request.requester === who.owner) throw SELF_APPROVAL_ERROR;
    if (input.action === 'deny') {
      const reason = input.reason?.trim().slice(0, 200);
      const next = await updateGuildRequest(guildId, 'pending', {
        ...request,
        status: 'denied',
        decidedAt: Date.now(),
        decider: who.owner,
        deciderName: who.name,
        ...(reason ? { reason } : {}),
      });
      void recordAudit({
        event: 'guild_bank.request.denied',
        outcome: 'success',
        actor: who.owner,
        data: { guildId, requestId: request.id },
      });
      return { request: publicGuildRequest(next, who.owner, who.canManage) };
    }

    // Approve: the requester must still be on the fresh roster, then the request is claimed before anything moves.
    if (!who.roster.some((row) => guildMemberId(row) === request.requesterMemberId))
      throw new AppError(
        `${request.requesterName} is no longer in the guild. Deny the request instead.`,
        409,
        'REQUESTER_LEFT_GUILD',
        true,
      );
    const approved = await updateGuildRequest(guildId, 'pending', {
      ...request,
      status: 'approved',
      decidedAt: Date.now(),
      decider: who.owner,
      deciderName: who.name,
      moveId: `gb-${approvalKey(request.id)}`,
    });
    const settled = await payRequest(deps, guildId, approved);
    return {
      request: publicGuildRequest(settled.request, who.owner, who.canManage),
      ...(settled.move ? { move: publicGuildMove(settled.move) } : {}),
    };
  });
}

const approvalKey = (requestId: string) => `rq-${requestId}`;

type Access = Awaited<ReturnType<typeof access>>;

/**
 * Turns a withdrawal past the daily limit into a pending request that another manager decides (#104). Its id is
 * derived from the withdrawal's idempotency key, so a retried click finds the same request instead of a second one.
 */
async function overLimitRequest(
  who: Access,
  guildId: string,
  idempotencyKey: string,
  note: string | undefined,
  asset: GuildBankRequest['asset'],
): Promise<GuildBankActionResult> {
  const request: GuildBankRequest = {
    id: `${OVER_LIMIT_PREFIX}${idempotencyKey}`,
    requester: who.owner,
    requesterMemberId: who.memberId,
    requesterName: who.name,
    asset,
    ...(note?.trim() ? { note: note.trim().slice(0, 200) } : {}),
    status: 'pending',
    createdAt: Date.now(),
  };
  try {
    await createGuildRequest(guildId, request);
  } catch (error) {
    if ((error as { code?: unknown } | null)?.code !== 'IDEMPOTENCY_CONFLICT') throw error;
    const existing = await readGuildRequest(guildId, request.id);
    if (!existing || existing.requester !== who.owner) throw error;
    return { request: publicGuildRequest(existing, who.owner, who.canManage), overLimit: true };
  }
  void recordAudit({
    event: 'guild_bank.request.over_limit',
    outcome: 'success',
    actor: who.owner,
    data: { guildId, requestId: request.id },
  });
  return { request: publicGuildRequest(request, who.owner, who.canManage), overLimit: true };
}

/** Run the withdrawal an approved request stands for, and record a failure on the request. Safe to repeat. */
async function payRequest(
  deps: GuildBankDeps,
  guildId: string,
  request: GuildBankRequest,
): Promise<{ request: GuildBankRequest; move: GuildMove | null }> {
  const asset = request.asset;
  const base = {
    guildId,
    kind: 'withdrawal',
    member: request.requester,
    memberName: request.requesterName,
    actor: request.decider ?? '',
    actorName: request.deciderName ?? 'Officer',
    idempotencyKey: approvalKey(request.id),
    requestId: request.id,
    note: request.note,
  } as const;
  let move: GuildMove | null = null;
  if (asset.type === 'solaris') {
    move = await startGuildMove(deps, { ...base, asset: 'solaris', amount: asset.amount });
  } else {
    const existing = await guildMoveStore.get({ guildId, id: request.moveId ?? '' }).catch(() => null);
    const item = existing?.asset.type === 'item' ? existing.asset.item : await readGuildLot(guildId, asset.lot);
    if (item)
      move = await startGuildMove(deps, {
        ...base,
        asset: 'item',
        lot: asset.lot,
        item,
        quantity: asset.quantity,
      });
  }
  if (!move || move.state === 'failed') {
    const failed = await updateGuildRequest(guildId, 'approved', {
      ...request,
      status: 'failed',
      failureCode: move?.failureCode ?? 'INSUFFICIENT_GUILD_FUNDS',
    });
    return { request: failed, move };
  }
  return { request, move };
}

/** Approved requests whose withdrawal never started or never finished (a crash right after approval). */
async function resumeApproved(guildId: string, requests: GuildBankRequest[]) {
  const now = Date.now();
  const stale = requests
    .filter(
      (request) =>
        request.status === 'approved' &&
        request.decidedAt &&
        now - request.decidedAt > 60_000 &&
        now - request.decidedAt < 24 * 60 * 60_000,
    )
    .slice(0, 20);
  for (const request of stale) {
    const move = await guildMoveStore.get({ guildId, id: request.moveId ?? '' }).catch(() => null);
    if (move && GUILD_MOVE_TERMINAL.has(move.state) && move.state === 'completed') continue;
    await payRequest(guildBankDeps(), guildId, request).catch(() => undefined);
  }
}
