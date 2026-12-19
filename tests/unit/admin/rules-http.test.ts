import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../src/lib/errors';
import { DEFAULT_RULE_BOOK } from '../../../src/features/rule-book/default-book';

const mocks = vi.hoisted(() => ({
  gate: vi.fn(),
  stepUp: vi.fn(),
  read: vi.fn(),
  history: vi.fn(),
  save: vi.fn(),
  guild: vi.fn(),
  queue: vi.fn(),
  audit: vi.fn(),
}));
vi.mock('../../../src/features/admin/server/authorization', () => ({
  requireAdminApi: mocks.gate,
  requireAdminPageApi: (_page: string, ...args: unknown[]) => mocks.gate(...args),
}));
vi.mock('../../../src/features/admin/server/step-up', () => ({ requireStepUp: mocks.stepUp }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL' }) }));
vi.mock('../../../src/features/rule-book/server/store', () => ({
  readRuleBook: mocks.read,
  readRuleBookHistory: mocks.history,
  saveRuleBook: mocks.save,
}));
vi.mock('../../../src/features/bot/server/control-store', () => ({
  readBotGuild: mocks.guild,
  queueBotAction: mocks.queue,
}));
import { getAdminRules, postAdminRules } from '../../../src/features/admin/server/rules-http';

const session = { user: { id: '100000000000000009', username: 'kenny', global_name: 'Kenny' } };
const book = { revision: 1, content: DEFAULT_RULE_BOOK, updatedAt: null, updatedBy: null, notice: null };
const post = (body: unknown) =>
  new Request('https://dashboard.test/api/v2/admin/rules', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.gate.mockResolvedValue({ session, sessionId: 'session-1', level: 'admin' });
  mocks.stepUp.mockResolvedValue(undefined);
  mocks.read.mockResolvedValue(book);
  mocks.history.mockResolvedValue([]);
  mocks.save.mockResolvedValue({ book: { ...book, revision: 2 }, version: { changes: ['Changed rule 1.1'] } });
  mocks.guild.mockResolvedValue({ panels: ['rules panel', 'FAQ panel'] });
  mocks.queue.mockResolvedValue({});
  mocks.audit.mockResolvedValue(undefined);
});

describe('admin rule book', () => {
  it('reads the rule book and its history for administrators', async () => {
    const response = await getAdminRules();
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true, book: { revision: 1 }, history: [] });
  });

  it('saves after the step-up with the display name, audits and asks the bot to rebuild its rules post', async () => {
    const response = await postAdminRules(
      post({ action: 'save', revision: 1, content: DEFAULT_RULE_BOOK, notice: { summary: '  New rule.  ' } }),
    );
    expect(response.status).toBe(200);
    expect(mocks.stepUp).toHaveBeenCalledWith(session, 'session-1');
    expect(mocks.save).toHaveBeenCalledWith(
      expect.objectContaining({
        expectedRevision: 1,
        actor: { id: session.user.id, name: 'Kenny' },
        notice: { summary: 'New rule.' },
      }),
    );
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'admin.rule_book_saved', data: { revision: 2, notice: true, changes: 1 } }),
    );
    expect(mocks.queue).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'refresh-panel', params: { label: 'rules panel' } }),
    );
    expect(await response.json()).toMatchObject({ refreshQueued: true });
  });

  it('leaves the refresh to the bot when it has not reported a rules post, or the queue is full', async () => {
    mocks.guild.mockResolvedValue({ panels: ['FAQ panel'] });
    let response = await postAdminRules(
      post({ action: 'save', revision: 1, content: DEFAULT_RULE_BOOK, notice: null }),
    );
    expect(await response.json()).toMatchObject({ refreshQueued: false });
    expect(mocks.queue).not.toHaveBeenCalled();
    mocks.guild.mockResolvedValue({ panels: ['rules panel'] });
    mocks.queue.mockRejectedValue(new AppError('Full', 429, 'TOO_MANY_JOBS', true));
    response = await postAdminRules(post({ action: 'save', revision: 1, content: DEFAULT_RULE_BOOK, notice: null }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ refreshQueued: false });
  });

  it('refuses invalid rule books and stops when the step-up refuses', async () => {
    const invalid = { ...DEFAULT_RULE_BOOK, sections: [] };
    await expect(
      postAdminRules(post({ action: 'save', revision: 1, content: invalid, notice: null })),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    mocks.stepUp.mockRejectedValue(new AppError('Verify', 403, 'STEP_UP_VERIFY_CODE', true));
    await expect(
      postAdminRules(post({ action: 'save', revision: 1, content: DEFAULT_RULE_BOOK, notice: null })),
    ).rejects.toMatchObject({ code: 'STEP_UP_VERIFY_CODE' });
    expect(mocks.save).not.toHaveBeenCalled();
  });
});
