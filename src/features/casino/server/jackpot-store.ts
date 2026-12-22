import '../../../lib/assert-server';
import { randomInt } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { logger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { recordAudit } from '../../../lib/security/audit';
import { vaultStore } from '../../bank/server/vault-store';
import { WEEK_MS, weekId, weekStart, weekEnd } from '../../solaris/server/weekly';
import { jackpotShare, pickJackpotWinner, type JackpotEntry, type JackpotLastDraw, type JackpotView } from '../jackpot';

/**
 * Weekly community jackpot records (#126). See `../jackpot.ts` for the rules.
 *
 * - `arrakis:casino-jackpot:v1:week:<week>`: one hash per Monday-UTC week. `pot` (whole Solaris), `tickets` (total)
 *   and `t:<owner>` (one ticket per settled round of that member). Written by one Lua script per settled round, so
 *   the pot can only grow together with a ticket and a week with a pot always has someone to draw. Kept ten weeks.
 * - `arrakis:casino-jackpot:v1:draw:<week>`: the draw of a finished week (JSON). Created once with `SET NX`, then
 *   updated only by the leased `casino-jackpot` worker, so there is never a second writer. Kept 26 weeks.
 *
 * Money: the pot is credited to the winner's player bank as one idempotent vault step `jackpot:<week>` (tagged as the
 * `casino-jackpot` economy flow). A vault that is closed (`BANK_ENABLED` off) or full leaves the draw unpaid and the
 * worker tries again on its next tick; nothing is ever sent to the game. Owner ids never leave the server: a member
 * only learns their own tickets and whether they won.
 */
const ROOT = 'arrakis:casino-jackpot:v1';
const weekKey = (week: string) => `${ROOT}:week:${week}`;
const drawKey = (week: string) => `${ROOT}:draw:${week}`;
const WEEK_RETAIN_MS = 10 * WEEK_MS;
const DRAW_RETAIN_MS = 26 * WEEK_MS;
/** Weeks the worker looks back for a draw still to make or pay: well inside the week hashes' lifetime. */
const LOOK_BACK_WEEKS = 4;
const OWNER = /^[A-Za-z0-9_.-]{1,64}$/;

export type JackpotDraw = {
  v: 1;
  week: string;
  pot: string;
  tickets: number;
  drawnAt: number;
  state: 'won';
  /** The winning ticket number (0-based, owners ordered by id) and its owner. Server-side only. */
  ticket: number;
  winner: string;
  winnerTickets: number;
  paidAt?: number;
  /** Set once when a payout attempt is refused (bank closed or full), so the refusal is audited once. */
  refusedAt?: number;
};

const memory = new Map<string, unknown>();
export function resetJackpotForTests() {
  memory.clear();
}

/** The configured share in basis points; 0 switches the jackpot off. */
export function jackpotShareBps(): number {
  return getServerEnv().CASINO_JACKPOT_SHARE_BPS;
}

const CONTRIBUTE = `
redis.call('HINCRBY', KEYS[1], 'pot', ARGV[1])
redis.call('HINCRBY', KEYS[1], 'tickets', 1)
redis.call('HINCRBY', KEYS[1], 't:' .. ARGV[2], 1)
redis.call('PEXPIRE', KEYS[1], ARGV[3])
return 1`;

type WeekRecord = { pot: bigint; tickets: number; entries: JackpotEntry[] };

function memoryWeek(week: string): Map<string, string> {
  const key = weekKey(week);
  let hash = memory.get(key) as Map<string, string> | undefined;
  if (!hash) memory.set(key, (hash = new Map()));
  return hash;
}

function parseWeek(fields: Iterable<[string, string]>): WeekRecord {
  let pot = 0n;
  let tickets = 0;
  const entries: JackpotEntry[] = [];
  for (const [field, value] of fields) {
    if (field === 'pot' && /^\d{1,24}$/.test(value)) pot = BigInt(value);
    else if (field === 'tickets' && /^\d{1,9}$/.test(value)) tickets = Number(value);
    else if (field.startsWith('t:') && /^\d{1,9}$/.test(value))
      entries.push({ owner: field.slice(2), tickets: +value });
  }
  return { pot, tickets, entries };
}

export async function loadJackpotWeek(week: string): Promise<WeekRecord> {
  const client = getRedisClient();
  if (!client) return parseWeek(memoryWeek(week).entries());
  const raw = await client.command(['HGETALL', weekKey(week)]);
  const pairs: Array<[string, string]> = [];
  if (Array.isArray(raw)) for (let i = 0; i + 1 < raw.length; i += 2) pairs.push([String(raw[i]), String(raw[i + 1])]);
  return parseWeek(pairs);
}

/**
 * Engine hook: called once after a round has settled (the version-checked step to `settled` succeeded). Adds the
 * share of the opening wager to this week's pot and one ticket for the player. At most once per round: a storage
 * failure here loses that round's share and ticket rather than holding up the round, and is logged.
 */
export async function contributeToJackpot(
  round: { owner: string; wager: string },
  now = Date.now(),
  bps = jackpotShareBps(),
): Promise<void> {
  if (bps <= 0 || !OWNER.test(round.owner) || !/^\d{1,24}$/.test(round.wager)) return;
  const share = jackpotShare(BigInt(round.wager), bps);
  const week = weekId(weekStart(now));
  const client = getRedisClient();
  if (!client) {
    const hash = memoryWeek(week);
    hash.set('pot', String(BigInt(hash.get('pot') ?? '0') + share));
    hash.set('tickets', String(Number(hash.get('tickets') ?? '0') + 1));
    hash.set(`t:${round.owner}`, String(Number(hash.get(`t:${round.owner}`) ?? '0') + 1));
    return;
  }
  await client.eval(CONTRIBUTE, [weekKey(week)], [share.toString(), round.owner, WEEK_RETAIN_MS]);
}

function validDraw(raw: unknown, week: string): JackpotDraw | null {
  if (!raw || typeof raw !== 'object') return null;
  const draw = raw as JackpotDraw;
  if (draw.v !== 1 || draw.week !== week || !/^\d{1,24}$/.test(draw.pot)) return null;
  if (draw.state !== 'won' || typeof draw.winner !== 'string') return null;
  return draw;
}

export async function loadJackpotDraw(week: string): Promise<JackpotDraw | null> {
  const client = getRedisClient();
  return validDraw(client ? await client.get<unknown>(drawKey(week)) : memory.get(drawKey(week)), week);
}

async function saveDraw(draw: JackpotDraw, onlyIfNew = false): Promise<boolean> {
  const client = getRedisClient();
  if (!client) {
    if (onlyIfNew && memory.has(drawKey(draw.week))) return false;
    memory.set(drawKey(draw.week), structuredClone(draw));
    return true;
  }
  const args: Array<string | number> = ['SET', drawKey(draw.week), JSON.stringify(draw), 'PX', DRAW_RETAIN_MS];
  if (onlyIfNew) args.push('NX');
  return (await client.command(args)) === 'OK';
}

/** Draws one finished week. A week nobody played has no tickets and no pot, so there is nothing to draw. */
async function drawWeek(week: string, now: number, pick: (total: number) => number): Promise<JackpotDraw | null> {
  const record = await loadJackpotWeek(week);
  const total = record.entries.reduce((sum, entry) => sum + entry.tickets, 0);
  if (total <= 0) return null;
  const base = { v: 1 as const, week, pot: record.pot.toString(), tickets: total, drawnAt: now };
  const ticket = pick(total);
  const winner = pickJackpotWinner(record.entries, ticket);
  if (!winner) throw new Error('Jackpot draw found no winner for a valid ticket');
  const draw: JackpotDraw = { ...base, state: 'won', ticket, winner: winner.owner, winnerTickets: winner.tickets };
  if (!(await saveDraw(draw, true))) return loadJackpotDraw(week);
  // The audit record holds everything needed to re-check the draw: the ticket number and every entrant's count.
  void recordAudit({
    event: 'casino.jackpot_drawn',
    outcome: 'success',
    actor: winner.owner,
    data: {
      week,
      pot: base.pot,
      tickets: total,
      ticket,
      winnerTickets: winner.tickets,
      entrants: record.entries.length,
    },
  });
  return draw;
}

const code = (error: unknown) => (error as { code?: unknown } | null)?.code;

/** Credits a won draw to the winner's bank. Returns true once paid. */
async function payDraw(draw: JackpotDraw, now: number): Promise<boolean> {
  if (draw.paidAt) return true;
  const pot = BigInt(draw.pot);
  const data = { week: draw.week, pot: draw.pot };
  if (pot > 0n) {
    let refused: string | null = null;
    if (!getServerEnv().BANK_ENABLED) refused = 'bank-closed';
    else
      try {
        await vaultStore.apply(draw.winner, {
          type: 'credit_solaris',
          key: `jackpot:${draw.week}`,
          amount: pot,
          flow: 'casino-jackpot',
        });
      } catch (error) {
        // The vault refused before changing anything; anything else may have landed and the same step key retries it.
        if (code(error) !== 'BALANCE_LIMIT') throw error;
        refused = 'bank-full';
      }
    if (refused) {
      if (!draw.refusedAt) {
        await saveDraw({ ...draw, refusedAt: now });
        void recordAudit({
          event: 'casino.jackpot_payout_waiting',
          outcome: 'failure',
          actor: draw.winner,
          data: { ...data, reason: refused },
        });
      }
      return false;
    }
  }
  await saveDraw({ ...draw, paidAt: now });
  void recordAudit({ event: 'casino.jackpot_paid', outcome: 'success', actor: draw.winner, data });
  return true;
}

/**
 * Worker step: draws every finished week of the last {@link LOOK_BACK_WEEKS} that has no draw yet and pays unpaid
 * winners, oldest week first.
 */
export async function tickJackpot(
  now = Date.now(),
  pick: (total: number) => number = (total) => randomInt(total),
): Promise<{ drawn: number; paid: number; waiting: number }> {
  const summary = { drawn: 0, paid: 0, waiting: 0 };
  if (jackpotShareBps() <= 0) return summary;
  const current = weekStart(now);
  for (let back = LOOK_BACK_WEEKS; back >= 1; back -= 1) {
    const week = weekId(current - back * WEEK_MS);
    let draw = await loadJackpotDraw(week);
    if (!draw) {
      draw = await drawWeek(week, now, pick);
      if (!draw) continue;
      summary.drawn += 1;
    }
    if (!draw.paidAt) {
      if (await payDraw(draw, now)) summary.paid += 1;
      else summary.waiting += 1;
    }
  }
  return summary;
}

/** The casino page's jackpot card for one member. Never names another member. */
export async function jackpotView(owner: string, now = Date.now()): Promise<JackpotView> {
  const shareBps = jackpotShareBps();
  const start = weekStart(now);
  const id = weekId(start);
  const week = await loadJackpotWeek(id);
  const yourTickets = week.entries.find((entry) => entry.owner === owner)?.tickets ?? 0;
  const lastId = weekId(start - WEEK_MS);
  const draw = await loadJackpotDraw(lastId);
  const last: JackpotLastDraw | null = draw
    ? {
        week: lastId,
        pot: draw.pot,
        tickets: draw.tickets,
        drawnAt: draw.drawnAt,
        youWon: draw.winner === owner,
        paid: draw.winner === owner && Boolean(draw.paidAt),
      }
    : null;
  return {
    enabled: shareBps > 0,
    shareBps,
    week: { id, endsAt: weekEnd(start), pot: week.pot.toString(), tickets: week.tickets, yourTickets },
    last,
  };
}

/** The page loader: a failed read shows the card's unavailable state instead of failing the casino page. */
export async function loadJackpotView(owner: string): Promise<JackpotView | null> {
  try {
    return await jackpotView(owner);
  } catch (error) {
    logger.warn('Casino jackpot is unavailable', { error });
    return null;
  }
}
