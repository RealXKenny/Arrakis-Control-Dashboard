import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import type { DashboardSession } from '../../auth/server/session-store';
import { BANK_FAILURE_TEXT } from '../contracts';
import { personalHistoryCsv, type HistoryRange } from '../history-csv';
import { publicTransfer, toBankError } from './service';
import { party, publicTrade } from './trade-service';
import { tradeStore, TRADE_HISTORY } from './trade-store';
import { BANK_TRANSFER_HISTORY, listBankTransfers } from './transfer-store';

/**
 * Player bank history download (#103). The owner comes only from the session; the file holds the same public
 * transfer and trade shapes the bank page shows, filtered to the range, so it can never reveal another member's
 * account or a trade the member was not part of. It reads everything the indexes keep (200 transfers, 100 trades,
 * both newest first), which is more than the page's first screen, so a range always matches the page's history for
 * those days. Reading works while the bank is closed (`BANK_ENABLED` off), like the page.
 */
export async function exportBankHistory(session: DashboardSession, range: HistoryRange): Promise<string> {
  const { owner } = party(session);
  // Each download reads up to 300 records, so it has its own small budget beside the page's 60 reads a minute.
  const limit = await checkRateLimit(`bank:history-export:${owner}`, { limit: 6, windowMs: 60_000 });
  if (!limit.allowed)
    throw new AppError(
      'You are going too fast. Try again in a moment.',
      limit.storageUnavailable ? 503 : 429,
      'RATE_LIMITED',
      true,
    );
  try {
    const [transfers, trades] = await Promise.all([
      listBankTransfers(owner, BANK_TRANSFER_HISTORY),
      tradeStore.listFor(owner, TRADE_HISTORY),
    ]);
    return personalHistoryCsv(
      transfers.map(publicTransfer),
      trades.map((trade) => publicTrade(trade, owner)),
      range,
      BANK_FAILURE_TEXT,
    );
  } catch (error) {
    throw toBankError(error);
  }
}
