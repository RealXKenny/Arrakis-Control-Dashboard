import { z } from 'zod';
import { LOCALES, type Locale } from '../../lib/i18n/locales';

/**
 * Translation suggestions (#218). A member reading the dashboard in another language suggests better wording for one
 * page phrase; an administrator accepts or rejects it. Accepted suggestions are exported as a JSON file and applied
 * to the phrase catalog by `npm run translations:apply`, so they ship in the next release like any other change: the
 * running dashboard never rewrites its own catalog.
 *
 * Every suggestion keeps the English text and the translation the member saw, so reviewers judge it against what was
 * on the page and a later catalog change is visible (`current` no longer matching the catalog).
 */

/** Languages that can take suggestions: every dashboard language except English, the source. */
export const SUGGESTION_LOCALES = LOCALES.filter((locale): locale is Exclude<Locale, 'en'> => locale !== 'en');
export type SuggestionLocale = (typeof SUGGESTION_LOCALES)[number];

/** Suggestions kept in all (pending and decided). */
export const SUGGESTION_LIMIT = 500;
/** Pending suggestions one member may have at a time. */
export const SUGGESTION_PENDING_PER_MEMBER = 20;
/** Days a rejected suggestion is kept; pending and accepted ones are kept until they are decided or applied. */
export const SUGGESTION_REJECTED_DAYS = 30;
/** Phrases returned by one search. */
export const PHRASE_SEARCH_LIMIT = 20;
export const SUGGESTION_MAX_LENGTH = 600;
export const SUGGESTION_NOTE_MAX_LENGTH = 300;

export const suggestionStatusSchema = z.enum(['pending', 'accepted', 'rejected']);
export type SuggestionStatus = z.infer<typeof suggestionStatusSchema>;

const ownerSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/);
const textSchema = (max: number) => z.string().trim().min(1).max(max);

export const translationSuggestionSchema = z
  .object({
    id: z.uuid(),
    locale: z.enum(SUGGESTION_LOCALES),
    /** The English phrase, exactly as the catalog keys it. */
    en: textSchema(2000),
    /** The translation the member saw; equal to `en` when the phrase had no translation yet. */
    current: textSchema(2000),
    suggestion: textSchema(SUGGESTION_MAX_LENGTH),
    note: z.string().trim().max(SUGGESTION_NOTE_MAX_LENGTH).nullable(),
    owner: ownerSchema,
    ownerName: textSchema(100),
    status: suggestionStatusSchema,
    createdAt: z.iso.datetime(),
    decidedAt: z.iso.datetime().nullable(),
    decidedByName: textSchema(100).nullable(),
    revision: z.uuid(),
  })
  .strict();
export type TranslationSuggestion = z.infer<typeof translationSuggestionSchema>;

/** What a member or reviewer sees: never the suggester's account id. */
export type SuggestionView = Omit<TranslationSuggestion, 'owner'> & { mine: boolean };

export function suggestionView(record: TranslationSuggestion, viewer: string): SuggestionView {
  const { owner, ...rest } = record;
  return { ...rest, mine: owner === viewer };
}

export const suggestionInputSchema = z
  .object({
    locale: z.enum(SUGGESTION_LOCALES),
    en: textSchema(2000),
    suggestion: textSchema(SUGGESTION_MAX_LENGTH),
    note: z.string().trim().max(SUGGESTION_NOTE_MAX_LENGTH).optional(),
  })
  .strict();

export const suggestionDecisionSchema = z
  .object({
    id: z.uuid(),
    revision: z.uuid(),
    /** `remove` clears a decided suggestion, for example accepted ones once they shipped. */
    decision: z.enum(['accept', 'reject', 'remove']),
  })
  .strict();

/** One phrase as the search shows it: the English text and its current translation (null when untranslated). */
export interface PhraseMatch {
  en: string;
  current: string | null;
}

/**
 * Phrases whose English or translated text contains every word of the query (case-insensitive), exact English
 * matches first, then shorter phrases. Pure, so it runs on the server over the bundled catalog.
 */
export function searchPhrases(
  english: readonly string[],
  translate: (en: string) => string,
  query: string,
  limit: number = PHRASE_SEARCH_LIMIT,
): PhraseMatch[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  if (!words.length) return [];
  const needle = query.trim().toLowerCase();
  const found: PhraseMatch[] = [];
  for (const en of english) {
    const translated = translate(en);
    const haystack = `${en}\n${translated}`.toLowerCase();
    if (words.every((word) => haystack.includes(word)))
      found.push({ en, current: translated === en ? null : translated });
  }
  return found
    .sort(
      (a, b) =>
        Number(b.en.toLowerCase() === needle) - Number(a.en.toLowerCase() === needle) ||
        a.en.length - b.en.length ||
        a.en.localeCompare(b.en),
    )
    .slice(0, limit);
}

/** The export file `npm run translations:apply` reads: accepted suggestions only, oldest first. */
export interface SuggestionExport {
  format: 'arrakis-translation-suggestions';
  version: 1;
  exportedAt: string;
  suggestions: Array<Pick<TranslationSuggestion, 'id' | 'locale' | 'en' | 'current' | 'suggestion'>>;
}

export function buildSuggestionExport(records: readonly TranslationSuggestion[], now: Date): SuggestionExport {
  return {
    format: 'arrakis-translation-suggestions',
    version: 1,
    exportedAt: now.toISOString(),
    suggestions: records
      .filter((record) => record.status === 'accepted')
      .sort((a, b) => (a.decidedAt ?? '').localeCompare(b.decidedAt ?? '') || a.id.localeCompare(b.id))
      .map(({ id, locale, en, current, suggestion }) => ({ id, locale, en, current, suggestion })),
  };
}
