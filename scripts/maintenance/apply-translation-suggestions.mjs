#!/usr/bin/env node
/**
 * `npm run translations:apply -- <export.json> [--dry-run]` (#218): writes the accepted suggestions downloaded from the
 * `/translations` review page into the phrase catalog, then formats the changed TypeScript files with Prettier. Commit
 * the result like any other change; the running dashboard never rewrites its own catalog. See
 * `docs/features/languages.md` and the rules in `translation-suggestions-rules.mjs`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';
import {
  CATALOG_LOCALES,
  ROW_COLUMNS,
  applyToCatalog,
  applyToRows,
  catalogText,
  englishInRows,
  readExport,
} from './translation-suggestions-rules.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ROW_FILES = ['src/lib/i18n/phrases.ts', 'src/lib/i18n/page-phrases.ts'];
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const input = args.find((arg) => !arg.startsWith('--'));
if (!input) {
  console.error('Usage: npm run translations:apply -- <translation-suggestions.json> [--dry-run]');
  process.exit(1);
}

let items;
try {
  items = readExport(JSON.parse(readFileSync(resolve(input), 'utf8')));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

const results = new Map();
const rowItems = items.filter((item) => Object.hasOwn(ROW_COLUMNS, item.locale));
for (const relative of ROW_FILES) {
  const path = resolve(root, relative);
  const before = readFileSync(path, 'utf8');
  const { source, results: found } = applyToRows(before, rowItems);
  for (const [id, result] of found) results.set(id, result);
  if (source !== before && !dryRun) {
    const options = (await prettier.resolveConfig(path)) ?? {};
    writeFileSync(path, await prettier.format(source, { ...options, filepath: path }));
  }
}
for (const item of rowItems) if (!results.has(item.id)) results.set(item.id, 'missing');

// The JSON catalogs translate the same English phrases as the TypeScript rows.
const english = new Set(ROW_FILES.flatMap((relative) => englishInRows(readFileSync(resolve(root, relative), 'utf8'))));
for (const locale of CATALOG_LOCALES) {
  const own = items.filter((item) => item.locale === locale);
  if (!own.length) continue;
  const path = resolve(root, `src/lib/i18n/catalogs/${locale}.json`);
  const before = readFileSync(path, 'utf8');
  const { catalog, results: found } = applyToCatalog(JSON.parse(before), own, english);
  for (const [id, result] of found) results.set(id, result);
  const after = catalogText(catalog);
  if (after !== before && !dryRun) writeFileSync(path, after);
}

const counts = { applied: 0, already: 0, stale: 0, missing: 0 };
for (const item of items) {
  const result = results.get(item.id) ?? 'missing';
  counts[result] += 1;
  if (result === 'stale')
    console.warn(`stale   ${item.locale} "${item.en}": the catalog changed since the suggestion; review it by hand.`);
  if (result === 'missing') console.warn(`missing ${item.locale} "${item.en}": no such English text in the catalog.`);
}
console.log(
  `${dryRun ? 'Dry run: ' : ''}${counts.applied} applied, ${counts.already} already in the catalog, ${counts.stale} stale, ${counts.missing} missing.`,
);
