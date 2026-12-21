/**
 * Bank history downloads (#103): the player bank's transfers and trades, and a guild bank's deposit and withdrawal
 * log, as CSV files for one date range.
 *
 * Browser-safe and pure. The server builds the file from the same public shapes the pages show (`PublicBankTransfer`,
 * `PublicTrade`, `PublicGuildMove`), so a download never carries more than the screen: names only, no account,
 * player or Discord ids. Cells go through `toCsv` (RFC 4180 quoting, a leading apostrophe on anything a spreadsheet
 * would run as a formula, UTF-8 byte-order mark), because member names and notes are member-written text.
 */
import { toCsv } from '../database/csv';
import type { PublicBankTransfer, PublicGuildMove, PublicTrade, PublicTradeSide } from './contracts';

/** Longest range one download covers. Matches the retention of the longest list (guild log, 1,000 entries). */
export const HISTORY_MAX_RANGE_MS = 366 * 24 * 60 * 60 * 1000;

/** An inclusive range of epoch milliseconds. The browser picks it from local calendar days. */
export type HistoryRange = { from: number; to: number };

/**
 * Reads `from` and `to` (epoch milliseconds) from a download URL's query. Returns null when either is missing, not a
 * whole number, reversed, before 2020 or longer than `HISTORY_MAX_RANGE_MS`, so the route answers 400 instead of
 * guessing a range.
 */
export function parseHistoryRange(params: URLSearchParams): HistoryRange | null {
  const read = (name: string) => {
    const raw = params.get(name);
    return raw && /^\d{1,15}$/.test(raw) ? Number(raw) : null;
  };
  const from = read('from');
  const to = read('to');
  if (from === null || to === null) return null;
  if (from < Date.UTC(2020, 0, 1) || to < from || to - from > HISTORY_MAX_RANGE_MS) return null;
  return { from, to };
}

const inRange = (at: number, range: HistoryRange) => at >= range.from && at <= range.to;
const utc = (at: number) => new Date(at).toISOString();

/** What a transfer's state means, in the same words as the bank page. */
const TRANSFER_STATE: Record<PublicBankTransfer['state'], string> = {
  created: 'Starting',
  debit_sent: 'Taking from your character',
  credit_sent: 'Sending to your character',
  game_applied: 'Finishing',
  needs_reconciliation: 'Waiting for an administrator',
  completed: 'Done',
  failed: 'Not moved',
};

const TRADE_STATE: Record<PublicTrade['state'], string> = {
  offering: 'Being set up',
  open: 'Waiting for a partner',
  answering: 'Partner is answering',
  answered: 'Waiting for acceptance',
  settling: 'Settling',
  completed: 'Done',
  cancelling: 'Cancelling',
  cancelled: 'Cancelled',
};

const MOVE_STATE: Record<PublicGuildMove['state'], string> = {
  created: 'Starting',
  reserved: 'In progress',
  completed: 'Done',
  failed: 'Not moved',
};

/** Items of one trade side as "2 × Spice Melange; 1 × Stillsuit". */
function itemsText(side: PublicTradeSide | null): string {
  return side ? side.items.map((line) => `${line.quantity} × ${line.item.name}`).join('; ') : '';
}

/** Solaris of one trade side, empty when none moved that way. */
function solarisText(side: PublicTradeSide | null): string {
  return side && side.solaris !== '0' ? side.solaris : '';
}

/**
 * The player bank download: every transfer between the member's character and their bank, and every trade with
 * another member, inside the range, newest first. A transfer is dated by its last change (as on the page); a trade by
 * its last change too, so a trade opened before the range and completed inside it is included.
 *
 * Columns: `when_utc`, `activity` (deposit, withdrawal or trade), `solaris_in`/`solaris_out` and
 * `items_in`/`items_out` from the bank's point of view, `other_member` (trades only), `status`, `details`
 * (failure or restore notes) and `reference` (the transfer or trade id the page and support use).
 */
export function personalHistoryCsv(
  transfers: PublicBankTransfer[],
  trades: PublicTrade[],
  range: HistoryRange,
  failureText: Record<string, string> = {},
): string {
  type Row = { at: number; cells: string[] };
  const rows: Row[] = [];
  for (const transfer of transfers) {
    if (!inRange(transfer.updatedAt, range)) continue;
    const deposit = transfer.kind === 'deposit';
    const solaris = transfer.asset === 'solaris' ? transfer.amount : '';
    const items = transfer.asset === 'item' ? `${transfer.amount} × ${transfer.itemName ?? 'Item'}` : '';
    const details = [
      transfer.state !== 'completed' && transfer.failureCode ? (failureText[transfer.failureCode] ?? '') : '',
      transfer.restoreNote ?? '',
    ]
      .filter(Boolean)
      .join(' ');
    rows.push({
      at: transfer.updatedAt,
      cells: [
        utc(transfer.updatedAt),
        deposit ? 'deposit' : 'withdrawal',
        deposit ? solaris : '',
        deposit ? '' : solaris,
        deposit ? items : '',
        deposit ? '' : items,
        '',
        TRANSFER_STATE[transfer.state] ?? transfer.state,
        details,
        transfer.id,
      ],
    });
  }
  for (const trade of trades) {
    if (!inRange(trade.updatedAt, range)) continue;
    const details =
      trade.state === 'cancelled' && trade.cancelledBy
        ? `Cancelled by ${trade.cancelledBy === trade.role ? 'you' : trade.cancelledBy === 'expired' ? 'expiry' : trade.cancelledBy === 'system' ? 'the bank' : 'the other member'}`
        : '';
    rows.push({
      at: trade.updatedAt,
      cells: [
        utc(trade.updatedAt),
        'trade',
        solarisText(trade.youGet),
        solarisText(trade.youGive),
        itemsText(trade.youGet),
        itemsText(trade.youGive),
        trade.otherName ?? '',
        TRADE_STATE[trade.state] ?? trade.state,
        details,
        trade.id,
      ],
    });
  }
  rows.sort((a, b) => b.at - a.at);
  return toCsv([
    [
      'when_utc',
      'activity',
      'solaris_in',
      'solaris_out',
      'items_in',
      'items_out',
      'other_member',
      'status',
      'details',
      'reference',
    ],
    ...rows.map((row) => row.cells),
  ]);
}

/**
 * A guild bank download: the deposit and withdrawal log inside the range, newest first, dated by creation as on the
 * guild bank page. `member` is whose own bank the Solaris or item came from or went to; `made_by` who made the move
 * (the depositor, or the manager who withdrew or paid); `approved_by` who approved an over-limit withdrawal (#104).
 */
export function guildHistoryCsv(
  moves: PublicGuildMove[],
  range: HistoryRange,
  failureText: Record<string, string> = {},
): string {
  const rows = moves
    .filter((move) => inRange(move.createdAt, range))
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((move) => [
      utc(move.createdAt),
      move.kind,
      move.asset === 'solaris' ? move.amount : '',
      move.asset === 'item' ? `${move.amount} × ${move.itemName ?? 'Item'}` : '',
      move.memberName,
      move.actorName,
      move.approvedByName ?? '',
      move.fromRequest ? 'yes' : 'no',
      move.overLimit ? 'yes' : 'no',
      MOVE_STATE[move.state] ?? move.state,
      move.note ?? '',
      move.state === 'failed' && move.failureCode ? (failureText[move.failureCode] ?? '') : '',
      move.id,
    ]);
  return toCsv([
    [
      'when_utc',
      'activity',
      'solaris',
      'items',
      'member',
      'made_by',
      'approved_by',
      'from_request',
      'over_limit',
      'status',
      'note',
      'details',
      'reference',
    ],
    ...rows,
  ]);
}

/** Download file name for a range, in the reader's calendar days: `arrakis-bank-2027-01-01-to-2027-01-31.csv`. */
export function historyFileName(prefix: 'bank' | 'guild-bank', fromDay: string, toDay: string): string {
  const day = (value: string) => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : 'range');
  return `arrakis-${prefix}-${day(fromDay)}-to-${day(toDay)}.csv`;
}

/** A date as the reader's local calendar day, `YYYY-MM-DD`, the value a date input uses. */
export function localDay(at: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

/**
 * The range a download covers for two local calendar days picked in date inputs: from the first moment of `fromDay`
 * to the last millisecond of `toDay`, in the reader's own time zone (so the file matches the days the page shows).
 * Null when a day is not a real `YYYY-MM-DD` date or the range is reversed or longer than `HISTORY_MAX_RANGE_MS`.
 */
export function localDayRange(fromDay: string, toDay: string): HistoryRange | null {
  const start = (value: string) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return null;
    const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
    const date = new Date(year, month, day);
    return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ? date : null;
  };
  const from = start(fromDay);
  const toStart = start(toDay);
  if (!from || !toStart) return null;
  const to = new Date(toStart.getFullYear(), toStart.getMonth(), toStart.getDate() + 1).getTime() - 1;
  const range = { from: from.getTime(), to };
  return range.to < range.from || range.to - range.from > HISTORY_MAX_RANGE_MS ? null : range;
}
