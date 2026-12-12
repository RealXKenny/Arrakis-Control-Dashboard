import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  CHANGELOG_LANGUAGES,
  changelogApi,
  readProjectReleases,
  readTranslatedReleases,
} from '../../../src/features/changelog/server/public-api';

afterEach(() => vi.restoreAllMocks());

/** A throwaway checkout with its own notes, so translation rules can be tested on known text. */
function notesCheckout(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(os.tmpdir(), 'changelog-'));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  vi.spyOn(process, 'cwd').mockReturnValue(root);
  return root;
}

describe('public changelog API', () => {
  it('serves a translation only while it lines up with the English notes', async () => {
    const english =
      '## [2.0.2] - 2026-12-02\n\n### Added\n\n- One\n- Two\n\n## [2.0.1] - 2026-12-01\n\n### Fixed\n\n- A fix\n';
    const root = notesCheckout({
      'docs/changelog/bot.md': english,
      'docs/changelog/dashboard.md': english,
      // 2.0.2 lost an item since it was translated; 2.0.1 matches; 9.9.9 isn't published.
      'docs/changelog/translations/de/bot.md':
        '## [2.0.2] - 2026-12-02\n\n### Neu\n\n- Eins\n\n## [2.0.1] - 2026-12-01\n\n### Behoben\n\n- Eine Korrektur\n\n## [9.9.9]\n\n### Neu\n\n- X\n',
    });
    try {
      const body = await (
        await changelogApi(new Request('https://example.test/api/v2/changelog?project=bot&lang=de'))
      ).json();
      expect(
        body.releases.map((release: { version: string; language: string }) => [release.version, release.language]),
      ).toEqual([
        ['2.0.2', 'en'],
        ['2.0.1', 'de'],
      ]);
      expect(body.releases[1].translatedSections).toEqual([{ title: 'Behoben', items: ['Eine Korrektur'] }]);
      expect(body.releases[1].sections).toEqual([{ title: 'Fixed', items: ['A fix'] }]);
      const french = await (
        await changelogApi(new Request('https://example.test/api/v2/changelog?project=dashboard&lang=fr'))
      ).json();
      expect(french.releases.every((release: { language: string }) => release.language === 'en')).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('separates projects and serves the published dashboard snapshot', async () => {
    const response = await changelogApi(
      new Request('https://example.test/api/v2/changelog/latest?project=dashboard'),
      true,
    );
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.schemaVersion).toBe(1);
    expect(body.releases).toHaveLength(1);
    // The bot posts the dashboard's Discord changelog from this snapshot, so it must carry the version being
    // released. 2.0.3 shipped without it and was never announced.
    const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
    expect(body.releases[0]).toMatchObject({ project: 'dashboard', id: `dashboard:${version}` });
    const titles = body.releases[0].sections.map((section: { title: string }) => section.title);
    expect(titles.length).toBeGreaterThan(0);
    for (const title of titles)
      expect(['New Features', 'Improvements', 'Fixes', 'Security', 'Upgrade Notes']).toContain(title);
  });

  it('orders bot versions and exposes the stable project identity', async () => {
    const response = await changelogApi(new Request('https://example.test/api/v2/changelog?project=bot'));
    const body = await response.json();
    expect(body.releases[0]).toMatchObject({ project: 'bot', id: 'bot:2.0.27', date: '2026-12-12' });
    expect((await readProjectReleases('bot')).length).toBeGreaterThan(1);
  });

  it('serves translated notes next to the English ones when a language is asked for', async () => {
    const plain = await (await changelogApi(new Request('https://example.test/api/v2/changelog?project=bot'))).json();
    expect(plain.releases[0]).not.toHaveProperty('language');
    for (const language of CHANGELOG_LANGUAGES) {
      const body = await (
        await changelogApi(new Request(`https://example.test/api/v2/changelog?project=bot&lang=${language}`))
      ).json();
      expect(body.releases.length).toBe(plain.releases.length);
      for (const release of body.releases) {
        expect([language, 'en']).toContain(release.language);
        expect(release.sections.length).toBeGreaterThan(0);
        if (release.language === language) expect(release.translatedSections.length).toBeGreaterThan(0);
        else expect(release).not.toHaveProperty('translatedSections');
      }
    }
    const english = await (
      await changelogApi(new Request('https://example.test/api/v2/changelog?project=bot&lang=en'))
    ).json();
    expect(english.releases[0]).not.toHaveProperty('translatedSections');
  });

  it('only translates versions the English notes publish', async () => {
    for (const project of ['bot', 'dashboard'] as const) {
      const versions = new Set((await readProjectReleases(project)).map((release) => release.version));
      for (const language of CHANGELOG_LANGUAGES) {
        for (const version of (await readTranslatedReleases(project, language)).keys())
          expect(versions).toContain(version);
      }
    }
  });

  it('rejects invalid, duplicate and unknown parameters', async () => {
    for (const query of [
      '?project=unknown',
      '?project=bot&project=dashboard',
      '?other=bot',
      '?lang=xx',
      '?lang=de&lang=fr',
    ]) {
      expect((await changelogApi(new Request(`https://example.test/api/v2/changelog${query}`))).status).toBe(400);
    }
    expect((await changelogApi(new Request('https://example.test/api/v2/changelog/latest'), true)).status).toBe(400);
  });
});
