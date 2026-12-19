import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { recordAudit } from '../../../lib/security/audit';
import { vaultStore } from '../../bank/server/vault-store';
import { WEEK_MS, weekId, weekStart } from '../../solaris/server/weekly';
import type { RaceBoard, RacePayment, RacePrize, RacePrizeState } from '../model';
import { KEEP_WEEKS, loadRaceWeek, type RaceWeek, type RaceWinnerRecord } from './race';

/**
 * PvP and playtime race prizes are Solaris credited to the winner's player bank, never sent to the game. A winner
 * collects on the race page; the character can be online, because nothing touches the game.
 *
 * One claim marker per board, week and place (`SET NX`) binds the prize to the first account that collects it, then
 * the vault credit runs as an idempotent bank step keyed by board, week and place. A crash between the two is finished
 * by the same account collecting again: the step key makes sure the Solaris land exactly once.
 */
const ROOT: Record<RaceBoard, string> = { pvp: 'arrakis:races:pvp', playtime: 'arrakis:races:playtime' };
const RETAIN_MS = (KEEP_WEEKS + 1) * WEEK_MS;

type ClaimRecord = { state: 'paying' | 'paid'; owner: string; at: number };
const memory = new Map<string, ClaimRecord>();
const claimKey = (board: RaceBoard, week: string, place: number) => `${ROOT[board]}:${week}:prize:${place}`;

async function readClaim(board: RaceBoard, week: string, place: number): Promise<ClaimRecord | null> {
  const key = claimKey(board, week, place);
  const client = getRedisClient();
  const raw = client ? await client.get<ClaimRecord>(key) : (memory.get(key) ?? null);
  return raw && typeof raw === 'object' && typeof raw.owner === 'string' ? raw : null;
}

async function writeClaim(
  board: RaceBoard,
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

async function dropClaim(board: RaceBoard, week: string, place: number) {
  const client = getRedisClient();
  if (client) await client.del(claimKey(board, week, place));
  else memory.delete(claimKey(board, week, place));
}

export function resetRacePrizesForTests() {
  memory.clear();
}

const prizeOf = (winner: RaceWinnerRecord) => (/^\d{1,15}$/.test(winner.prize) ? BigInt(winner.prize) : 0n);
const stateOf = (record: ClaimRecord | null): RacePrizeState => (record?.state === 'paid' ? 'claimed' : 'available');
const open = (week: RaceWeek | null, now: number): week is RaceWeek & { closed: NonNullable<RaceWeek['closed']> } =>
  Boolean(week?.closed) && now - week!.endsAt <= KEEP_WEEKS * WEEK_MS;

const conflict = (message: string, status = 409, code = 'PRIZE_CONFLICT'): never => {
  throw new AppError(message, status, code, true);
};

/** Public payment status of each prize-winning place of a closed week: credited to a bank, or not collected yet. */
export async function racePayments(board: RaceBoard, week: RaceWeek): Promise<Record<number, RacePayment>> {
  const payments: Record<number, RacePayment> = {};
  for (const winner of week.closed?.winners ?? []) {
    if (prizeOf(winner) <= 0n) continue;
    payments[winner.place] = stateOf(await readClaim(board, week.id, winner.place)) === 'claimed' ? 'paid' : 'waiting';
  }
  return payments;
}

/** The member's prizes from closed weeks still open for collection, newest first. `ids` are their character's ids. */
export async function racePrizesFor(
  board: RaceBoard,
  ids: ReadonlySet<string>,
  now = Date.now(),
): Promise<RacePrize[]> {
  const prizes: RacePrize[] = [];
  const current = weekStart(now);
  for (let back = 1; back <= KEEP_WEEKS; back++) {
    const week = await loadRaceWeek(board, weekId(current - back * WEEK_MS));
    if (!open(week, now)) continue;
    const winner = week.closed.winners.find((entry) => ids.has(entry.id) && prizeOf(entry) > 0n);
    if (!winner) continue;
    prizes.push({
      weekId: week.id,
      place: winner.place,
      amount: winner.prize,
      state: stateOf(await readClaim(board, week.id, winner.place)),
    });
  }
  return prizes;
}

/**
 * Credit one closed week's prize to the member's bank. `owner` is the session's account and `ids` the freshly checked
 * linked character's ids; nothing about the recipient comes from the request.
 */
export async function claimRacePrize(input: {
  board: RaceBoard;
  week: string;
  owner: string;
  ids: ReadonlySet<string>;
  now?: number;
}): Promise<{ state: 'claimed'; amount: string }> {
  const now = input.now ?? Date.now();
  const { board, week: id, owner } = input;
  if (!getServerEnv().BANK_ENABLED)
    conflict('The bank is closed, so prizes cannot be collected yet. They wait for you.', 403, 'FEATURE_DISABLED');
  const week = await loadRaceWeek(board, id);
  if (!open(week, now)) conflict('This week has no prizes to collect.', 404);
  const winner = week!.closed!.winners.find((entry) => input.ids.has(entry.id) && prizeOf(entry) > 0n);
  if (!winner) conflict('Your linked character did not win a prize that week.', 403);
  const { place, prize } = winner!;

  const existing = await readClaim(board, id, place);
  if (existing && existing.owner !== owner) conflict('This prize was already collected by another account.');
  if (existing?.state === 'paid') return { state: 'claimed', amount: prize };
  if (!existing && !(await writeClaim(board, id, place, { state: 'paying', owner, at: now }, true))) {
    const winnerNow = await readClaim(board, id, place);
    if (winnerNow?.owner !== owner) conflict('This prize was already collected by another account.');
  }

  const data = { board, week: id, place, amount: prize };
  try {
    await vaultStore.apply(owner, {
      type: 'credit_solaris',
      key: `race:${board}:${id}:${place}`,
      amount: prizeOf(winner!),
      flow: 'race-prize',
    });
  } catch (error) {
    if ((error as { code?: unknown } | null)?.code === 'BALANCE_LIMIT') {
      // The vault refused before changing anything: free the prize so it can be collected once there is room.
      await dropClaim(board, id, place);
      void recordAudit({ event: 'bank.race_prize_refused', outcome: 'failure', actor: owner, data });
      conflict('Your bank cannot hold that much Solaris. Withdraw some first; the prize waits for you.');
    }
    // Anything else may or may not have landed. The marker stays with this account, and collecting again is safe.
    throw error;
  }
  await writeClaim(board, id, place, { state: 'paid', owner, at: Date.now() });
  void recordAudit({ event: 'bank.race_prize_paid', outcome: 'success', actor: owner, data });
  return { state: 'claimed', amount: prize };
}
