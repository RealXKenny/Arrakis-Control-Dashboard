import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { recordAudit } from '../../../lib/security/audit';
import { noteEconomyEvent } from './weekly-economy';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import type { DashboardSession } from '../../auth/server/session-store';
import { isOffline } from '../../casino/server/console-gateway';
import { getLinkedPlayer } from '../../player/server/linked-player';
import type { BankReadiness, BankView, DepositCandidate, PublicBankItem, PublicBankTransfer } from '../contracts';
import {
  BACKPACK,
  isStackable,
  recoverBankTransfers,
  resolveBankTransfer,
  startBankTransfer,
  type BankDeps,
  type InventoryRow,
} from '../transfers/service';
import type { BankItem, BankTransfer, BankTransferState } from '../transfers/types';
import { bankGame, readBankInventory } from './game-gateway';
import { BANK_TRANSFER_HISTORY, bankTransferStore, listBankTransfers } from './transfer-store';
import { MAX_LOTS, readLot, readVault, vaultStore } from './vault-store';

/**
 * The player bank application service. Every function takes the verified member (a dashboard session, or a Discord
 * member the bot vouches for with its service token) and derives the owner and the character from it; nothing here
 * accepts an owner, player, balance or item description from a request. Everything that moves Solaris or items is
 * refused unless `BANK_ENABLED` is true and the character is offline.
 */

/**
 * Who is using the bank. `id` is the Discord user ID, which keys the vault on both the dashboard and Discord, so the
 * same member sees one bank in both places. `source` only labels audit and link-check requests.
 */
export type BankMember = {
  id: string;
  username?: string;
  guildId: string;
  roleIds: string[];
  source: 'dashboard' | 'discord';
};

export function sessionMember(session: DashboardSession): BankMember {
  return {
    id: session.user.id,
    username: session.user.username,
    guildId: session.guildId,
    roleIds: session.roleIds || [],
    source: 'dashboard',
  };
}

const ERRORS: Record<string, [number, string]> = {
  INVALID_REQUEST: [400, 'Invalid request.'],
  AmountError: [400, 'Invalid amount.'],
  NOT_FOUND: [404, 'Not found.'],
  ITEM_NOT_FOUND: [404, 'That item is no longer in your inventory. Refresh and try again.'],
  ITEM_NOT_IN_BACKPACK: [409, 'Only items in your backpack can be deposited. Unequip it first.'],
  ITEM_NOT_RESTORABLE: [
    409,
    'This item cannot be stored because the bank could not give it back exactly (its augments are unknown or of mixed grades).',
  ],
  INSUFFICIENT_ITEMS: [409, 'There are not that many in the stack.'],
  INVENTORY_UNAVAILABLE: [503, 'The game server could not be asked for your inventory. Nothing moved.'],
  VAULT_FULL: [409, `Your bank is full (${MAX_LOTS} different items). Withdraw something first.`],
  BALANCE_LIMIT: [409, 'Your bank cannot hold that much Solaris.'],
  STATE_CONFLICT: [409, 'That changed while you were looking. Refresh and try again.'],
  NOT_RESOLVABLE: [409, 'Only transfers waiting for reconciliation can be resolved.'],
  IDEMPOTENCY_CONFLICT: [409, 'That request key was already used with different options.'],
  LOT_NOT_FOUND: [409, 'That item is no longer in your bank. Refresh and try again.'],
  INSUFFICIENT_BANK_FUNDS: [
    409,
    'Not enough of that in your bank (some may be reserved for a withdrawal or another trade).',
  ],
  TRADE_NOT_FOUND: [404, 'No open trade has that code. Check it with the other player.'],
  TRADE_OWN: [409, 'That is your own trade. Share the code with the other player.'],
  TRADE_EMPTY: [400, 'A trade needs something on at least one side.'],
  TRADE_EXPIRED: [409, 'That trade expired. Everything reserved went back to the banks.'],
  TOO_MANY_TRADES: [409, 'You have too many open trades. Finish or cancel one first.'],
  NOT_CANCELLABLE: [409, 'This trade is already being completed and can no longer be cancelled.'],
  TRADE_AWAITING_CONFIRMATION: [
    409,
    'This is a large trade. The other player has to confirm it a second time before you can accept.',
  ],
  TRADE_CONFIRM_REQUIRED: [409, 'This is a large trade. Confirm it a second time on the bank page.'],
  PAY_SELF: [409, 'You cannot pay yourself.'],
  // Recurring transfers (#167).
  RECURRING_NOT_FOUND: [404, 'That recurring transfer or code was not found. Check the code and try again.'],
  RECURRING_OWN: [409, 'That is your own recurring transfer. Share the code with the member who should receive it.'],
  RECURRING_LIMIT: [409, 'You have reached the limit of recurring transfers. Cancel one first.'],
  AUCTION_NOT_FOUND: [404, 'That auction is not available.'],
  AUCTION_OWN: [409, 'You cannot bid on your own auction.'],
  AUCTION_ENDED: [409, 'That auction has ended.'],
  AUCTION_FULL: [409, 'That auction has taken the most bids it can.'],
  AUCTION_HAS_BIDS: [409, 'Someone has already bid, so the auction runs until it ends.'],
  BID_TOO_LOW: [409, 'Someone bid more. Refresh to see the lowest bid that wins now.'],
  TOO_MANY_AUCTIONS: [409, 'You have too many running auctions. Wait for one to end first.'],
};

export function toBankError(error: unknown): unknown {
  if (error instanceof AppError) return error;
  const code = (error as { code?: unknown; name?: unknown } | null)?.code ?? (error as { name?: string } | null)?.name;
  const known = typeof code === 'string' ? ERRORS[code] : undefined;
  if (known) return new AppError(known[1], known[0], String(code), true);
  return error;
}

async function guard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw toBankError(error);
  }
}

function ownerOf(member: BankMember): string {
  const id = member.id;
  if (!/^[A-Za-z0-9_.-]{1,64}$/.test(id)) throw new AppError('Invalid account.', 403, 'FORBIDDEN', true);
  return id;
}

const bankEnabled = () => getServerEnv().BANK_ENABLED;

function assertEnabled(): void {
  if (!bankEnabled())
    throw new AppError('The bank is closed. Deposits and withdrawals are not enabled.', 403, 'FEATURE_DISABLED', true);
}

export function bankDeps(): BankDeps {
  return {
    game: bankGame,
    vault: vaultStore,
    intents: bankTransferStore,
    now: () => Date.now(),
    audit: (event) => {
      void recordAudit(event);
      // Weekly totals for the bot's recap (#154); never fails the transfer.
      void noteEconomyEvent(event);
    },
    assertEnabled,
  };
}

async function limit(owner: string, bucket: string, max: number) {
  const result = await checkRateLimit(`bank:${bucket}:${owner}`, { limit: max, windowMs: 60_000 });
  if (!result.allowed) throw new AppError('You are going too fast. Try again in a moment.', 429, 'RATE_LIMITED', true);
}

let lastSweep = 0;
/** Opportunistic recovery so confirmed steps finish and interrupted ones are parked, even while the bank is closed. */
function sweepSometimes() {
  if (Date.now() - lastSweep < 60_000) return;
  lastSweep = Date.now();
  void recoverBankTransfers(bankDeps()).catch(() => undefined);
}

async function linkedCharacter(member: BankMember, purpose: string, timeout?: number) {
  const player = await getLinkedPlayer(
    {
      guildId: member.guildId,
      channelId: member.source,
      userId: member.id,
      username: member.username,
      roleIds: member.roleIds,
      interactionId: `${purpose}-${Date.now()}`,
      commandName: 'bank',
    },
    timeout ? { timeout } : undefined,
  );
  const playerId = player.linked ? (player.pawnId ?? player.controllerId) : null;
  return { playerId: playerId ? String(playerId) : null, offline: isOffline(player.onlineStatus) };
}

export function publicItem(item: BankItem): PublicBankItem {
  return {
    templateId: item.templateId,
    name: item.name,
    quality: item.quality,
    durability: item.durability,
    augments: item.augments.length,
  };
}

export function publicTransfer(intent: BankTransfer): PublicBankTransfer {
  const asset = intent.asset;
  return {
    id: intent.id,
    kind: intent.kind,
    asset: asset.type,
    amount: asset.type === 'solaris' ? asset.amount : String(asset.quantity),
    itemName: asset.type === 'item' ? asset.item.name : null,
    state: intent.state,
    failureCode: intent.failureCode ?? null,
    restoreNote: intent.restoreNote ?? null,
    createdAt: intent.createdAt,
    updatedAt: intent.updatedAt,
  };
}

/** The member's vault and recent transfers. Reading works while the bank is closed, so nothing is ever hidden. */
export function loadBank(session: DashboardSession): Promise<BankView> {
  return loadBankFor(sessionMember(session));
}

export async function loadBankFor(member: BankMember): Promise<BankView> {
  const owner = ownerOf(member);
  await limit(owner, 'read', 60);
  sweepSometimes();
  return guard(async () => {
    const [vault, transfers] = await Promise.all([readVault(owner), listBankTransfers(owner, 25)]);
    return {
      enabled: bankEnabled(),
      solaris: vault.solaris,
      solarisReserved: vault.solarisReserved,
      lots: vault.lots.map((lot) => ({
        lot: lot.lot,
        item: publicItem(lot.item),
        available: lot.available,
        reserved: lot.reserved,
      })),
      maxLots: MAX_LOTS,
      transfers: transfers.map(publicTransfer),
    };
  });
}

/**
 * Every transfer the member's history keeps (the newest {@link BANK_TRANSFER_HISTORY}), newest first, for
 * `/bank history`. Read-only and under the same per-member read budget as the bank page.
 */
export async function loadBankHistoryFor(member: BankMember): Promise<PublicBankTransfer[]> {
  const owner = ownerOf(member);
  await limit(owner, 'read', 60);
  return guard(async () => (await listBankTransfers(owner, BANK_TRANSFER_HISTORY)).map(publicTransfer));
}

function candidate(row: InventoryRow): DepositCandidate {
  return {
    rowId: row.id,
    item: publicItem(row.item),
    stack: row.stack,
    stackable: isStackable(row.item),
    blocked: row.restorable ? null : 'Its augments cannot be restored exactly, so it stays in your inventory.',
  };
}

/**
 * Read-only check behind the bank forms: is a character linked, is it logged out, what Solaris it carries and which
 * backpack items could go in. It never moves anything; every transfer checks everything again.
 */
export async function bankReadiness(session: DashboardSession): Promise<BankReadiness> {
  const member = sessionMember(session);
  await limit(ownerOf(member), 'check', 20);
  const character = await linkedCharacter(member, 'bank-check', 5000).catch(() => null);
  if (!character?.playerId) return { linked: false, offline: false, gameSolaris: null, inventory: null };
  const [gameSolaris, inventory] = await Promise.all([
    bankGame
      .solarisBalance(character.playerId)
      .then((balance) => balance.toString())
      .catch(() => null),
    readBankInventory(character.playerId)
      .then((rows) => rows.filter((row) => row.inventoryType === BACKPACK).map(candidate))
      .catch(() => null),
  ]);
  return { linked: true, offline: character.offline, gameSolaris, inventory };
}

export type BankTransferRequest =
  | { kind: 'deposit' | 'withdrawal'; asset: 'solaris'; amount: string; idempotencyKey: string }
  | { kind: 'deposit'; asset: 'item'; rowId: string; quantity: number; idempotencyKey: string }
  | { kind: 'withdrawal'; asset: 'item'; lot: string; quantity: number; idempotencyKey: string };

/**
 * Move Solaris or an item between the member's own, freshly verified game character and their bank. The character
 * must be offline: the Console writes to the database, and a live session could overwrite the change.
 */
export function startBankTransferFor(
  session: DashboardSession,
  input: BankTransferRequest,
): Promise<PublicBankTransfer> {
  return startMemberBankTransfer(sessionMember(session), input);
}

export async function startMemberBankTransfer(
  member: BankMember,
  input: BankTransferRequest,
): Promise<PublicBankTransfer> {
  const owner = ownerOf(member);
  assertEnabled();
  await limit(owner, 'transfer', 10);
  return guard(async () => {
    const character = await linkedCharacter(member, 'bank');
    if (!character.playerId)
      throw new AppError('Link your game character before using the bank.', 409, 'NOT_LINKED', true);
    if (!character.offline)
      throw new AppError(
        'Log out of the game first. The bank only works while your character is offline.',
        409,
        'PLAYER_ONLINE',
        true,
      );
    const base = { owner, playerId: character.playerId, idempotencyKey: input.idempotencyKey };
    let intent: BankTransfer;
    if (input.asset === 'solaris') {
      intent = await startBankTransfer(bankDeps(), {
        ...base,
        kind: input.kind,
        asset: 'solaris',
        amount: input.amount,
      });
    } else if (input.kind === 'deposit') {
      intent = await startBankTransfer(bankDeps(), {
        ...base,
        kind: 'deposit',
        asset: 'item',
        rowId: input.rowId,
        quantity: input.quantity,
      });
    } else {
      const item = await readLot(owner, input.lot);
      if (!item) throw new AppError('That item is no longer in your bank.', 404, 'NOT_FOUND', true);
      intent = await startBankTransfer(bankDeps(), {
        ...base,
        kind: 'withdrawal',
        asset: 'item',
        lot: input.lot,
        item,
        quantity: input.quantity,
      });
    }
    return publicTransfer(intent);
  });
}

// ---- administrators ----------------------------------------------------------------------------------

export type AdminBankTransfer = {
  owner: string;
  id: string;
  kind: 'deposit' | 'withdrawal';
  playerId: string;
  asset: 'solaris' | 'item';
  amount: string;
  itemName: string | null;
  itemId: string | null;
  state: BankTransferState;
  failureCode: string | null;
  restoreNote: string | null;
  createdAt: number;
  updatedAt: number;
  resolvable: boolean;
};

/** Every unfinished bank transfer, oldest first (bounded to 200). The caller must have verified the administrator. */
export async function adminOpenBankTransfers(): Promise<AdminBankTransfer[]> {
  return guard(async () => {
    const refs = await bankTransferStore.listOpen(0, 200);
    const rows = await Promise.all(refs.map((ref) => bankTransferStore.get(ref).catch(() => null)));
    return rows
      .filter((row): row is BankTransfer => row !== null && row.state !== 'completed' && row.state !== 'failed')
      .map((row) => ({
        owner: row.owner,
        id: row.id,
        kind: row.kind,
        playerId: row.playerId,
        asset: row.asset.type,
        amount: row.asset.type === 'solaris' ? row.asset.amount : String(row.asset.quantity),
        itemName: row.asset.type === 'item' ? row.asset.item.name : null,
        itemId: row.asset.type === 'item' ? row.asset.item.templateId : null,
        state: row.state,
        failureCode: row.failureCode ?? null,
        restoreNote: row.restoreNote ?? null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        resolvable: row.state === 'needs_reconciliation',
      }));
  });
}

/** Administrator settlement. `admin` comes from the verified session; the step-up is checked by the caller. */
export async function adminResolveBankTransfer(input: {
  admin: string;
  owner: string;
  id: string;
  outcome: 'completed' | 'failed';
  reason: string;
  expectedState: BankTransferState;
}): Promise<BankTransferState> {
  return guard(async () => {
    const redis = getRedisClient();
    if (!redis) throw new AppError('The bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
    // One administrator at a time per transfer, so opposite decisions cannot interleave their vault steps.
    const lock = `arrakis:{bank-admin}:resolve-lock:${input.owner}:${input.id}`;
    if ((await redis.set(lock, input.admin, { nx: true, ex: 30 })) === null)
      throw new AppError(
        'Another administrator is resolving this transfer. Refresh in a moment.',
        409,
        'STATE_CONFLICT',
        true,
      );
    try {
      const done = await resolveBankTransfer(bankDeps(), {
        ref: { owner: input.owner, id: input.id },
        outcome: input.outcome,
        admin: input.admin,
        reason: input.reason,
        expectedState: input.expectedState,
      });
      return done.state;
    } finally {
      await redis.del(lock).catch(() => undefined);
    }
  });
}
