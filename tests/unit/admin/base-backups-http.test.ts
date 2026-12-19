import { beforeEach, describe, expect, it, vi } from 'vitest';

const gate = vi.hoisted(() => vi.fn());
vi.mock('../../../src/features/admin/server/authorization', () => ({
  requireAdminApi: gate,
  requireAdminPageApi: (_page: string, ...args: unknown[]) => gate(...args),
}));
vi.mock('../../../src/features/admin/server/step-up', () => ({ requireStepUp: vi.fn() }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../../src/features/base-backups/server/learn', () => ({
  adminLibrary: vi.fn().mockResolvedValue({ library: true }),
  learnSchema: { safeParse: () => ({ success: false }) },
  learnTemplates: vi.fn(),
}));
vi.mock('../../../src/features/base-backups/server/key-check', () => ({
  checkBaseBackupKey: vi.fn().mockResolvedValue({ ok: true, setup: null, actions: [] }),
}));
import { getAdminBaseBackups } from '../../../src/features/admin/server/base-backups-http';

describe('admin base backups GET', () => {
  beforeEach(() => {
    gate.mockReset();
    gate.mockResolvedValue({});
  });

  it('keeps the default admin budget for the plain library read', async () => {
    const response = await getAdminBaseBackups(new Request('http://localhost/api/v2/admin/base-backups'));
    expect(gate).toHaveBeenCalledWith();
    expect(await response.json()).toEqual({ library: true });
  });

  it('gives the Console key check its own small budget', async () => {
    const request = new Request('http://localhost/api/v2/admin/base-backups?check=key');
    const response = await getAdminBaseBackups(request);
    expect(gate).toHaveBeenCalledWith(request, 6);
    expect(await response.json()).toEqual({ ok: true, setup: null, actions: [] });
  });
});
