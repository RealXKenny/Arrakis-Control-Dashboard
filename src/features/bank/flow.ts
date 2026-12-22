import { easternDay } from '../../lib/time/eastern';
import type { PublicBankTransfer } from './contracts';

export type BankFlowDay = { day: string; deposited: number; withdrawn: number };

/**
 * Solaris moved per New York day over the last `count` days, oldest first. Only completed Solaris transfers count;
 * items are not Solaris, and a failed or waiting transfer moved nothing.
 */
export function bankFlow(transfers: readonly PublicBankTransfer[], now: number, count = 14): BankFlowDay[] {
  const today = Date.parse(`${easternDay(now)}T00:00:00Z`);
  const days = Array.from({ length: count }, (_, index) => ({
    day: new Date(today - (count - 1 - index) * 86_400_000).toISOString().slice(0, 10),
    deposited: 0,
    withdrawn: 0,
  }));
  const byDay = new Map(days.map((row) => [row.day, row]));
  for (const transfer of transfers) {
    if (transfer.asset !== 'solaris' || transfer.state !== 'completed') continue;
    const row = byDay.get(easternDay(transfer.updatedAt));
    const amount = Number(transfer.amount);
    if (!row || !Number.isFinite(amount)) continue;
    if (transfer.kind === 'deposit') row.deposited += amount;
    else row.withdrawn += amount;
  }
  return days;
}
