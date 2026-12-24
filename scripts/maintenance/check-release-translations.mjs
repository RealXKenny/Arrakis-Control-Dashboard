#!/usr/bin/env node
/**
 * Release note translation gate (#112, January 2027 roadmap).
 *
 * Every release's notes must be translated into all twelve non-English dashboard languages before it can ship, so the
 * Changelog page and the bot's Translate button never fall behind. A translation counts only when it lines up with
 * the English notes the way `/api/v2/changelog` and the Changelog page use it: the same sections in the same order,
 * with the same number of items in each (see `sameShape` in `src/features/changelog/server/public-api.ts`), and no
 * item is the English text copied over.
 *
 *   npm run changelog:translations:check                    # current dashboard version and newest bot notes
 *   node scripts/maintenance/check-release-translations.mjs dashboard 2.1.1
 *   node scripts/maintenance/check-release-translations.mjs bot
 *
 * What is checked:
 * - `dashboard`: the `package.json` version. Its English notes come from `CHANGELOG.md` (`## Patch Notes vX.Y.Z`,
 *   which the release workflow publishes) and, when it already lists that version, `docs/changelog/dashboard.md` must
 *   have the same shape. Each `docs/changelog/translations/<language>/dashboard.md` needs a matching `## [X.Y.Z]`.
 * - `bot`: the newest release in `docs/changelog/bot.md` (synced from the bot repository after each bot release) and
 *   each `docs/changelog/translations/<language>/bot.md`.
 *
 * `npm test` runs the same check (`tests/unit/release/release-translations.test.ts`), so a pull request that bumps the
 * dashboard version or syncs new bot notes cannot pass CI without translations, and the release workflow runs it again
 * before it tags a dashboard release. Exits 1 with one line per missing or misaligned language.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** Every dashboard language except English; keep in step with `LOCALES` in `src/lib/i18n/locales.ts`. */
export const TRANSLATION_LANGUAGES = ['de', 'es', 'fr', 'it', 'ja', 'ko', 'pl', 'pt-BR', 'ru', 'tr', 'zh-CN', 'zh-TW'];

const releaseHeading = /^## (?:Patch Notes v(\S+)|\[([^\]]+)](?: - (.+))?)$/;
const sectionHeading = /^### (.+)$/;

/**
 * Releases in a notes file, in file order, as `{ version, sections: [{ title, items }] }`. Mirrors `parseChangelog`
 * in `src/features/changelog/server/read.ts` (both heading forms; every line that starts with `- ` after trimming is an item, indented ones included).
 * @param {string} markdown
 */
export function parseNotes(markdown) {
  /** @type {{ version: string, sections: { title: string, items: string[] }[] }[]} */
  const releases = [];
  /** @type {(typeof releases)[number] | undefined} */
  let release;
  /** @type {{ title: string, items: string[] } | undefined} */
  let section;
  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = releaseHeading.exec(line);
    if (heading) {
      release = { version: heading[1] ?? heading[2], sections: [] };
      releases.push(release);
      section = undefined;
      continue;
    }
    if (!release) continue;
    const sectionMatch = sectionHeading.exec(line);
    if (sectionMatch) {
      section = { title: sectionMatch[1], items: [] };
      release.sections.push(section);
      continue;
    }
    if (section && line.startsWith('- ')) section.items.push(line.slice(2));
  }
  return releases;
}

/**
 * Item counts of the sections that have items, e.g. `[2, 1]`; the shape a translation must match.
 * @param {{ sections: { items: string[] }[] }} release
 */
export function shapeOf(release) {
  return release.sections.filter((section) => section.items.length).map((section) => section.items.length);
}

/** @param {number[]} shape */
function describe(shape) {
  return shape.length ? `${shape.length} sections with ${shape.join(', ')} items` : 'no items';
}

/**
 * Whether an item carries enough words to need translating; a list of command names alone reads the same everywhere.
 * @param {string} item
 */
function needsWords(item) {
  return (item.replace(/`[^`]*`|https?:\/\/\S+/g, '').match(/[A-Za-z]{2,}/g) ?? []).length >= 3;
}

/**
 * Items of a translated release that are still the English text.
 * @param {{ sections: { items: string[] }[] }} release
 * @param {Set<string>} english
 */
function englishCopies(release, english) {
  return release.sections.flatMap((section) => section.items).filter((item) => english.has(item) && needsWords(item));
}

/**
 * Problems with one release's translations, as readable lines (empty when every language lines up).
 * @param {{ project: 'dashboard' | 'bot', version: string, english: number[], items?: string[], read: (language: string) => string | null }} input
 *   `read` returns a language's notes file, or null when it does not exist.
 */
export function translationProblems({ project, version, english, items = [], read }) {
  const problems = [];
  const originals = new Set(items);
  for (const language of TRANSLATION_LANGUAGES) {
    const file = `docs/changelog/translations/${language}/${project}.md`;
    const source = read(language);
    if (source === null) {
      problems.push(`${language}: ${file} is missing; add it with a "## [${version}]" section.`);
      continue;
    }
    const release = parseNotes(source).find((entry) => entry.version === version);
    if (!release) {
      problems.push(`${language}: ${file} has no "## [${version}]" section.`);
      continue;
    }
    const shape = shapeOf(release);
    if (shape.join() !== english.join())
      problems.push(
        `${language}: ${file} [${version}] has ${describe(shape)}; the English notes have ${describe(english)}.`,
      );
    const copies = englishCopies(release, originals);
    if (copies.length)
      problems.push(`${language}: ${file} [${version}] leaves ${copies.length} items in English; translate them.`);
  }
  return problems;
}

/** @param {string} relative */
function readOptional(relative, base = root) {
  const file = resolve(base, relative);
  return existsSync(file) ? readFileSync(file, 'utf8') : null;
}

/**
 * Runs the gate for one project and returns `{ version, problems }`.
 * @param {'dashboard' | 'bot'} project
 * @param {string | undefined} [version] defaults to the dashboard's `package.json` version or the newest bot notes
 * @param {string} [base] repository root
 */
export function checkProject(project, version, base = root) {
  const problems = [];
  let english;
  /** @type {string[]} */
  let items;
  if (project === 'dashboard') {
    version ??= JSON.parse(readFileSync(resolve(base, 'package.json'), 'utf8')).version;
    const release = parseNotes(readFileSync(resolve(base, 'CHANGELOG.md'), 'utf8')).find(
      (entry) => entry.version === version,
    );
    if (!release)
      return { version, problems: [`CHANGELOG.md has no "## Patch Notes v${version}" section to translate.`] };
    english = shapeOf(release);
    items = release.sections.flatMap((section) => section.items);
    const snapshot = parseNotes(readOptional('docs/changelog/dashboard.md', base) ?? '').find(
      (entry) => entry.version === version,
    );
    if (snapshot && shapeOf(snapshot).join() !== english.join())
      problems.push(
        `docs/changelog/dashboard.md [${version}] has ${describe(shapeOf(snapshot))}; CHANGELOG.md has ${describe(english)}. Keep them the same.`,
      );
  } else {
    const releases = parseNotes(readFileSync(resolve(base, 'docs/changelog/bot.md'), 'utf8'));
    const release = version ? releases.find((entry) => entry.version === version) : releases[0];
    if (!release)
      return { version, problems: [`docs/changelog/bot.md has no "## [${version}]" section to translate.`] };
    version = release.version;
    english = shapeOf(release);
    items = release.sections.flatMap((section) => section.items);
  }
  if (!english.length)
    return { version, problems: [...problems, `The English ${project} ${version} notes have no items.`] };
  problems.push(
    ...translationProblems({
      project,
      version,
      english,
      items,
      read: (language) => readOptional(`docs/changelog/translations/${language}/${project}.md`, base),
    }),
  );
  return { version, problems };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [project, version] = process.argv.slice(2);
  if (project && project !== 'dashboard' && project !== 'bot') {
    console.error('Usage: check-release-translations.mjs [dashboard|bot] [version]');
    process.exit(2);
  }
  let failed = false;
  for (const name of project ? [project] : ['dashboard', 'bot']) {
    const result = checkProject(/** @type {'dashboard' | 'bot'} */ (name), version);
    if (result.problems.length) {
      failed = true;
      console.error(`${name} ${result.version ?? ''}: release notes are not fully translated:`);
      for (const line of result.problems) console.error(`  - ${line}`);
    } else console.log(`${name} ${result.version}: translated into all ${TRANSLATION_LANGUAGES.length} languages.`);
  }
  if (failed) {
    console.error('Translate the notes in docs/changelog/translations/<language>/ (see its README) before releasing.');
    process.exit(1);
  }
}
