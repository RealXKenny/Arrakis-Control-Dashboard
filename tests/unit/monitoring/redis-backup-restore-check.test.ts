import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { crc64, dumpPayloadVersion } from '../../../src/lib/redis/crc64';
import { checkBackupRestore } from '../../../src/lib/redis/backup';
import { redisBackupHealth } from '../../../src/features/monitoring/redis-backup-health';

/** A payload shaped like Redis's `DUMP` output: value bytes, 2-byte RDB version, CRC-64 of both, little-endian. */
function dumpPayload(value: string, rdbVersion = 10): Buffer {
  const body = Buffer.concat([Buffer.from(value), Buffer.from([rdbVersion & 0xff, rdbVersion >> 8])]);
  const [hi, lo] = crc64(body);
  const footer = Buffer.alloc(8);
  footer.writeUInt32LE(lo, 0);
  footer.writeUInt32LE(hi, 4);
  return Buffer.concat([body, footer]);
}

describe('CRC-64/Jones for DUMP payloads (#120)', () => {
  it('matches the check value Redis tests its crc64 with', () => {
    const [hi, lo] = crc64(Buffer.from('123456789'));
    expect(hi.toString(16).padStart(8, '0') + lo.toString(16).padStart(8, '0')).toBe('e9c6d914c4b8d9ca');
  });

  it('reads the RDB version of a sound payload and refuses a damaged or short one', () => {
    const payload = dumpPayload('\x00\x05hello', 11);
    expect(dumpPayloadVersion(payload)).toBe(11);
    const damaged = Buffer.from(payload);
    damaged[1] ^= 0x01;
    expect(dumpPayloadVersion(damaged)).toBeNull();
    expect(dumpPayloadVersion(Buffer.alloc(9))).toBeNull();
  });
});

describe('backup restore check (#120)', () => {
  let directory: string;
  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'arrakis-restore-check-'));
  });
  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  async function writeBackup(
    entries: Array<Record<string, unknown>>,
    options: { header?: Record<string, unknown>; keys?: number; tamper?: boolean } = {},
  ) {
    const file = 'arrakis-redis-20270101T000000Z.ndjson.gz';
    const lines = [
      options.header ?? {
        format: 'arrakis-redis-backup',
        version: 1,
        createdAt: '2027-01-01T00:00:00Z',
        cluster: false,
      },
      ...entries,
    ];
    const data = gzipSync(lines.map((line) => `${JSON.stringify(line)}\n`).join(''));
    await writeFile(join(directory, file), options.tamper ? Buffer.concat([data, Buffer.from([0])]) : data);
    const manifest = {
      format: 'arrakis-redis-backup',
      version: 1,
      file,
      createdAt: '2027-01-01T00:00:00Z',
      keys: options.keys ?? entries.length,
      skipped: 0,
      bytes: data.length,
      sha256: createHash('sha256').update(data).digest('hex'),
      cluster: false,
    };
    await writeFile(join(directory, file.replace(/\.ndjson\.gz$/, '.json')), JSON.stringify(manifest));
    return join(directory, file);
  }

  const entry = (key: string, payload: Buffer) => ({
    k: Buffer.from(key).toString('base64'),
    t: 0,
    d: payload.toString('base64'),
  });

  it('passes a complete backup whose every payload is sound, reporting the highest RDB version', async () => {
    const path = await writeBackup([entry('a', dumpPayload('one', 10)), entry('b', dumpPayload('two', 11))]);
    expect(await checkBackupRestore(path)).toEqual({ ok: true, keys: 2, rdbVersion: 11 });
  });

  it('fails on a damaged payload, naming the entry', async () => {
    const bad = dumpPayload('two');
    bad[0] ^= 0xff;
    const result = await checkBackupRestore(await writeBackup([entry('a', dumpPayload('one')), entry('b', bad)]));
    expect(result).toMatchObject({ ok: false, keys: 1, reason: 'Entry 2 has a damaged payload.' });
  });

  it('fails when the file changed, the count differs, the header is wrong or an entry is malformed', async () => {
    expect((await checkBackupRestore(await writeBackup([entry('a', dumpPayload('x'))], { tamper: true }))).reason).toBe(
      'The file size does not match the manifest.',
    );
    expect((await checkBackupRestore(await writeBackup([entry('a', dumpPayload('x'))], { keys: 2 }))).reason).toBe(
      'The backup holds 1 keys but its manifest lists 2.',
    );
    expect(
      (await checkBackupRestore(await writeBackup([], { header: { format: 'something-else', version: 1 } }))).reason,
    ).toBe('This is not an Arrakis Redis backup.');
    expect((await checkBackupRestore(await writeBackup([{ k: 'YQ==', t: 0 }]))).reason).toBe('Entry 1 is malformed.');
  });

  it('fails when the manifest is missing', async () => {
    const path = await writeBackup([]);
    await rm(path.replace(/\.ndjson\.gz$/, '.json'));
    expect((await checkBackupRestore(path)).ok).toBe(false);
  });
});

describe('Redis backup health (#120)', () => {
  const NOW = Date.parse('2027-01-10T12:00:00Z');
  const hoursAgo = (hours: number) => new Date(NOW - hours * 3_600_000).toISOString();
  const status = (overrides: Record<string, unknown> = {}) => ({
    lastAttemptAt: hoursAgo(2),
    lastSuccessAt: hoursAgo(2),
    lastError: null,
    last: { file: 'b1' },
    restoreCheck: { file: 'b1', ok: true },
    ...overrides,
  });

  it('is off while backups are not configured', () => {
    expect(redisBackupHealth({ enabled: false, intervalHours: 24, status: status() }, NOW).state).toBe('off');
  });

  it('is fine within the schedule plus an hour, and warns when the newest backup is older', () => {
    expect(redisBackupHealth({ enabled: true, intervalHours: 24, status: status() }, NOW)).toEqual({
      state: 'ok',
      warnings: [],
      restoreChecked: true,
    });
    const onTime = status({ lastSuccessAt: hoursAgo(24.9), lastAttemptAt: hoursAgo(24.9) });
    expect(redisBackupHealth({ enabled: true, intervalHours: 24, status: onTime }, NOW).state).toBe('ok');
    const late = status({ lastSuccessAt: hoursAgo(25.1), lastAttemptAt: hoursAgo(25.1) });
    expect(redisBackupHealth({ enabled: true, intervalHours: 24, status: late }, NOW).warnings).toEqual(['late']);
  });

  it('warns when none was written, the last attempt failed or the restore check failed', () => {
    const never = status({ lastSuccessAt: null, lastAttemptAt: null, last: null, restoreCheck: null });
    expect(redisBackupHealth({ enabled: true, intervalHours: 24, status: never }, NOW).warnings).toEqual(['never']);
    const failed = status({ lastAttemptAt: hoursAgo(1), lastError: 'disk full' });
    expect(redisBackupHealth({ enabled: true, intervalHours: 24, status: failed }, NOW).warnings).toEqual(['failed']);
    const restore = status({ restoreCheck: { file: 'b1', ok: false } });
    expect(redisBackupHealth({ enabled: true, intervalHours: 24, status: restore }, NOW).warnings).toEqual([
      'restore-failed',
    ]);
  });

  it('ignores a restore check of an older backup', () => {
    const old = status({ restoreCheck: { file: 'b0', ok: false } });
    expect(redisBackupHealth({ enabled: true, intervalHours: 24, status: old }, NOW)).toEqual({
      state: 'ok',
      warnings: [],
      restoreChecked: false,
    });
  });
});
