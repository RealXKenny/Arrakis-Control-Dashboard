import type { PostgresRowsPage, RedisValueView } from './model';

/** What a hidden cell or value reads as in a download, the same as on screen. */
export const HIDDEN_CELL = '[hidden]';

/**
 * One CSV cell (RFC 4180). A cell a spreadsheet would run as a formula (starting with =, +, -, @, tab or carriage
 * return) gets a leading apostrophe, so opening a download never runs text that came from the database.
 */
export function csvCell(value: string | null): string {
  if (value === null) return '';
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** Rows as CSV with CRLF line ends and a byte-order mark, so Excel reads UTF-8 text correctly. */
export function toCsv(rows: Array<Array<string | null>>): string {
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;
}

/** The rows on screen. Hidden columns stay hidden even if a cell somehow carries a value. NULL is an empty cell. */
export function postgresRowsCsv(page: Pick<PostgresRowsPage, 'columns' | 'rows'>): string {
  const header = page.columns.map((column) => column.name);
  const rows = page.rows.map((row) =>
    page.columns.map((column, index) => (column.hidden ? HIDDEN_CELL : (row[index] ?? null))),
  );
  return toCsv([header, ...rows]);
}

/** A Redis value as shown: a string is one `value` cell; hashes, lists and sets one row per entry. */
export function redisValueCsv(view: RedisValueView): string {
  if (view.hidden)
    return toCsv([
      ['key', 'value'],
      [view.key, HIDDEN_CELL],
    ]);
  if (view.type === 'string' || view.entries.length === 0)
    return toCsv([
      ['key', 'value'],
      [view.key, view.value],
    ]);
  const scored = view.type === 'zset';
  const header = [view.type === 'list' ? 'index' : 'field', ...(scored ? ['score'] : []), 'value'];
  return toCsv([
    header,
    ...view.entries.map((entry) => [entry.field, ...(scored ? [entry.score ?? null] : []), entry.value]),
  ]);
}

/** A safe download name: letters, digits, dot, dash and underscore only. */
export function csvFileName(name: string): string {
  const base =
    name
      .replace(/[^A-Za-z0-9._-]+/g, '_')
      .replace(/^[._]+/, '')
      .slice(0, 80) || 'export';
  return `${base}.csv`;
}
