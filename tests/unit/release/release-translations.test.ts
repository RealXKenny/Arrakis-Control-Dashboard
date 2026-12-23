import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  TRANSLATION_LANGUAGES,
  checkProject,
  parseNotes,
  shapeOf,
  translationProblems,
} from '../../../scripts/maintenance/check-release-translations.mjs';
import { CHANGELOG_LANGUAGES, localizeReleases } from '../../../src/features/changelog/server/public-api';
import type { ChangelogRelease } from '../../../src/features/changelog/schema';

/** The published notes of one release, ready for the translation check. */
function published(project: 'dashboard' | 'bot', version: string) {
  const release = parseNotes(readFileSync(`docs/changelog/${project}.md`, 'utf8')).find(
    (entry) => entry.version === version,
  )!;
  return {
    project,
    version,
    english: shapeOf(release),
    items: release.sections.flatMap((section) => section.items),
    read: (language: string) => readFileSync(`docs/changelog/translations/${language}/${project}.md`, 'utf8'),
  };
}

/**
 * Release note translations (#112). The repository checks are the release gate: a dashboard version bump or a bot
 * notes sync cannot pass `npm test` until all twelve languages carry the new notes.
 */
describe('release note translations', () => {
  it('covers every dashboard language except English', () => {
    expect([...TRANSLATION_LANGUAGES].sort()).toEqual([...CHANGELOG_LANGUAGES].sort());
  });

  it('has the current dashboard release translated into every language', () => {
    const result = checkProject('dashboard');
    expect(result.problems).toEqual([]);
  });

  it('has the newest synced bot release translated into every language', () => {
    const result = checkProject('bot');
    expect(result.problems).toEqual([]);
  });

  it('reads both heading forms and counts every bullet, like the Changelog page', () => {
    const releases = parseNotes(
      [
        '## Patch Notes v2.1.0',
        '### Improvements',
        '- One',
        '  - an indented bullet counts too',
        '- Two',
        '### Upgrade Notes',
        '- Three',
        '## [2.0.9] - 2026-12-01',
        '### Fixed',
        '- Four',
      ].join('\n'),
    );
    expect(releases.map((release) => release.version)).toEqual(['2.1.0', '2.0.9']);
    expect(shapeOf(releases[0])).toEqual([3, 1]);
    expect(shapeOf({ sections: [{ title: 'Empty', items: [] }] })).toEqual([]);
  });

  it('names each missing, absent or misaligned language', () => {
    const files: Record<string, string | null> = Object.fromEntries(
      TRANSLATION_LANGUAGES.map((language) => [
        language,
        '## [2.2.0] - 2027-01-05\n### A\n- one\n- two\n### B\n- three\n',
      ]),
    );
    files.de = null;
    files.fr = '## [2.1.0] - 2026-12-15\n### A\n- one\n';
    files.ja = '## [2.2.0] - 2027-01-05\n### A\n- one\n### B\n- two\n- three\n';
    const problems = translationProblems({
      project: 'dashboard',
      version: '2.2.0',
      english: [2, 1],
      read: (language: string) => files[language] ?? null,
    });
    expect(problems).toEqual([
      'de: docs/changelog/translations/de/dashboard.md is missing; add it with a "## [2.2.0]" section.',
      'fr: docs/changelog/translations/fr/dashboard.md has no "## [2.2.0]" section.',
      'ja: docs/changelog/translations/ja/dashboard.md [2.2.0] has 2 sections with 1, 2 items; the English notes have 2 sections with 2, 1 items.',
    ]);
  });

  it('keeps every past release translated too, not only the newest', () => {
    for (const project of ['dashboard', 'bot'] as const) {
      const source = project === 'bot' ? 'docs/changelog/bot.md' : 'docs/changelog/dashboard.md';
      for (const { version } of parseNotes(readFileSync(source, 'utf8')).filter((entry) => shapeOf(entry).length))
        expect({ project, version, problems: translationProblems(published(project, version)) }).toEqual({
          project,
          version,
          problems: [],
        });
    }
  });

  it('refuses English text copied into a translation, but not a line of command names', () => {
    const notes = '## [2.2.0]\n### A\n- The map loads faster now\n- `/trivia`, `/maintenance` and `/spotlight`.\n';
    const problems = translationProblems({
      project: 'bot',
      version: '2.2.0',
      english: [2],
      items: parseNotes(notes)[0].sections[0].items,
      read: () => notes,
    });
    expect(problems).toHaveLength(TRANSLATION_LANGUAGES.length);
    expect(problems[0]).toBe(
      'de: docs/changelog/translations/de/bot.md [2.2.0] leaves 1 items in English; translate them.',
    );
  });
});

describe('Changelog page in the reader language', () => {
  const english: ChangelogRelease[] = [
    {
      version: '2.1.0',
      date: '',
      sections: [
        { title: 'Improvements', items: ['English one', 'English two'] },
        { title: 'Empty', items: [] },
        { title: 'Upgrade Notes', items: ['English three'] },
      ],
    },
    { version: '9.9.9', date: '', sections: [{ title: 'Fixes', items: ['Not translated'] }] },
  ];

  it('swaps in translated items and labels, keeping English titles as keys', async () => {
    const [translated, untranslated] = await localizeReleases('dashboard', english, 'de');
    expect(translated.language).toBe('de');
    expect(translated.sections.map((section) => section.title)).toEqual(['Improvements', 'Empty', 'Upgrade Notes']);
    expect(translated.sections.map((section) => section.label)).toEqual([
      'Verbesserungen',
      undefined,
      'Hinweise zum Upgrade',
    ]);
    expect(translated.sections[0].items[0]).toMatch(/^\*\*Live-Chat sagt/);
    expect(translated.sections[2].items).toHaveLength(1);
    expect(untranslated).toEqual({ ...english[1], language: 'en' });
  });

  it('keeps a release in English when its translation no longer lines up', async () => {
    const changed = [{ ...english[0], sections: [{ title: 'Improvements', items: ['Only one now'] }] }];
    const [release] = await localizeReleases('dashboard', changed, 'fr');
    expect(release.language).toBe('en');
    expect(release.sections).toEqual(changed[0].sections);
  });

  it('leaves English readers and unknown languages untouched', async () => {
    expect(await localizeReleases('dashboard', english, 'en')).toBe(english);
    expect(await localizeReleases('dashboard', english, 'xx')).toBe(english);
  });
});
