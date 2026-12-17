import { randomUUID } from 'node:crypto';
import { beforeEach, expect, it, vi } from 'vitest';
import { AppError } from '../../src/lib/errors';
import { DEFAULT_CASE_TEMPLATES } from '../../src/features/moderation/templates';

/* #172: who reads and who saves case templates, and the template id on a decision. */
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  moderator: vi.fn(),
  admin: vi.fn(),
  stepUp: vi.fn(),
  read: vi.fn(),
  save: vi.fn(),
  cases: vi.fn(),
  mutate: vi.fn(),
  limit: vi.fn(),
  audit: vi.fn(),
}));
vi.mock('../../src/features/auth/server/session', () => ({ currentSession: mocks.session }));
vi.mock('../../src/features/moderation/server/authorization', () => ({ isModerator: mocks.moderator }));
vi.mock('../../src/features/admin/server/authorization', () => ({ requireAdminApi: mocks.admin }));
vi.mock('../../src/features/admin/server/step-up', () => ({ requireStepUp: mocks.stepUp }));
vi.mock('../../src/features/moderation/server/templates-store', () => ({
  readCaseTemplates: mocks.read,
  saveCaseTemplates: mocks.save,
}));
vi.mock('../../src/features/moderation/server/cases-store', () => ({
  readModerationCases: mocks.cases,
  readReporterCases: vi.fn(),
  createPlayerReport: vi.fn(),
  mutateModerationCase: mocks.mutate,
}));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.limit }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', APP_URL: 'https://dashboard.test' }),
}));

import { GET, POST } from '../../src/app/api/v2/moderation/templates/route';
import { POST as ACTION } from '../../src/app/api/v2/moderation/cases/[caseId]/route';

const session = {
  user: { id: '300000000000000001', username: 'Admin' },
  guildId: 'guild',
  roleIds: [],
  authenticatedAt: Date.now(),
  expiresAt: Date.now() + 60000,
};
const set = { revision: 0, templates: [...DEFAULT_CASE_TEMPLATES], updatedAt: null, updatedByName: null };
const post = (body: unknown) =>
  new Request('https://dashboard.test/api/v2/moderation/templates', {
    method: 'POST',
    headers: { Origin: 'https://dashboard.test', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.session.mockResolvedValue(session);
  mocks.moderator.mockResolvedValue(true);
  mocks.admin.mockResolvedValue({ session, sessionId: 's', level: 'admin' });
  mocks.stepUp.mockResolvedValue(undefined);
  mocks.limit.mockResolvedValue({ allowed: true, storageUnavailable: false });
  mocks.read.mockResolvedValue(set);
  mocks.save.mockImplementation(async ({ templates }) => ({ ...set, revision: 1, templates }));
});

it('lets every moderator read the templates and nobody else', async () => {
  const response = await GET(new Request('https://dashboard.test/api/v2/moderation/templates'));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ ok: true, revision: 0, templates: set.templates });
  mocks.moderator.mockResolvedValue(false);
  expect((await GET(new Request('https://dashboard.test/api/v2/moderation/templates'))).status).toBe(403);
});

it('saves only for administrators, after the step-up, and audits the save', async () => {
  const templates = [{ ...DEFAULT_CASE_TEMPLATES[0], title: 'Chat spam' }];
  const response = await POST(post({ action: 'save', revision: 0, templates }));
  expect(response.status).toBe(200);
  expect(mocks.admin).toHaveBeenCalledWith(expect.any(Request), 20);
  expect(mocks.stepUp).toHaveBeenCalledWith(session, 's');
  expect(mocks.save).toHaveBeenCalledWith(
    expect.objectContaining({ templates, expectedRevision: 0, actor: { id: session.user.id, name: 'Admin' } }),
  );
  expect(mocks.audit).toHaveBeenCalledWith(
    expect.objectContaining({ event: 'moderation.templates_saved', data: { revision: 1, count: 1 } }),
  );

  vi.clearAllMocks();
  mocks.admin.mockRejectedValue(new AppError('Administrator required', 403, 'ADMIN_REQUIRED', true));
  expect((await POST(post({ action: 'save', revision: 0, templates }))).status).toBe(403);
  expect(mocks.save).not.toHaveBeenCalled();
});

it('saves nothing without the step-up or with an invalid list', async () => {
  mocks.stepUp.mockRejectedValue(new AppError('Verify', 403, 'STEP_UP_VERIFY_CODE', true));
  expect((await POST(post({ action: 'save', revision: 0, templates: [] }))).status).toBe(403);
  mocks.stepUp.mockResolvedValue(undefined);
  const spam = DEFAULT_CASE_TEMPLATES[0];
  for (const templates of [[spam, spam], [{ ...spam, message: '' }], [{ ...spam, id: 'Bad Id' }]])
    expect((await POST(post({ action: 'save', revision: 0, templates }))).status).toBe(400);
  expect(mocks.save).not.toHaveBeenCalled();
  expect(mocks.audit).not.toHaveBeenCalled();
});

it('records which template a decision started from in the audit trail', async () => {
  const caseId = randomUUID();
  mocks.mutate.mockImplementation(async () => ({
    id: caseId,
    type: 'player-report',
    reporterOwner: 'r',
    reporterName: 'Reporter',
    subjectName: 'Subject',
    summary: 'A summary that is long enough',
    evidence: 'Evidence that is long enough',
    sourceId: null,
    status: 'resolved',
    assigneeOwner: session.user.id,
    assigneeName: 'Admin',
    decision: 'confirmed',
    decisionReason: 'Rule: ... long enough',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    closedAt: null,
    revision: randomUUID(),
    history: [],
  }));
  const response = await ACTION(
    new Request('https://dashboard.test', {
      method: 'POST',
      headers: { Origin: 'https://dashboard.test', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'decide',
        revision: randomUUID(),
        decision: 'confirmed',
        reason: 'Rule: spam. Edited by the moderator.',
        template: 'spam',
      }),
    }),
    { params: Promise.resolve({ caseId }) },
  );
  expect(response.status).toBe(200);
  expect(mocks.audit).toHaveBeenCalledWith(
    expect.objectContaining({ event: 'moderation.case_decide', data: expect.objectContaining({ template: 'spam' }) }),
  );
});
