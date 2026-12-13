import '../../../lib/assert-server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { json } from '../../../server/http';
import { parseChangelog } from './read';
import { readLiveBotNotes } from './live-bot-notes';
import type { ChangelogRelease, ChangelogSection } from '../schema';
import { LOCALES } from '../../../lib/i18n/locales';

export type Project = 'bot' | 'dashboard';
const MAX_RELEASES = 100;
const MAX_FILE_BYTES = 2_000_000;
const MAX_RESPONSE_BYTES = 1_000_000;
const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
/** Languages release notes can be translated into: every dashboard language except English. */
export const CHANGELOG_LANGUAGES = LOCALES.filter((locale) => locale !== 'en');
export type ChangelogLanguage = (typeof CHANGELOG_LANGUAGES)[number];

function isChangelogLanguage(value: string): value is ChangelogLanguage {
  return (CHANGELOG_LANGUAGES as readonly string[]).includes(value);
}

/** Releases in a snapshot, newest first; throws when the snapshot is malformed. */
function parseReleases(source: string): ChangelogRelease[] {
  if (Buffer.byteLength(source) > MAX_FILE_BYTES) throw new Error('Changelog snapshot is too large');
  const seen = new Set<string>();
  const releases = parseChangelog(source).filter((entry) => {
    if (!stableVersion.test(entry.version)) return false;
    if (seen.has(entry.version)) throw new Error('Duplicate changelog version');
    seen.add(entry.version);
    return entry.sections.some((section) => section.items.length);
  });
  releases.sort((a, b) => compareVersions(b.version, a.version));
  if (releases.length > MAX_RELEASES) throw new Error('Too many changelog releases');
  return releases;
}

function compareVersions(left: string, right: string): number {
  const a = left.split('.').map(BigInt);
  const b = right.split('.').map(BigInt);
  for (let index = 0; index < 3; index++) {
    if (a[index] !== b[index]) return a[index] > b[index] ? 1 : -1;
  }
  return 0;
}

// Curated snapshots avoid treating an unreleased root changelog as a published release.
export async function readProjectReleases(project: Project): Promise<ChangelogRelease[]> {
  const source = await fs.readFile(path.join(process.cwd(), 'docs/changelog', `${project}.md`));
  if (source.byteLength > MAX_FILE_BYTES) throw new Error('Changelog snapshot is too large');
  const bundled = parseReleases(source.toString('utf8'));
  if (project !== 'bot') return bundled;
  // Bot notes merged to main after this dashboard release was built (see live-bot-notes.ts). The live copy is used
  // only when it parses and is at least as new as the bundled one, so it can never roll the history back.
  const live = await readLiveBotNotes();
  if (live === null) return bundled;
  try {
    const releases = parseReleases(live);
    // Dev note: newer spice only; we don't trade this season's harvest for last week's.
    if (releases.length && (!bundled.length || compareVersions(releases[0].version, bundled[0].version) >= 0))
      return releases;
  } catch {
    // A malformed live copy is ignored; the bundled snapshot is always valid to serve.
  }
  return bundled;
}

/**
 * Translated release notes, by version: `docs/changelog/translations/<language>/<project>.md`, in the same format as
 * the English notes. A release without a translation (or a language without a file) is simply missing here.
 */
export async function readTranslatedReleases(
  project: Project,
  language: ChangelogLanguage,
): Promise<Map<string, ChangelogSection[]>> {
  const file = path.join(process.cwd(), 'docs/changelog/translations', language, `${project}.md`);
  const source = await fs.readFile(file).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  const translated = new Map<string, ChangelogSection[]>();
  if (!source) return translated;
  if (source.byteLength > MAX_FILE_BYTES) throw new Error('Translated changelog is too large');
  for (const release of parseChangelog(source.toString('utf8'))) {
    if (!stableVersion.test(release.version) || translated.has(release.version)) continue;
    const sections = release.sections.filter((section) => section.items.length);
    if (sections.length) translated.set(release.version, sections);
  }
  return translated;
}

function sameShape(translated: ChangelogSection[], english: ChangelogSection[]): boolean {
  const published = english.filter((section) => section.items.length);
  return (
    translated.length === published.length &&
    translated.every((section, index) => section.items.length === published[index].items.length)
  );
}

export async function changelogApi(request: Request, latest = false): Promise<Response> {
  const params = new URL(request.url).searchParams;
  if (
    [...params.keys()].some((key) => key !== 'project' && key !== 'lang') ||
    params.getAll('project').length > 1 ||
    params.getAll('lang').length > 1
  ) {
    return json({ ok: false, error: 'Invalid query parameters' }, 400);
  }
  const project = params.get('project');
  if ((project !== null && project !== 'bot' && project !== 'dashboard') || (latest && project === null)) {
    return json({ ok: false, error: 'project must be bot or dashboard' }, 400);
  }
  const lang = params.get('lang');
  if (lang !== null && lang !== 'en' && !isChangelogLanguage(lang)) {
    return json({ ok: false, error: 'lang must be a supported language' }, 400);
  }
  const language = lang !== null && isChangelogLanguage(lang) ? lang : null;
  const projects: Project[] = project ? [project as Project] : ['bot', 'dashboard'];
  const releases = (
    await Promise.all(
      projects.map(async (name) => {
        const translations = language ? await readTranslatedReleases(name, language) : null;
        return (await readProjectReleases(name)).slice(0, latest ? 1 : MAX_RELEASES).map((release) => {
          // A translation that no longer lines up with the English notes (an item was added or removed since) is
          // left out, so members never read a translation that misses part of the release.
          const candidate = translations?.get(release.version);
          const translated = candidate && sameShape(candidate, release.sections) ? candidate : undefined;
          const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(release.date) ? new Date(release.date) : null;
          return {
            project: name,
            id: `${name}:${release.version}`,
            version: release.version,
            title: `Arrakis Control ${name === 'bot' ? 'Bot' : 'Dashboard'} v${release.version}`,
            date:
              parsedDate &&
              !Number.isNaN(parsedDate.getTime()) &&
              parsedDate.toISOString().slice(0, 10) === release.date
                ? release.date
                : null,
            sections: release.sections,
            // With `lang`, each release says which language its notes are in: the asked language when the release
            // has a translation (`translatedSections`), English otherwise. Without `lang` the response is unchanged.
            ...(language ? (translated ? { language, translatedSections: translated } : { language: 'en' }) : {}),
          };
        });
      }),
    )
  ).flat();
  const payload = { schemaVersion: 1, generatedAt: new Date().toISOString(), releases };
  if (Buffer.byteLength(JSON.stringify(payload)) > MAX_RESPONSE_BYTES)
    throw new Error('Changelog response is too large');
  return json(payload, 200, { 'Cache-Control': 'public, max-age=300' });
}
