import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { recordAudit } from '../../../lib/security/audit';
import { noteEconomyFlow } from '../../economy/server/store';
import { getDuneClient } from '../../../server/integrations/dune';
import { consoleGateway, isOffline } from '../../casino/server/console-gateway';
import { deliveryAvailable } from '../../seasons/server/delivery-gateway';
import { loadDungeonWeek } from '../../dungeons/server/weekly';
import type { PrizeState, WeeklyPrize, WinnerPayment } from '../model';
import { playerId as directoryPlayerId } from './leaderboard';
import { WEEK_MS, addCredit, loadWeek, weekId, weekStart } from './weekly';

/**
 * Weekly prizes (Solaris leaderboard and dungeon runs leaderboard) are paid in Solaris, through the same path the
 * casino uses: the winner's character must be Offline, the balance is read first, a durable "sending" marker is
 * written before the Console is contacted, and the payment counts only when the Console's reply confirms the exact new
 * balance. A reply that cannot be confirmed is never resent; it is left for an administrator to check.
 *
 * Prizes are paid two ways, both through `payPrize`, so a prize can never be paid twice:
 *  - automatically by the weekly workers (`autoPayPrizes`) once the winner is seen offline, and
 *  - by the winner pressing Collect prize on the page (`claimPrize`).
 */
export type PrizeBoard = 'solaris' | 'dungeons';
const ROOT: Record<PrizeBoard, string> = {
  solaris: 'arrakis:solaris:weekly',
  dungeons: 'arrakis:dungeons:weekly',
};
/** How many past weeks a prize can be collected for (week records are kept this long). */
const CLAIM_WEEKS = 8;
/** A "sending" marker older than this is an interrupted payment: never resent, shown as needing a check. */
const STUCK_MS = 120_000;
const RETAIN_MS = (CLAIM_WEEKS + 1) * WEEK_MS;
/** At most this many automatic payments per worker tick, so one tick never floods the Console. */
const AUTO_PAY_PER_TICK = 10;
const ONLINE_PAGE_SIZE = 100;
const ONLINE_MAX_PAGES = 10;
/** Who an automatic payment is recorded as in the audit trail. */
export const AUTO_PAY_ACTOR = 'system:weekly-prizes';

type ClosedWinner = { place: number; id: string; prize: string; name?: string | null };
type ClosedWeek = { id: string; endsAt: number; closed: { winners: ClosedWinner[] } | null };

async function loadClosed(board: PrizeBoard, id: string): Promise<ClosedWeek | null> {
  return board === 'solaris' ? loadWeek(id) : loadDungeonWeek(id);
}

type ClaimRecord = {
  state: 'sending' | 'claimed' | 'uncertain';
  playerId: string;
  amount: string;
  at: number;
  /** The winner's Solaris balance read just before the payment was sent (kept so an administrator can compare). */
  before?: string;
  /** When the payment was first sent; `at` moves on when the record changes. */
  sentAt?: number;
};
const memory = new Map<string, ClaimRecord>();
const claimKey = (board: PrizeBoard, week: string, place: number) => `${ROOT[board]}:${week}:prize:${place}`;

async function readClaim(board: PrizeBoard, week: string, place: number): Promise<ClaimRecord | null> {
  const key = claimKey(board, week, place);
  const client = getRedisClient();
  const raw = client ? await client.get<ClaimRecord>(key) : (memory.get(key) ?? null);
  return raw && typeof raw === 'object' && typeof raw.state === 'string' ? raw : null;
}
async function writeClaim(
  board: PrizeBoard,
  week: string,
  place: number,
  record: ClaimRecord,
  onlyIfNew = false,
): Promise<boolean> {
  const key = claimKey(board, week, place);
  const client = getRedisClient();
  if (!client) {
    if (onlyIfNew && memory.has(key)) return false;
    memory.set(key, record);
    return true;
  }
  const args = ['SET', key, JSON.stringify(record), 'PX', RETAIN_MS];
  if (onlyIfNew) args.push('NX');
  return (await client.command(args)) === 'OK';
}
async function dropClaim(board: PrizeBoard, week: string, place: number) {
  const client = getRedisClient();
  if (client) await client.del(claimKey(board, week, place));
  else memory.delete(claimKey(board, week, place));
}
export function resetPrizesForTests() {
  memory.clear();
}

function stateOf(record: ClaimRecord | null, now: number): PrizeState {
  if (!record) return 'available';
  if (record.state === 'sending') return now - record.at > STUCK_MS ? 'uncertain' : 'sending';
  return record.state;
}

/** Public payment status of each winner of a closed week, for the winners card: paid, waiting or being checked. */
export async function winnerPayments(
  board: PrizeBoard,
  week: { id: string; closed: { winners: ClosedWinner[] } | null },
  now = Date.now(),
): Promise<Record<number, WinnerPayment>> {
  const payments: Record<number, WinnerPayment> = {};
  for (const winner of week.closed?.winners ?? []) {
    if (BigInt(winner.prize) <= 0n) continue;
    const state = stateOf(await readClaim(board, week.id, winner.place), now);
    payments[winner.place] = state === 'claimed' ? 'paid' : state === 'available' ? 'waiting' : 'checking';
  }
  return payments;
}

/** The member's prizes from closed weeks still open for collection, newest first. */
export async function prizesFor(playerId: string, now = Date.now(), board: PrizeBoard = 'solaris') {
  const prizes: WeeklyPrize[] = [];
  const current = weekStart(now);
  for (let back = 1; back <= CLAIM_WEEKS; back++) {
    const week = await loadClosed(board, weekId(current - back * WEEK_MS));
    const winner = week?.closed?.winners.find((entry) => entry.id === playerId && BigInt(entry.prize) > 0n);
    if (!week || !winner) continue;
    prizes.push({
      weekId: week.id,
      place: winner.place,
      amount: winner.prize,
      state: stateOf(await readClaim(board, week.id, winner.place), now),
    });
  }
  return prizes;
}

const conflict = (message: string, status = 409): never => {
  throw new AppError(message, status, 'PRIZE_CONFLICT', true);
};

type PayResult = { state: PrizeState; amount: string };

/**
 * Pay one closed week's prize to the character that won it. The recipient is always the winner recorded when the week
 * closed; `onlineStatus` must come from a fresh check. Throws a `PRIZE_CONFLICT` AppError when nothing was sent.
 */
async function payPrize(
  board: PrizeBoard,
  week: string,
  winner: ClosedWinner,
  onlineStatus: unknown,
  actor: string,
  now: number,
): Promise<PayResult> {
  const { place, prize } = winner;
  const existing = stateOf(await readClaim(board, week, place), now);
  if (existing === 'claimed') return { state: 'claimed', amount: prize };
  if (existing === 'sending') conflict('This prize is being paid right now. Refresh in a moment; nothing is resent.');
  if (existing === 'uncertain')
    conflict(
      'An earlier payment of this prize could not be confirmed. An administrator needs to check it; nothing was resent.',
    );
  if (!deliveryAvailable()) conflict('In-game prize payments are not configured on this dashboard yet.', 503);
  if (!isOffline(onlineStatus)) conflict('Log out of Dune: Awakening before collecting your prize. Nothing was sent.');

  let balance: bigint;
  try {
    balance = await consoleGateway.getBalance(winner.id);
  } catch {
    // Nothing has been sent yet, so this is safe to try again.
    conflict('The game server did not answer. Nothing was sent; try again shortly.', 503);
  }
  const amount = BigInt(prize);
  // The marker is durable before the game is contacted, so a lost reply can never turn into a second payment.
  const marked = await writeClaim(
    board,
    week,
    place,
    { state: 'sending', playerId: winner.id, amount: prize, at: now, before: balance!.toString(), sentAt: now },
    true,
  );
  if (!marked) conflict('This prize is already being collected. Refresh in a moment.');
  const data = { board, week, place, amount: prize };
  const outcome = await consoleGateway.adjust(winner.id, amount, balance! + amount);
  if (outcome === 'applied') {
    await writeClaim(board, week, place, { state: 'claimed', playerId: winner.id, amount: prize, at: Date.now() });
    // Every prize is paid in Solaris: it must not count as the winner's Solaris gain for the week it lands in.
    await addCredit(winner.id, amount).catch(() => undefined);
    // Counted once for the economy overview (#148): the claimed marker above is only ever written once per prize.
    await noteEconomyFlow('weekly-prize', amount);
    void recordAudit({ event: 'solaris.prize_paid', outcome: 'success', actor, data });
    return { state: 'claimed', amount: prize };
  }
  if (outcome === 'rejected') {
    // The Console refused before changing anything; the prize may be paid again.
    await dropClaim(board, week, place);
    void recordAudit({ event: 'solaris.prize_rejected', outcome: 'failure', actor, data });
    conflict('The game server refused the payment. Nothing was paid; try again later.', 502);
  }
  await writeClaim(board, week, place, {
    state: 'uncertain',
    playerId: winner.id,
    amount: prize,
    at: Date.now(),
    before: balance!.toString(),
    sentAt: now,
  });
  void recordAudit({ event: 'solaris.prize_uncertain', outcome: 'failure', actor, data });
  return { state: 'uncertain', amount: prize };
}

/**
 * Pay one weekly prize to the member's own linked character. `player` comes from a fresh linked-character check
 * made by the caller; nothing about the recipient is taken from the request.
 */
export async function claimPrize(
  week: string,
  player: { pawnId: string; onlineStatus: unknown },
  actor: string,
  now = Date.now(),
  board: PrizeBoard = 'solaris',
): Promise<PayResult> {
  const record = await loadClosed(board, week);
  if (!record?.closed || now - record.endsAt > CLAIM_WEEKS * WEEK_MS)
    conflict('This week has no prizes to collect.', 404);
  const winner = record!.closed!.winners.find((entry) => entry.id === player.pawnId);
  if (!winner || BigInt(winner.prize) <= 0n) conflict('Your linked character did not win a prize that week.', 403);
  return payPrize(board, week, winner!, player.onlineStatus, actor, now);
}

/**
 * Characters the Console reports as online, from `GET /api/players?status=online`. A row that names its own status is
 * judged by it; a row without one counts as online. Throws when the directory cannot be read completely, so a winner is
 * never judged offline from a partial answer.
 */
export async function onlineCharacters(): Promise<{ online: Set<string>; offline: Set<string> }> {
  const online = new Set<string>();
  const offline = new Set<string>();
  for (let page = 0; page < ONLINE_MAX_PAGES; page++) {
    const result = await getDuneClient().request('GET', '/api/players', {
      query: { status: 'online', page, pageSize: ONLINE_PAGE_SIZE },
      retryRead: true,
    });
    const payload = result && typeof result === 'object' ? (result as Record<string, unknown>) : null;
    if (!payload || !Array.isArray(payload.rows)) throw new Error('Unrecognised player directory');
    for (const entry of payload.rows) {
      if (!entry || typeof entry !== 'object') continue;
      const row = entry as Record<string, unknown>;
      const id = directoryPlayerId(row);
      if (!id) continue;
      const status = row.actual_online_status ?? row.online_status ?? row.onlineStatus;
      if (isOffline(status)) offline.add(id);
      else online.add(id);
    }
    const total = Number(payload.totalCount);
    if (payload.rows.length < ONLINE_PAGE_SIZE || (Number.isFinite(total) && (page + 1) * ONLINE_PAGE_SIZE >= total))
      return { online, offline };
  }
  throw new Error('Online player list is longer than the prize check reads');
}

/**
 * The winner's own connection status from `GET /api/players/{id}`. The Console's status has three values, `Offline`,
 * `LoggingOut` and `Online`, and `?status=online` lists only `Online`, so a character that is logging out (or travelling
 * between maps) is missing from that list without being offline. Only an explicit `Offline` here lets a payment go.
 */
export async function freshStatus(playerId: string): Promise<unknown> {
  if (!/^\d{1,20}$/.test(playerId)) return null;
  const result = await getDuneClient().request('GET', `/api/players/${playerId}`, { retryRead: true });
  const player = result && typeof result === 'object' ? (result as Record<string, unknown>).player : null;
  if (!player || typeof player !== 'object') return null;
  const row = player as Record<string, unknown>;
  return row.actual_online_status ?? row.online_status ?? row.onlineStatus ?? null;
}

/**
 * Pay every unpaid prize of the board's closed weeks whose winner is offline right now. Winners who are online are
 * tried again on a later tick; a payment that could not be confirmed is never retried. Never throws for one winner.
 */
export async function autoPayPrizes(board: PrizeBoard, now = Date.now()): Promise<{ paid: number; waiting: number }> {
  if (!deliveryAvailable()) return { paid: 0, waiting: 0 };
  const due: Array<{ week: string; winner: ClosedWinner }> = [];
  const current = weekStart(now);
  for (let back = 1; back <= CLAIM_WEEKS; back++) {
    const week = await loadClosed(board, weekId(current - back * WEEK_MS));
    if (!week?.closed || now - week.endsAt > CLAIM_WEEKS * WEEK_MS) continue;
    for (const winner of week.closed.winners) {
      if (BigInt(winner.prize) <= 0n || (await readClaim(board, week.id, winner.place))) continue;
      due.push({ week: week.id, winner });
    }
  }
  if (!due.length) return { paid: 0, waiting: 0 };

  const status = await onlineCharacters();
  let paid = 0;
  let waiting = 0;
  for (const { week, winner } of due) {
    // Listed as online, or listed without a status: wait for them to log out.
    const offline = status.offline.has(winner.id) || !status.online.has(winner.id);
    if (!offline || paid >= AUTO_PAY_PER_TICK) {
      waiting++;
      continue;
    }
    // Not listed as online is not enough: a character that is logging out is listed nowhere. Ask about this one.
    const own = await freshStatus(winner.id).catch(() => null);
    if (!isOffline(own)) {
      waiting++;
      continue;
    }
    try {
      const result = await payPrize(board, week, winner, own, AUTO_PAY_ACTOR, now);
      if (result.state === 'claimed') paid++;
    } catch {
      // Refused or not reachable: nothing was sent, so a later tick tries again.
      waiting++;
    }
  }
  return { paid, waiting };
}

/** A prize payment the game server did not confirm, as shown to administrators on /admin/prizes. */
export type AdminPrize = {
  board: PrizeBoard;
  week: string;
  place: number;
  playerId: string;
  name: string | null;
  amount: string;
  /** When the payment was sent. */
  sentAt: number;
  /** The game reply never came back (the dashboard stopped mid-payment) rather than an unconfirmed reply. */
  interrupted: boolean;
  /** The winner's balance just before the payment, when it was recorded (payments from 2.0.21 on). */
  before: string | null;
  /** The winner's balance now, read from the Console; null when it could not be read. */
  now: string | null;
};

/** Every unconfirmed prize payment of the last weeks on both boards, newest week first. */
export async function adminOpenPrizes(now = Date.now()): Promise<AdminPrize[]> {
  const rows: AdminPrize[] = [];
  const current = weekStart(now);
  for (const board of ['solaris', 'dungeons'] as const) {
    for (let back = 1; back <= CLAIM_WEEKS; back++) {
      const week = await loadClosed(board, weekId(current - back * WEEK_MS));
      for (const winner of week?.closed?.winners ?? []) {
        if (BigInt(winner.prize) <= 0n) continue;
        const record = await readClaim(board, week!.id, winner.place);
        if (!record || stateOf(record, now) !== 'uncertain') continue;
        const balance = await consoleGateway.getBalance(winner.id).catch(() => null);
        rows.push({
          board,
          week: week!.id,
          place: winner.place,
          playerId: winner.id,
          name: winner.name ?? null,
          amount: winner.prize,
          sentAt: record.sentAt ?? record.at,
          interrupted: record.state === 'sending',
          before: record.before ?? null,
          now: balance === null ? null : balance.toString(),
        });
      }
    }
  }
  return rows;
}

const stateConflict = (message: string): never => {
  throw new AppError(message, 409, 'STATE_CONFLICT', true);
};

/**
 * An administrator settles an unconfirmed prize payment after checking the winner's Solaris in the Console.
 *  - `paid`: the Solaris landed. The prize is marked paid and, like an automatic payment, does not count as the
 *    winner's Solaris gain for the week it landed in.
 *  - `not_paid`: the balance never changed. The prize goes back to unpaid and is paid automatically again the next
 *    time the winner is seen offline (or when they press Collect prize).
 * `admin` comes from the verified session; the step-up is checked by the caller.
 */
export async function adminResolvePrize(input: {
  admin: string;
  board: PrizeBoard;
  week: string;
  place: number;
  outcome: 'paid' | 'not_paid';
  reason: string;
  now?: number;
}): Promise<'claimed' | 'available'> {
  const now = input.now ?? Date.now();
  const { board, week, place } = input;
  const client = getRedisClient();
  const lock = `${ROOT[board]}:${week}:prize:${place}:resolve-lock`;
  if (client && (await client.command(['SET', lock, input.admin, 'NX', 'EX', 30])) !== 'OK')
    stateConflict('Another administrator is settling this prize. Refresh in a moment.');
  try {
    const record = await readClaim(board, week, place);
    if (!record || stateOf(record, now) !== 'uncertain')
      stateConflict('This prize is no longer waiting for a check. Refresh to see its state.');
    const data = { board, week, place, amount: record!.amount, playerId: record!.playerId, reason: input.reason };
    if (input.outcome === 'paid') {
      await writeClaim(board, week, place, { ...record!, state: 'claimed', at: now });
      // Count the prize in the week the Solaris actually landed, so it is never mistaken for that week's gain.
      await addCredit(record!.playerId, BigInt(record!.amount), record!.sentAt ?? record!.at).catch(() => undefined);
      // An uncertain payment was never counted; it counts now, on the day it was sent (#148).
      await noteEconomyFlow('weekly-prize', record!.amount, record!.sentAt ?? record!.at);
      void recordAudit({ event: 'solaris.prize_resolved_paid', outcome: 'success', actor: input.admin, data });
      return 'claimed';
    }
    await dropClaim(board, week, place);
    void recordAudit({ event: 'solaris.prize_resolved_not_paid', outcome: 'success', actor: input.admin, data });
    return 'available';
  } finally {
    if (client) await client.del(lock).catch(() => undefined);
  }
}
