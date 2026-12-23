import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import type { DashboardSession } from '../../auth/server/session-store';
import { publicTransfer, toBankError } from '../../bank/server/service';
import { party, publicTrade } from '../../bank/server/trade-service';
import { tradeStore, TRADE_HISTORY } from '../../bank/server/trade-store';
import { BANK_TRANSFER_HISTORY, listBankTransfers } from '../../bank/server/transfer-store';
import { ownTransfers, walletEntries } from '../../casino/server/service';

/** Casino wallet entries are read 25 at a time, newest first, up to this many. */
const MAX_ENTRIES = 1000;

async function allWalletEntries(session: DashboardSession) {
  const entries: Awaited<ReturnType<typeof walletEntries>> = [];
  while (entries.length < MAX_ENTRIES) {
    const page = await walletEntries(session, entries.length);
    entries.push(...page);
    if (page.length < 25) break;
  }
  return entries;
}

/**
 * The bank and casino records part of "my data" (#341). The owner comes only from the session, and every row has the
 * same public shape the bank and casino pages show, so it cannot reveal another member's account.
 */
export async function exportMoneyRecords(session: DashboardSession) {
  const { owner } = party(session);
  const limit = await checkRateLimit(`v2:personal-data:records:${owner}`, { limit: 6, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Personal data requests are temporarily limited.',
      limit.storageUnavailable ? 503 : 429,
      'PERSONAL_DATA_LIMITED',
      true,
    );
  let transfers, trades;
  try {
    [transfers, trades] = await Promise.all([
      listBankTransfers(owner, BANK_TRANSFER_HISTORY),
      tradeStore.listFor(owner, TRADE_HISTORY),
    ]);
  } catch (error) {
    throw toBankError(error);
  }
  const [wallet, casinoTransfers] = await Promise.all([allWalletEntries(session), ownTransfers(session)]);
  return {
    format: 'arrakis-money-records',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    bank: { transfers: transfers.map(publicTransfer), trades: trades.map((trade) => publicTrade(trade, owner)) },
    casino: { walletEntries: wallet, transfers: casinoTransfers },
  };
}
