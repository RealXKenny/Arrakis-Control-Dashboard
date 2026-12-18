import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { englishPhrases, translatePhrase } from '../../../lib/i18n/phrases';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { isAdministrator, requireAdminApi } from '../../admin/server/authorization';
import { readJson } from '../../admin/server/http';
import { requireStepUp } from '../../admin/server/step-up';
import {
  SUGGESTION_LOCALES,
  buildSuggestionExport,
  searchPhrases,
  suggestionDecisionSchema,
  suggestionInputSchema,
  suggestionView,
} from '../model';
import { createSuggestion, decideSuggestion, readSuggestions } from './store';

/**
 * `/api/v2/translations/*` (#218). Members search the page phrases of their language and suggest better wording;
 * administrators review on the same page. The English text must be a phrase the catalog really has, and the "current"
 * translation is always taken from the bundled catalog on the server, never from the request, so a suggestion shows
 * reviewers exactly what members saw. Suggester account ids never leave the server.
 */

function displayName(user: { id: string; username?: string; global_name?: string; guild_nickname?: string | null }) {
  return (user.guild_nickname || user.global_name || user.username || user.id).slice(0, 100);
}

async function limit(owner: string, kind: 'search' | 'read' | 'write', max: number) {
  const result = await checkRateLimit(`v2:translations:${kind}:${owner}`, { limit: max, windowMs: 60_000 });
  if (!result.allowed || result.storageUnavailable)
    throw new AppError(
      'Translation requests are temporarily limited.',
      result.storageUnavailable ? 503 : 429,
      'TRANSLATIONS_LIMITED',
      true,
    );
}

let phraseSet: Set<string> | null = null;
const knownPhrase = (en: string) => (phraseSet ??= new Set(englishPhrases())).has(en);

const searchSchema = z.object({ q: z.string().trim().min(2).max(100), locale: z.enum(SUGGESTION_LOCALES) });

/** `GET /api/v2/translations/phrases?q=&locale=`: up to 20 phrases with their current translation. */
export async function getPhrases(request: Request) {
  const session = await requireApiSession();
  await limit(session.user.id, 'search', 30);
  const url = new URL(request.url);
  const parsed = searchSchema.safeParse({ q: url.searchParams.get('q') ?? '', locale: url.searchParams.get('locale') });
  if (!parsed.success)
    throw new AppError('Type at least two letters and pick a language.', 400, 'INVALID_SEARCH', true);
  const { q, locale } = parsed.data;
  return json({ ok: true, phrases: searchPhrases(englishPhrases(), (en) => translatePhrase(locale, en), q) });
}

/** `GET /api/v2/translations/suggestions`: the member's own suggestions, plus every suggestion for administrators. */
export async function getSuggestions() {
  const session = await requireApiSession();
  await limit(session.user.id, 'read', 60);
  const [records, reviewer] = await Promise.all([readSuggestions(), isAdministrator(session)]);
  const owner = session.user.id;
  return json({
    ok: true,
    mine: records.filter((record) => record.owner === owner).map((record) => suggestionView(record, owner)),
    review: reviewer ? records.map((record) => suggestionView(record, owner)) : null,
  });
}

/** `POST /api/v2/translations/suggestions` `{ locale, en, suggestion, note? }`. Same origin, 10 a minute. */
export async function postSuggestion(request: Request) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  await limit(session.user.id, 'write', 10);
  const input = await readJson(request, suggestionInputSchema, 4096);
  if (!knownPhrase(input.en))
    throw new AppError('That text is not in the dashboard’s phrase list.', 400, 'UNKNOWN_PHRASE', true);
  const current = translatePhrase(input.locale, input.en);
  if (input.suggestion === current)
    throw new AppError('The suggestion is the same as the current translation.', 400, 'SUGGESTION_UNCHANGED', true);
  const record = await createSuggestion({
    locale: input.locale,
    en: input.en,
    current,
    suggestion: input.suggestion,
    note: input.note ?? null,
    owner: session.user.id,
    ownerName: displayName(session.user),
  });
  return json({ ok: true, suggestion: suggestionView(record, session.user.id) }, 201);
}

/** `POST /api/v2/translations/review` `{ id, revision, decision }`: administrators, after the step-up. */
export async function postReview(request: Request) {
  const { session, sessionId } = await requireAdminApi(request, 30);
  await requireStepUp(session, sessionId);
  const input = await readJson(request, suggestionDecisionSchema, 512);
  const next = await decideSuggestion({ ...input, reviewerName: displayName(session.user) });
  void recordAudit({
    event: `translations.suggestion_${input.decision}`,
    outcome: 'success',
    actor: session.user.id,
    data: { id: input.id, locale: next?.locale ?? null },
  });
  return json({ ok: true, suggestion: next ? suggestionView(next, session.user.id) : null });
}

/**
 * `GET /api/v2/translations/export`: the accepted suggestions as the JSON file `npm run translations:apply` reads.
 * Administrators only; holds no account ids or names.
 */
export async function getExport(request: Request) {
  await requireAdminApi(request, 30);
  const body = buildSuggestionExport(await readSuggestions(), new Date());
  return json(body, 200, { 'Content-Disposition': 'attachment; filename="translation-suggestions.json"' });
}
