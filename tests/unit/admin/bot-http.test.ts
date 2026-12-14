import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../src/lib/errors';

const gate = vi.hoisted(() => vi.fn());
const stepUp = vi.hoisted(() => vi.fn());
vi.mock('../../../src/features/admin/server/authorization', () => ({ requireAdminApi: gate }));
vi.mock('../../../src/features/admin/server/step-up', () => ({ requireStepUp: stepUp }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../../src/features/server-status/server/bot-heartbeat', () => ({ readBotHeartbeat: vi.fn() }));
vi.mock('../../../src/features/bot/server/control-store', () => ({
  readBotSwitches: vi.fn(),
  readBotControlReport: vi.fn(),
  setBotModulePaused: vi.fn(),
}));
import { getAdminBot, postAdminBot } from '../../../src/features/admin/server/bot-http';
import { recordAudit } from '../../../src/lib/security/audit';
import { readBotHeartbeat } from '../../../src/features/server-status/server/bot-heartbeat';
import {
  readBotControlReport,
  readBotSwitches,
  setBotModulePaused,
} from '../../../src/features/bot/server/control-store';

const ADMIN = { session: { user: { id: '100000000000000001' } }, sessionId: 's1' };
const post = (body: unknown) =>
  new Request('http://localhost/api/v2/admin/bot', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('admin bot page API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    gate.mockResolvedValue(ADMIN);
    stepUp.mockResolvedValue(undefined);
    vi.mocked(readBotSwitches).mockResolvedValue({ revision: 2, paused: [], updatedAt: null, updatedBy: null });
    vi.mocked(readBotControlReport).mockResolvedValue(null);
    vi.mocked(readBotHeartbeat).mockRejectedValue(new Error('redis down'));
  });

  it('reads the switches, report and heartbeat for administrators', async () => {
    const body = await (await getAdminBot()).json();
    expect(gate).toHaveBeenCalledWith();
    expect(body).toMatchObject({ switches: { revision: 2, paused: [] }, report: null, heartbeat: null });
  });

  it('needs the step-up before a change, then saves and audits it', async () => {
    await postAdminBot(post({ module: 'chatbot', paused: true, revision: 2 }));
    expect(gate).toHaveBeenCalledWith(expect.any(Request), 20);
    expect(stepUp).toHaveBeenCalledWith(ADMIN.session, 's1');
    expect(setBotModulePaused).toHaveBeenCalledWith({
      module: 'chatbot',
      paused: true,
      expectedRevision: 2,
      actor: ADMIN.session.user.id,
    });
    expect(recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'admin.bot_module',
        outcome: 'success',
        data: { module: 'chatbot', paused: true },
      }),
    );
  });

  it('changes nothing without the step-up', async () => {
    stepUp.mockRejectedValue(new AppError('Verify first.', 403, 'STEP_UP_VERIFY_CODE', true));
    await expect(postAdminBot(post({ module: 'chatbot', paused: true, revision: 2 }))).rejects.toThrow('Verify first.');
    expect(setBotModulePaused).not.toHaveBeenCalled();
  });

  it('refuses unknown modules and extra fields', async () => {
    await expect(postAdminBot(post({ module: 'everything', paused: true, revision: 2 }))).rejects.toThrow();
    await expect(postAdminBot(post({ module: 'chatbot', paused: true, revision: 2, extra: 1 }))).rejects.toThrow();
    expect(setBotModulePaused).not.toHaveBeenCalled();
  });

  it('audits a refused change as a failure', async () => {
    vi.mocked(setBotModulePaused).mockRejectedValue(new AppError('changed', 409, 'STATE_CONFLICT', true));
    await expect(postAdminBot(post({ module: 'honeypot', paused: true, revision: 1 }))).rejects.toThrow('changed');
    expect(recordAudit).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'failure' }));
  });
});
