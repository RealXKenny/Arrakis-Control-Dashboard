/**
 * Pure rules for `npm run translations:apply` (#218): read the export the `/translations` review page downloads and
 * write each accepted suggestion into the phrase catalog. German and French live as `[en, de, fr]` rows in
 * `src/lib/i18n/phrases.ts` and `page-phrases.ts`; every other language in `catalogs/<code>.json` under `phrases`.
 *
 * A suggestion is applied only while the catalog still holds the wording the member saw (`current`), so a translation
 * someone changed since then is never overwritten silently; it is reported as `stale` instead. Running the same file
 * twice changes nothing the second time (`already`). Nothing here touches the disk, so it is tested directly.
 */
import ts from 'typescript';

export const EXPORT_FORMAT = 'arrakis-translation-suggestions';
/** Languages kept in the TypeScript rows, and their column in `[en, de, fr]`. */
export const ROW_COLUMNS = { de: 1, fr: 2 };
export const CATALOG_LOCALES = ['es', 'it', 'ja', 'ko', 'pl', 'pt-BR', 'ru', 'tr', 'zh-CN', 'zh-TW'];
const LOCALES = [...Object.keys(ROW_COLUMNS), ...CATALOG_LOCALES];
const MAX_SUGGESTIONS = 500;

const isText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;

/**
 * Checks the downloaded file and returns its suggestions. Throws on anything else, so a wrong or hand-edited file
 * never half-applies.
 * @param {unknown} raw parsed JSON
 * @returns {Array<{ id: string, locale: string, en: string, current: string, suggestion: string }>}
 */
export function readExport(raw) {
  if (!raw || typeof raw !== 'object' || raw.format !== EXPORT_FORMAT || raw.version !== 1)
    throw new Error(`Not a translation suggestions export (expected format "${EXPORT_FORMAT}" version 1).`);
  if (!Array.isArray(raw.suggestions) || raw.suggestions.length > MAX_SUGGESTIONS)
    throw new Error('The export has no suggestion list or too many suggestions.');
  return raw.suggestions.map((entry, index) => {
    if (
      !entry ||
      typeof entry !== 'object' ||
      !isText(entry.id, 64) ||
      !LOCALES.includes(entry.locale) ||
      !isText(entry.en, 2000) ||
      !isText(entry.current, 2000) ||
      !isText(entry.suggestion, 600)
    )
      throw new Error(`Suggestion ${index + 1} is not valid.`);
    return {
      id: entry.id,
      locale: entry.locale,
      en: entry.en,
      current: entry.current,
      suggestion: entry.suggestion,
    };
  });
}

/** One suggestion's result: written, already there, catalog changed since (`stale`) or English text not found. */
function outcome(have, item) {
  if (have === item.suggestion) return 'already';
  if (have !== item.current) return 'stale';
  return 'applied';
}

/**
 * A string literal in the style Prettier keeps (single quotes unless the text has more single than double quotes),
 * so a later `prettier --write` leaves it as written.
 */
export function quote(text) {
  const singles = (text.match(/'/g) ?? []).length;
  const doubles = (text.match(/"/g) ?? []).length;
  const mark = singles > doubles ? '"' : "'";
  const body = text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
    .replace(new RegExp(mark, 'g'), `\\${mark}`);
  return `${mark}${body}${mark}`;
}

const isLiteral = (node) => ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);

/** Every `[en, de, fr]` row of a TypeScript row file, by English text (the catalog test keeps English texts unique). */
function rowsOf(source) {
  const file = ts.createSourceFile('rows.ts', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const rows = new Map();
  const visit = (node) => {
    if (ts.isArrayLiteralExpression(node) && node.elements.length === 3 && node.elements.every(isLiteral)) {
      const en = node.elements[0].text;
      if (!rows.has(en)) rows.set(en, node.elements);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { file, rows };
}

/** The English texts of a TypeScript row file. */
export const englishInRows = (source) => [...rowsOf(source).rows.keys()];

/**
 * Applies German or French suggestions to one TypeScript row file.
 * @param {string} source file text
 * @param {Array<{ id: string, locale: string, en: string, current: string, suggestion: string }>} items
 * @returns {{ source: string, results: Map<string, 'applied' | 'already' | 'stale'> }} results only for suggestions
 *   whose English text is a row in this file
 */
export function applyToRows(source, items) {
  const { file, rows } = rowsOf(source);
  const results = new Map();
  const edits = [];
  /** Later suggestions for the same text and language win, as they were accepted later (export is oldest first). */
  const written = new Map();
  for (const item of items) {
    const column = ROW_COLUMNS[item.locale];
    const row = column === undefined ? undefined : rows.get(item.en);
    if (!row) continue;
    const key = `${item.locale}\n${item.en}`;
    const have = written.get(key) ?? row[column].text;
    const result = outcome(have, item);
    results.set(item.id, result);
    if (result !== 'applied') continue;
    written.set(key, item.suggestion);
    edits.push({ node: row[column], text: quote(item.suggestion) });
  }
  // One edit per literal (the last), applied from the end so earlier positions stay valid.
  const last = new Map(edits.map((edit) => [edit.node.getStart(file), edit]));
  let next = source;
  for (const [start, edit] of [...last.entries()].sort((a, b) => b[0] - a[0]))
    next = next.slice(0, start) + edit.text + next.slice(edit.node.getEnd());
  return { source: next, results };
}

/**
 * Applies one language's suggestions to its JSON catalog. A phrase missing from the catalog shows in English, so its
 * `current` is the English text and the suggestion adds the phrase.
 * @param {{ phrases: Record<string, string> }} catalog parsed `catalogs/<code>.json` (not changed)
 * @param {Array<{ id: string, locale: string, en: string, current: string, suggestion: string }>} items
 * @param {Set<string>} english every English phrase the dashboard has, so unknown text is reported, not added
 */
export function applyToCatalog(catalog, items, english) {
  const phrases = { ...catalog.phrases };
  const results = new Map();
  for (const item of items) {
    if (!english.has(item.en)) {
      results.set(item.id, 'missing');
      continue;
    }
    const have = Object.hasOwn(phrases, item.en) ? phrases[item.en] : item.en;
    const result = outcome(have, item);
    results.set(item.id, result);
    if (result === 'applied') phrases[item.en] = item.suggestion;
  }
  return { catalog: { ...catalog, phrases }, results };
}

/** Catalog JSON as the repository keeps it: two-space indent, characters unescaped, trailing newline. */
export const catalogText = (catalog) => `${JSON.stringify(catalog, null, 2)}\n`;
