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
import type { GuildBankView, PublicBankLot, PublicGuildMove, PublicGuildRequest } from '../contracts';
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

/**
 * The guild bank application service. A guild vault sits beside its members' own bank vaults: members deposit from
 * their bank into the guild's, and the guild's Leader and Officers (fresh in-game ranks 100 and 50, Kenny 2026-12-12)
 * withdraw to their own bank or approve a member's request, which pays into that member's bank. Nothing here calls the
 * game: Solaris and items reach a character only through the member's own bank, with its offline checks.
 *
 * Every call verifies the session, fresh roster membership and rank; accounts, guild membership and items come from
 * the server, never from the request. Moves are refused unless `BANK_ENABLED` is true; reading always works.
 */

/** In-game guild ranks that control the guild bank: Leader and Officer. */
export const GUILD_BANK_MANAGER_ROLES: ReadonlySet<number> = new Set([100, 50]);

const GUILD_ERRORS: Record<string, [number, string]> = {
  GUILD_PENDING_LIMIT: [409, 'The guild has too many open requests. Ask an officer to answer some first.'],
  MEMBER_PENDING_LIMIT: [409, 'You already have 3 open requests. Wait for an answer or cancel one.'],
};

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
    canManage: member.role !== null && GUILD_BANK_MANAGER_ROLES.has(member.role),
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
    state: move.state,
    failureCode: move.failureCode ?? null,
    createdAt: move.createdAt,
    updatedAt: move.updatedAt,
  };
}

export function publicGuildRequest(request: GuildBankRequest, owner: string): PublicGuildRequest {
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
    const [vault, mine, requests, log] = await Promise.all([
      readGuildVault(guildId),
      readVault(who.owner),
      readGuildRequests(guildId),
      listGuildMoves(guildId, LOG_PAGE + 1, offset),
    ]);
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
        .map((request) => publicGuildRequest(request, who.owner)),
      log: log.slice(0, LOG_PAGE).map(publicGuildMove),
      logHasMore: log.length > LOG_PAGE,
    };
  });
}

type AssetInput = { asset: 'solaris'; amount: string } | { asset: 'item'; lot: string; quantity: number };

export type GuildBankAction =
  | ({ action: 'deposit' | 'withdraw'; idempotencyKey: string; note?: string } & AssetInput)
  | ({ action: 'request'; note?: string } & AssetInput)
  | { action: 'approve'; requestId: string }
  | { action: 'deny'; requestId: string; reason?: string }
  | { action: 'cancel'; requestId: string };

export type GuildBankActionResult = { move?: PublicGuildMove; request?: PublicGuildRequest };

function requireManager(canManage: boolean) {
  if (!canManage)
    throw new AppError(
      'Only the guild Leader and Officers can take from the guild bank.',
      403,
      'GUILD_BANK_MANAGER_REQUIRED',
      true,
    );
}

/** Move Solaris or an item between the member's bank and the guild bank, or work with withdrawal requests. */
export async function actOnGuildBank(
  session: DashboardSession,
  guildId: string,
  input: GuildBankAction,
): Promise<GuildBankActionResult> {
  assertEnabled();
  const who = await access(session, guildId, true);
  return guard(async () => {
    const deps = guildBankDeps();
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
      if (input.asset === 'solaris') {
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
        move = await startGuildMove(deps, { ...base, asset: 'item', lot: input.lot, item, quantity: input.quantity });
      }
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
      return { request: publicGuildRequest(request, who.owner) };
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
      return { request: publicGuildRequest(next, who.owner) };
    }

    requireManager(who.canManage);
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
      return { request: publicGuildRequest(next, who.owner) };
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
      request: publicGuildRequest(settled.request, who.owner),
      ...(settled.move ? { move: publicGuildMove(settled.move) } : {}),
    };
  });
}

const approvalKey = (requestId: string) => `rq-${requestId}`;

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
