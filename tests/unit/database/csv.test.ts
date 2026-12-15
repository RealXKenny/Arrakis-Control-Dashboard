import { describe, expect, it } from 'vitest';
import { csvCell, csvFileName, redisValueCsv, toCsv } from '../../../src/features/database/csv';
import type { RedisValueView } from '../../../src/features/database/model';

const view = (over: Partial<RedisValueView>): RedisValueView => ({
  key: 'arrakis:k',
  type: 'hash',
  ttl: null,
  size: 1,
  hidden: false,
  truncated: false,
  value: null,
  entries: [],
  ...over,
});

describe('database CSV', () => {
  it('quotes commas, quotes and line breaks, and leaves NULL empty', () => {
    expect(csvCell('plain')).toBe('plain');
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('two\nlines')).toBe('"two\nlines"');
    expect(csvCell(null)).toBe('');
  });

  it('never lets a spreadsheet run a cell as a formula', () => {
    for (const value of ['=1+1', '+1', '-1', '@SUM(A1)', '\tx', '\rx'])
      expect(csvCell(value).replace(/^"/, '')).toMatch(/^'/);
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
  });

  it('starts with a byte-order mark and ends rows with CRLF', () => {
    expect(toCsv([['a'], ['b']])).toBe('\uFEFFa\r\nb\r\n');
  });

  it('writes hashes, sorted sets and strings the way the page shows them', () => {
    expect(redisValueCsv(view({ entries: [{ field: 'f', value: 'v' }] }))).toBe('\uFEFFfield,value\r\nf,v\r\n');
    expect(redisValueCsv(view({ type: 'zset', entries: [{ field: null, value: 'm', score: '3' }] }))).toBe(
      '\uFEFFfield,score,value\r\n,3,m\r\n',
    );
    expect(redisValueCsv(view({ type: 'string', value: 'hello' }))).toBe('\uFEFFkey,value\r\narrakis:k,hello\r\n');
    expect(redisValueCsv(view({ hidden: true, entries: [{ field: 'f', value: 'secret' }] }))).not.toContain('secret');
  });

  it('makes safe file names', () => {
    expect(csvFileName('arrakis:{staff}:v1')).toBe('arrakis_staff_v1.csv');
    expect(csvFileName('../../etc/passwd')).toBe('etc_passwd.csv');
    expect(csvFileName('"')).toBe('export.csv');
  });
});
