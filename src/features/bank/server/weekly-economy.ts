import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { bankWeeklyKeys } from '../../../lib/redis/keys';
import type { EconomyFlowId } from '../../economy/model';
import { noteEconomyFlow } from '../../economy/server/store';
import { weekId, weekStart } from '../../solaris/server/weekly';

/**
 * Weekly bank and bounty totals for the Discord bot's weekly recap (2.0.43, #154). Completed Solari deposits and
 * withdrawals and paid bounties are counted per week (Monday 00:00 UTC, as the races) from the bank's and the bounty
 * board's own success audit events, so the engines stay unchanged. Only totals and the largest single amounts are kept:
 * never who moved them. Item transfers are counted but have no Solari amount. Kept 60 days.
 */
const RETENTION_SECONDS = 60 * 86_400;
const AMOUNT = /^[1-9]\d{0,15}$/;
const log = createLogger('BANK');

export type WeeklyEconomy = {
  id: string;
  bank: {
    deposits: number;
    withdrawals: number;
    depositedSolari: string;
    withdrawnSolari: string;
    biggestDeposit: string;
    biggestWithdrawal: string;
  };
  bounties: { claimed: number; paidSolari: string; biggest: string };
};

type Counter = 'deposit' | 'withdrawal' | 'bounty';
const FIELDS: Record<Counter, { count: string; sum: string; max: string }> = {
  deposit: { count: 'deposits', sum: 'depositedSolari', max: 'biggestDeposit' },
  withdrawal: { count: 'withdrawals', sum: 'withdrawnSolari', max: 'biggestWithdrawal' },
  bounty: { count: 'bountiesClaimed', sum: 'bountySolari', max: 'biggestBounty' },
};

const DAILY_FLOW: Record<Counter, EconomyFlowId> = {
  deposit: 'bank-deposit',
  withdrawal: 'bank-withdrawal',
  bounty: 'bounty',
};

const NOTE_SCRIPT = `
redis.call('HINCRBY', KEYS[1], ARGV[1], 1)
if ARGV[4] ~= '0' then
  redis.call('HINCRBY', KEYS[1], ARGV[2], ARGV[4])
  local max = tonumber(redis.call('HGET', KEYS[1], ARGV[3]) or '0')
  if tonumber(ARGV[4]) > max then redis.call('HSET', KEYS[1], ARGV[3], ARGV[4]) end
end
redis.call('EXPIRE', KEYS[1], ARGV[5])
return 1
`;

const globals = globalThis as typeof globalThis & { arrakisBankWeekly?: Map<string, Record<string, string>> };
const memory = (globals.arrakisBankWeekly ??= new Map());

/** Which counter an audit event feeds, and its Solari amount ('0' for an item). Null for any other event. */
export function economyCounter(event: {
  event: string;
  outcome: string;
  data?: Record<string, unknown>;
}): { counter: Counter; amount: string } | null {
  if (event.outcome !== 'success') return null;
  const counter: Counter | null =
    event.event === 'bank.deposit.completed'
      ? 'deposit'
      : event.event === 'bank.withdrawal.completed'
        ? 'withdrawal'
        : event.event === 'bank.bounty.claimed'
          ? 'bounty'
          : null;
  if (!counter) return null;
  const raw = event.data?.amount;
  const solari = counter === 'bounty' || event.data?.asset === 'solaris';
  return { counter, amount: solari && typeof raw === 'string' && AMOUNT.test(raw) ? raw : '0' };
}

/** Counts one bank or bounty success event in its week. Never throws: a lost count must not fail a transfer. */
export async function noteEconomyEvent(
  event: { event: string; outcome: string; data?: Record<string, unknown> },
  now = Date.now(),
): Promise<void> {
  const hit = economyCounter(event);
  if (!hit) return;
  // The same events feed the administrators' daily economy overview (#148); items have no Solari amount.
  if (hit.amount !== '0') await noteEconomyFlow(DAILY_FLOW[hit.counter], hit.amount, now);
  const fields = FIELDS[hit.counter];
  const key = bankWeeklyKeys.week(weekId(weekStart(now)));
  try {
    const redis = getRedisClient();
    if (redis) {
      await redis.eval(NOTE_SCRIPT, [key], [fields.count, fields.sum, fields.max, hit.amount, RETENTION_SECONDS]);
      return;
    }
    const row = memory.get(key) ?? {};
    row[fields.count] = String(Number(row[fields.count] ?? 0) + 1);
    if (hit.amount !== '0') {
      row[fields.sum] = (BigInt(row[fields.sum] ?? '0') + BigInt(hit.amount)).toString();
      if (BigInt(hit.amount) > BigInt(row[fields.max] ?? '0')) row[fields.max] = hit.amount;
    }
    memory.set(key, row);
  } catch (error) {
    log.warn('Could not count a bank event for the weekly recap.', error);
  }
}

async function readRow(key: string): Promise<Record<string, string>> {
  const redis = getRedisClient();
  if (!redis) return memory.get(key) ?? {};
  const flat = await redis.command(['HGETALL', key]);
  const row: Record<string, string> = {};
  if (Array.isArray(flat)) for (let i = 0; i + 1 < flat.length; i += 2) row[String(flat[i])] = String(flat[i + 1]);
  return row;
}

const whole = (value: string | undefined) => (value && /^\d{1,19}$/.test(value) ? value.replace(/^0+(?=\d)/, '') : '0');
const count = (value: string | undefined) => Number(whole(value));

/** Last week's totals (the week before the current one), or null while the bank is switched off. */
export async function weeklyEconomyView(now = Date.now()): Promise<{ last: WeeklyEconomy } | null> {
  if (!getServerEnv().BANK_ENABLED) return null;
  const id = weekId(weekStart(now) - 7 * 86_400_000);
  const row = await readRow(bankWeeklyKeys.week(id));
  return {
    last: {
      id,
      bank: {
        deposits: count(row.deposits),
        withdrawals: count(row.withdrawals),
        depositedSolari: whole(row.depositedSolari),
        withdrawnSolari: whole(row.withdrawnSolari),
        biggestDeposit: whole(row.biggestDeposit),
        biggestWithdrawal: whole(row.biggestWithdrawal),
      },
      bounties: {
        claimed: count(row.bountiesClaimed),
        paidSolari: whole(row.bountySolari),
        biggest: whole(row.biggestBounty),
      },
    },
  };
}

/** Test hook. */
export function resetWeeklyEconomy(): void {
  memory.clear();
}
