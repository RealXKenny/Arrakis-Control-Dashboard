import { describe, expect, it } from 'vitest';
import type { PublicBankTransfer, PublicGuildMove, PublicTrade } from '../../../src/features/bank/contracts';
import {
  HISTORY_MAX_RANGE_MS,
  guildHistoryCsv,
  historyFileName,
  localDay,
  localDayRange,
  parseHistoryRange,
  personalHistoryCsv,
} from '../../../src/features/bank/history-csv';

const DAY = 86_400_000;
const T0 = Date.UTC(2027, 0, 10, 12);
const range = { from: T0 - 5 * DAY, to: T0 + DAY };

/** Parse the CSV the way a spreadsheet would: strip the BOM, split CRLF rows, honour quotes. */
function parse(csv: string): string[][] {
  expect(csv.startsWith('\uFEFF')).toBe(true);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const text = csv.slice(1);
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') ((cell += '"'), (i += 1));
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') (row.push(cell), (cell = ''));
    else if (char === '\r' && text[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else cell += char;
  }
  return rows;
}

const transfer = (over: Partial<PublicBankTransfer>): PublicBankTransfer => ({
  id: 'bt_1',
  kind: 'deposit',
  asset: 'solaris',
  amount: '500',
  itemName: null,
  state: 'completed',
  failureCode: null,
  restoreNote: null,
  createdAt: T0,
  updatedAt: T0,
  ...over,
});

const item = (name: string) => ({ templateId: 't', name, quality: 1, durability: null, augments: 0 });

const trade = (over: Partial<PublicTrade>): PublicTrade => ({
  id: 'tr_1',
  rev: 3,
  role: 'proposer',
  otherName: 'Paul',
  code: null,
  state: 'completed',
  youGive: { solaris: '0', items: [{ item: item('Stillsuit'), quantity: 1 }] },
  youGet: { solaris: '2500', items: [] },
  canAccept: false,
  canCancel: false,
  cancelledBy: null,
  failureCode: null,
  waitingOn: null,
  expiresAt: T0 + DAY,
  createdAt: T0 - DAY,
  updatedAt: T0,
  ...over,
});

const move = (over: Partial<PublicGuildMove>): PublicGuildMove => ({
  id: 'gm_1',
  kind: 'deposit',
  asset: 'solaris',
  amount: '750',
  itemName: null,
  memberName: 'Chani',
  actorName: 'Chani',
  note: null,
  fromRequest: false,
  overLimit: false,
  approvedByName: null,
  state: 'completed',
  failureCode: null,
  createdAt: T0,
  updatedAt: T0,
  ...over,
});

describe('bank history download (#103)', () => {
  it('lists deposits, withdrawals and trades from the bank’s point of view, newest first', () => {
    const rows = parse(
      personalHistoryCsv(
        [
          transfer({ id: 'bt_dep', updatedAt: T0 - 2 * DAY }),
          transfer({
            id: 'bt_wd',
            kind: 'withdrawal',
            asset: 'item',
            amount: '3',
            itemName: 'Spice Melange',
            updatedAt: T0 - DAY,
          }),
        ],
        [trade({ updatedAt: T0 })],
        range,
      ),
    );
    expect(rows[0]).toEqual([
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
    ]);
    expect(rows.slice(1).map((row) => row[9])).toEqual(['tr_1', 'bt_wd', 'bt_dep']);
    expect(rows[1]).toEqual([
      new Date(T0).toISOString(),
      'trade',
      '2500',
      '',
      '',
      '1 × Stillsuit',
      'Paul',
      'Done',
      '',
      'tr_1',
    ]);
    expect(rows[2].slice(1, 6)).toEqual(['withdrawal', '', '', '', '3 × Spice Melange']);
    expect(rows[3].slice(1, 6)).toEqual(['deposit', '500', '', '', '']);
  });

  it('keeps only rows inside the range, both ends included', () => {
    const csv = personalHistoryCsv(
      [
        transfer({ id: 'bt_before', updatedAt: range.from - 1 }),
        transfer({ id: 'bt_first', updatedAt: range.from }),
        transfer({ id: 'bt_last', updatedAt: range.to }),
        transfer({ id: 'bt_after', updatedAt: range.to + 1 }),
      ],
      [trade({ id: 'tr_old', updatedAt: range.from - DAY })],
      range,
    );
    expect(
      parse(csv)
        .slice(1)
        .map((row) => row[9]),
    ).toEqual(['bt_last', 'bt_first']);
  });

  it('defuses spreadsheet formulas in member-written names and notes', () => {
    const personal = parse(personalHistoryCsv([], [trade({ otherName: '=HYPERLINK("x")' })], range));
    expect(personal[1][6]).toBe('\'=HYPERLINK("x")');
    const guild = parse(
      guildHistoryCsv([move({ memberName: '+cmd', actorName: '@SUM(A1)', note: '-2+3, "quoted"' })], range),
    );
    expect(guild[1].slice(4, 6)).toEqual(["'+cmd", "'@SUM(A1)"]);
    expect(guild[1][10]).toBe('\'-2+3, "quoted"');
  });

  it('explains failed transfers and cancelled trades in words', () => {
    const rows = parse(
      personalHistoryCsv(
        [transfer({ state: 'failed', failureCode: 'CONSOLE_REJECTED', restoreNote: null })],
        [trade({ id: 'tr_2', state: 'cancelled', cancelledBy: 'expired', updatedAt: T0 - DAY })],
        range,
        { CONSOLE_REJECTED: 'The game server refused the change. Nothing moved.' },
      ),
    );
    expect(rows[1].slice(7, 9)).toEqual(['Not moved', 'The game server refused the change. Nothing moved.']);
    expect(rows[2].slice(7, 9)).toEqual(['Cancelled', 'Cancelled by expiry']);
  });

  it('writes the guild log with who moved it, who approved it and its note', () => {
    const rows = parse(
      guildHistoryCsv(
        [
          move({}),
          move({
            id: 'gm_2',
            kind: 'withdrawal',
            asset: 'item',
            amount: '2',
            itemName: 'Plastanium Ingot',
            memberName: 'Stilgar',
            actorName: 'Jessica',
            approvedByName: 'Gurney',
            fromRequest: true,
            overLimit: true,
            note: 'For the sietch',
            createdAt: T0 + 1000,
          }),
        ],
        range,
      ),
    );
    expect(rows[0]).toContain('approved_by');
    expect(rows[1]).toEqual([
      new Date(T0 + 1000).toISOString(),
      'withdrawal',
      '',
      '2 × Plastanium Ingot',
      'Stilgar',
      'Jessica',
      'Gurney',
      'yes',
      'yes',
      'Done',
      'For the sietch',
      '',
      'gm_2',
    ]);
    expect(rows[2].slice(1, 4)).toEqual(['deposit', '750', '']);
  });

  it('accepts only whole-millisecond ranges of at most a year', () => {
    const query = (from: string, to: string) => parseHistoryRange(new URLSearchParams({ from, to }));
    expect(query(String(range.from), String(range.to))).toEqual(range);
    expect(query(String(range.to), String(range.from))).toBeNull();
    expect(query('abc', String(range.to))).toBeNull();
    expect(query('1.5', String(range.to))).toBeNull();
    expect(query(String(Date.UTC(2019, 11, 31)), String(Date.UTC(2020, 0, 2)))).toBeNull();
    expect(query(String(range.from), String(range.from + HISTORY_MAX_RANGE_MS + 1))).toBeNull();
    expect(parseHistoryRange(new URLSearchParams({ from: String(range.from) }))).toBeNull();
  });

  it('turns two local calendar days into a range covering both whole days', () => {
    const picked = localDayRange('2027-01-01', '2027-01-31');
    expect(picked).toEqual({
      from: new Date(2027, 0, 1).getTime(),
      to: new Date(2027, 1, 1).getTime() - 1,
    });
    expect(localDayRange('2027-01-05', '2027-01-05')?.from).toBe(new Date(2027, 0, 5).getTime());
    expect(localDayRange('2027-02-01', '2027-01-31')).toBeNull();
    expect(localDayRange('2027-02-30', '2027-03-01')).toBeNull();
    expect(localDayRange('2025-01-01', '2027-01-01')).toBeNull();
    expect(localDayRange('', '2027-01-01')).toBeNull();
    expect(localDay(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
  });

  it('names the file after the chosen days', () => {
    expect(historyFileName('bank', '2027-01-01', '2027-01-31')).toBe('arrakis-bank-2027-01-01-to-2027-01-31.csv');
    expect(historyFileName('guild-bank', '../x', '2027-01-31')).toBe('arrakis-guild-bank-range-to-2027-01-31.csv');
  });
});
