import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

const mocks = vi.hoisted(() => ({
  env: vi.fn((): Record<string, unknown> => ({ LOG_LEVEL: 'INFO' })),
  store: new Map<string, unknown>(),
  create: vi.fn(),
  check: vi.fn(),
  audit: vi.fn(),
  level: vi.fn(),
  settings: vi.fn(),
}));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: mocks.env }));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    get: async (key: string) => mocks.store.get(key) ?? null,
    set: async (key: string, value: unknown) => {
      mocks.store.set(key, value);
      return 'OK';
    },
  }),
}));
vi.mock('../../../src/lib/redis/backup', () => ({
  createBackup: mocks.create,
  checkBackupRestore: mocks.check,
  listBackups: async () => [],
  openBackupConnection: () => ({ on: () => undefined, disconnect: () => undefined }),
}));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/features/staff/server/levels', () => ({ effectiveStaffLevel: mocks.level }));
vi.mock('../../../src/features/staff/server/store', () => ({ readSiteSettings: mocks.settings }));

import {
  adminBackupStatus,
  canViewRedisBackupStatus,
  runScheduledBackup,
} from '../../../src/features/monitoring/server/redis-backups';
import { RedisBackupStatus } from '../../../src/features/monitoring/components/redis-backup-status';

const manifest = {
  format: 'arrakis-redis-backup',
  version: 1,
  file: 'arrakis-redis-20270110T000000Z.ndjson.gz',
  createdAt: '2027-01-10T00:00:00.000Z',
  keys: 42,
  skipped: 3,
  bytes: 3 * 1048576,
  sha256: 'a'.repeat(64),
  cluster: false,
};
const session = {} as DashboardSession;

beforeEach(() => {
  mocks.store.clear();
  for (const mock of [mocks.create, mocks.check, mocks.audit, mocks.level, mocks.settings]) mock.mockReset();
  mocks.env.mockReturnValue({
    REDIS_BACKUP_DIR: '/backups',
    REDIS_BACKUP_INTERVAL_HOURS: 24,
    REDIS_BACKUP_RETENTION: 14,
  });
  mocks.create.mockResolvedValue(manifest);
  mocks.settings.mockResolvedValue({ pageTiers: {} });
});

describe('scheduled backup restore check (#120)', () => {
  it('checks each new backup and keeps the result with the status', async () => {
    mocks.check.mockResolvedValue({ ok: true, keys: 42, rdbVersion: 10 });
    const result = await runScheduledBackup(new Date('2027-01-10T00:00:00Z'));
    expect(result).toMatchObject({ enabled: 1, keys: 42, restoreCheck: 'passed' });
    expect(mocks.check).toHaveBeenCalledWith(path.resolve('/backups', manifest.file));
    const { status } = await adminBackupStatus();
    expect(status.restoreCheck).toMatchObject({
      file: manifest.file,
      ok: true,
      keys: 42,
      rdbVersion: 10,
      reason: null,
    });
    expect(mocks.audit).toHaveBeenCalledTimes(1);
  });

  it('keeps the backup but records and audits a failed check, also when the check throws', async () => {
    mocks.check.mockResolvedValue({ ok: false, keys: 7, rdbVersion: 10, reason: 'Entry 8 has a damaged payload.' });
    expect(await runScheduledBackup(new Date('2027-01-10T00:00:00Z'))).toMatchObject({ restoreCheck: 'failed' });
    expect((await adminBackupStatus()).status).toMatchObject({
      lastSuccessAt: '2027-01-10T00:00:00.000Z',
      restoreCheck: { ok: false, reason: 'Entry 8 has a damaged payload.' },
    });
    expect(mocks.audit).toHaveBeenCalledWith(expect.objectContaining({ event: 'backup.redis_restore_check_failed' }));

    mocks.store.clear();
    mocks.check.mockRejectedValue(new Error('EACCES'));
    expect(await runScheduledBackup(new Date('2027-01-11T00:00:00Z'))).toMatchObject({ restoreCheck: 'failed' });
    expect((await adminBackupStatus()).status.restoreCheck).toMatchObject({ ok: false, reason: 'EACCES' });
  });
});

describe('Redis backup card on the Service status page (#120)', () => {
  it('follows the /admin/backups page tier, and an unreadable level hides it', async () => {
    mocks.level.mockResolvedValue('admin');
    expect(await canViewRedisBackupStatus(session)).toBe(true);
    mocks.level.mockResolvedValue('moderator');
    expect(await canViewRedisBackupStatus(session)).toBe(false);
    mocks.settings.mockResolvedValue({ pageTiers: { 'admin-backups': 'moderator' } });
    expect(await canViewRedisBackupStatus(session)).toBe(true);
    mocks.level.mockRejectedValue(new Error('Discord down'));
    expect(await canViewRedisBackupStatus(session)).toBe(false);
  });

  it('renders nothing for members who may not see it, without reading the status', async () => {
    mocks.level.mockResolvedValue('member');
    expect(await RedisBackupStatus({ session })).toBeNull();
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('shows the newest backup, its size and its restore check', async () => {
    mocks.level.mockResolvedValue('admin');
    mocks.check.mockResolvedValue({ ok: true, keys: 42, rdbVersion: 10 });
    await runScheduledBackup(new Date('2027-01-10T00:00:00Z'));
    const html = renderToStaticMarkup((await RedisBackupStatus({ session, now: Date.parse('2027-01-10T06:00:00Z') }))!);
    expect(html).toContain('Dashboard data backups');
    expect(html).toContain('Backups are up to date.');
    expect(html).toContain('3.0 MB · 42 keys');
    expect(html).toContain('passed');
    expect(html).toContain('href="/admin/backups"');
  });

  it('warns when the newest backup is older than its schedule', async () => {
    mocks.level.mockResolvedValue('admin');
    mocks.check.mockResolvedValue({ ok: true, keys: 42, rdbVersion: 10 });
    await runScheduledBackup(new Date('2027-01-10T00:00:00Z'));
    const html = renderToStaticMarkup((await RedisBackupStatus({ session, now: Date.parse('2027-01-12T00:00:00Z') }))!);
    expect(html).toContain('The newest backup is older than its schedule.');
    expect(html).toContain('data-state="warn"');
  });

  it('says when scheduled backups are off', async () => {
    mocks.level.mockResolvedValue('owner');
    mocks.env.mockReturnValue({ LOG_LEVEL: 'INFO', REDIS_BACKUP_INTERVAL_HOURS: 24, REDIS_BACKUP_RETENTION: 14 });
    const html = renderToStaticMarkup((await RedisBackupStatus({ session }))!);
    expect(html).toContain('Scheduled backups are off.');
  });
});
