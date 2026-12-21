import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TranslationSuggestion } from '../../../src/features/translations/model';

const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  rate: vi.fn(),
  admin: vi.fn(),
  gate: vi.fn(),
  stepUp: vi.fn(),
  audit: vi.fn(),
  read: vi.fn(),
  create: vi.fn(),
  decide: vi.fn(),
}));
vi.mock('../../../src/server/http', async (original) => {
  const { AppError } = await import('../../../src/lib/errors');
  return {
    ...(await original<typeof import('../../../src/server/http')>()),
    requireApiSession: async () => {
      const session = await mocks.session();
      if (!session) throw new AppError('Sign in.', 401, 'UNAUTHORIZED', true);
      return session;
    },
    assertSameOrigin: (request: Request) => {
      if (request.headers.get('origin') !== 'https://dashboard.test')
        throw new AppError('Cross-site request refused.', 403, 'FORBIDDEN_ORIGIN', true);
    },
  };
});
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.rate }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../../src/features/admin/server/authorization', () => ({
  isAdministrator: mocks.admin,
  requireAdminApi: mocks.gate,
}));
vi.mock('../../../src/features/admin/server/step-up', () => ({ requireStepUp: mocks.stepUp }));
vi.mock('../../../src/features/translations/server/store', () => ({
  readSuggestions: mocks.read,
  createSuggestion: mocks.create,
  decideSuggestion: mocks.decide,
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL' }) }));

import {
  SUGGESTION_LOCALES,
  buildSuggestionExport,
  searchPhrases,
  suggestionView,
} from '../../../src/features/translations/model';
import {
  getExport,
  getPhrases,
  getSuggestions,
  postReview,
  postSuggestion,
} from '../../../src/features/translations/server/http';
import { translatePhrase } from '../../../src/lib/i18n/phrases';

const MEMBER = { user: { id: '100000000000000001', username: 'member', global_name: 'Member One' } };
const ADMIN = { user: { id: '100000000000000009', username: 'kenny', global_name: 'Kenny' } };
const record = (patch: Partial<TranslationSuggestion> = {}): TranslationSuggestion => ({
  id: '00000000-0000-4000-8000-000000000001',
  locale: 'de',
  en: 'Audit log',
  current: 'Prüfprotokoll',
  suggestion: 'Auditprotokoll',
  note: null,
  owner: MEMBER.user.id,
  ownerName: 'Member One',
  status: 'pending',
  createdAt: '2027-06-01T10:00:00.000Z',
  decidedAt: null,
  decidedByName: null,
  revision: '00000000-0000-4000-8000-0000000000aa',
  ...patch,
});
const post = (url: string, body: unknown, origin = 'https://dashboard.test') =>
  new Request(`https://dashboard.test${url}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.session.mockResolvedValue(MEMBER);
  mocks.rate.mockResolvedValue({ allowed: true, retryAfter: 0 });
  mocks.admin.mockResolvedValue(false);
  mocks.gate.mockResolvedValue({ session: ADMIN, sessionId: 'session-1', level: 'admin' });
  mocks.stepUp.mockResolvedValue(undefined);
  mocks.read.mockResolvedValue([]);
  mocks.create.mockImplementation(async (input) => record({ ...input, note: input.note }));
});

describe('translation suggestion model (#218)', () => {
  it('offers every dashboard language except English', () => {
    expect(SUGGESTION_LOCALES).not.toContain('en');
    expect(SUGGESTION_LOCALES).toEqual(expect.arrayContaining(['de', 'fr', 'ja', 'zh-TW']));
  });

  it('searches English and translated text with every word, exact English first, then shorter', () => {
    const english = ['Audit log', 'Export the audit log', 'Bank', 'Audit log export settings'];
    const translate = (en: string) => (en === 'Bank' ? 'Banque' : en);
    expect(searchPhrases(english, translate, 'audit log').map((match) => match.en)).toEqual([
      'Audit log',
      'Export the audit log',
      'Audit log export settings',
    ]);
    expect(searchPhrases(english, translate, 'banque')).toEqual([{ en: 'Bank', current: 'Banque' }]);
    expect(searchPhrases(english, translate, 'audit', 1)).toHaveLength(1);
    expect(searchPhrases(english, translate, '   ')).toEqual([]);
  });

  it('never shows the suggester account id and marks the viewer’s own suggestions', () => {
    const view = suggestionView(record(), MEMBER.user.id);
    expect(view).not.toHaveProperty('owner');
    expect(view.mine).toBe(true);
    expect(suggestionView(record(), ADMIN.user.id).mine).toBe(false);
  });

  it('exports only accepted suggestions, oldest decision first, without names or ids of people', () => {
    const exported = buildSuggestionExport(
      [
        record({
          id: '00000000-0000-4000-8000-000000000002',
          status: 'accepted',
          decidedAt: '2027-06-03T00:00:00.000Z',
        }),
        record({
          id: '00000000-0000-4000-8000-000000000003',
          status: 'rejected',
          decidedAt: '2027-06-02T00:00:00.000Z',
        }),
        record({
          id: '00000000-0000-4000-8000-000000000004',
          status: 'accepted',
          decidedAt: '2027-06-02T00:00:00.000Z',
        }),
        record(),
      ],
      new Date('2027-06-05T00:00:00.000Z'),
    );
    expect(exported).toMatchObject({ format: 'arrakis-translation-suggestions', version: 1 });
    expect(exported.suggestions.map((entry) => entry.id)).toEqual([
      '00000000-0000-4000-8000-000000000004',
      '00000000-0000-4000-8000-000000000002',
    ]);
    expect(Object.keys(exported.suggestions[0]!).sort()).toEqual(['current', 'en', 'id', 'locale', 'suggestion']);
  });
});

describe('translation suggestion routes (#218)', () => {
  it('searches phrases for a signed-in member with the bundled translation', async () => {
    const response = await getPhrases(
      new Request('https://dashboard.test/api/v2/translations/phrases?q=Audit+log&locale=de'),
    );
    const body = await response.json();
    expect(body.phrases[0]).toEqual({ en: 'Audit log', current: translatePhrase('de', 'Audit log') });
    await expect(
      getPhrases(new Request('https://dashboard.test/api/v2/translations/phrases?q=a&locale=de')),
    ).rejects.toMatchObject({ statusCode: 400 });
    await expect(
      getPhrases(new Request('https://dashboard.test/api/v2/translations/phrases?q=Audit&locale=en')),
    ).rejects.toMatchObject({ statusCode: 400 });
    mocks.session.mockResolvedValueOnce(null);
    await expect(
      getPhrases(new Request('https://dashboard.test/api/v2/translations/phrases?q=Audit&locale=de')),
    ).rejects.toMatchObject({ statusCode: 401 });
  });

  it('takes the current translation from the server catalog, never from the request', async () => {
    const response = await postSuggestion(
      post('/api/v2/translations/suggestions', {
        locale: 'de',
        en: 'Audit log',
        suggestion: 'Auditprotokoll',
        note: ' typo ',
      }),
    );
    expect(response.status).toBe(201);
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        locale: 'de',
        en: 'Audit log',
        current: translatePhrase('de', 'Audit log'),
        note: 'typo',
        owner: MEMBER.user.id,
        ownerName: 'Member One',
      }),
    );
    const body = await response.json();
    expect(body.suggestion).not.toHaveProperty('owner');
  });

  it('refuses unknown text, unchanged wording, extra fields, other sites and members over the budget', async () => {
    const send = (body: unknown, origin?: string) =>
      postSuggestion(post('/api/v2/translations/suggestions', body, origin));
    await expect(send({ locale: 'de', en: 'Not a dashboard phrase at all', suggestion: 'x' })).rejects.toMatchObject({
      code: 'UNKNOWN_PHRASE',
    });
    await expect(
      send({ locale: 'de', en: 'Audit log', suggestion: translatePhrase('de', 'Audit log') }),
    ).rejects.toMatchObject({ code: 'SUGGESTION_UNCHANGED' });
    await expect(send({ locale: 'de', en: 'Audit log', suggestion: 'Neu', current: 'forged' })).rejects.toMatchObject({
      statusCode: 400,
    });
    await expect(send({ locale: 'de', en: 'Audit log', suggestion: 'Neu' }, 'https://evil.test')).rejects.toMatchObject(
      {
        statusCode: 403,
      },
    );
    mocks.rate.mockResolvedValueOnce({ allowed: false, retryAfter: 30 });
    await expect(send({ locale: 'de', en: 'Audit log', suggestion: 'Neu' })).rejects.toMatchObject({ statusCode: 429 });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('lists a member’s own suggestions and the review list only for administrators', async () => {
    mocks.read.mockResolvedValue([
      record(),
      record({ id: '00000000-0000-4000-8000-000000000005', owner: 'someone-else' }),
    ]);
    const member = await (await getSuggestions()).json();
    expect(member.mine).toHaveLength(1);
    expect(member.review).toBeNull();
    mocks.admin.mockResolvedValueOnce(true);
    const admin = await (await getSuggestions()).json();
    expect(admin.review).toHaveLength(2);
    expect(JSON.stringify(admin)).not.toContain('someone-else');
  });

  it('decides only after the administrator gate and step-up, and audits the decision', async () => {
    mocks.decide.mockResolvedValue(record({ status: 'accepted' }));
    const input = { id: record().id, revision: record().revision, decision: 'accept' };
    const response = await postReview(post('/api/v2/translations/review', input));
    expect(response.status).toBe(200);
    expect(mocks.stepUp).toHaveBeenCalledWith(ADMIN, 'session-1');
    expect(mocks.decide).toHaveBeenCalledWith({ ...input, reviewerName: 'Kenny' });
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'translations.suggestion_accept', actor: ADMIN.user.id }),
    );
    mocks.stepUp.mockRejectedValueOnce(new Error('step up'));
    await expect(postReview(post('/api/v2/translations/review', input))).rejects.toThrow('step up');
    expect(mocks.decide).toHaveBeenCalledTimes(1);
  });

  it('downloads the accepted suggestions as a file for administrators', async () => {
    mocks.read.mockResolvedValue([record({ status: 'accepted', decidedAt: '2027-06-02T00:00:00.000Z' })]);
    const response = await getExport(new Request('https://dashboard.test/api/v2/translations/export'));
    expect(response.headers.get('content-disposition')).toContain('translation-suggestions.json');
    const body = await response.json();
    expect(body.suggestions).toHaveLength(1);
    expect(JSON.stringify(body)).not.toContain(MEMBER.user.id);
    mocks.gate.mockRejectedValueOnce(Object.assign(new Error('forbidden'), { statusCode: 403 }));
    await expect(getExport(new Request('https://dashboard.test/api/v2/translations/export'))).rejects.toThrow(
      'forbidden',
    );
  });
});
