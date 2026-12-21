import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const env = vi.hoisted(() => ({
  LOG_LEVEL: 'FATAL',
  NODE_ENV: 'test',
  BOT_CHANGELOG_LIVE: 'true' as 'true' | 'false',
  ROADMAP_GITHUB_TOKEN: undefined as string | undefined,
}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => env }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));

import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';
import { readProjectReleases, readTranslatedReleases } from '../../../src/features/changelog/server/public-api';
import {
  decodeContents,
  readLiveBotNotes,
  readLiveBotTranslation,
} from '../../../src/features/changelog/server/live-bot-notes';

const MARKER = '<!-- Generated from the bot repository CHANGELOG.md; do not edit manually. -->';
const snapshot = (...versions: string[]) =>
  `# Arrakis Control Bot release history\n\n${MARKER}\n\n` +
  versions.map((version) => `## [${version}] - 2026-12-12\n\n### Added\n\n- Notes for ${version}\n`).join('\n');
const contents = (text: string) => ({
  type: 'file',
  encoding: 'base64',
  size: Buffer.byteLength(text),
  content: Buffer.from(text)
    .toString('base64')
    .replace(/(.{60})/g, '$1\n'),
});

let root: string;
function bundled(text: string) {
  root = mkdtempSync(path.join(os.tmpdir(), 'live-bot-notes-'));
  mkdirSync(path.join(root, 'docs/changelog'), { recursive: true });
  writeFileSync(path.join(root, 'docs/changelog/bot.md'), text);
  vi.spyOn(process, 'cwd').mockReturnValue(root);
}
function github(...replies: Array<Response | Error>) {
  const fetch = vi.fn(async () => {
    const reply = replies.shift();
    if (!reply || reply instanceof Error) throw reply ?? new Error('no reply');
    return reply;
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}
const ok = (body: unknown, etag = '"v1"') =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json', etag } });

beforeEach(() => {
  resetSharedCacheForTests();
  env.BOT_CHANGELOG_LIVE = 'true';
  env.ROADMAP_GITHUB_TOKEN = undefined;
  bundled(snapshot('2.0.28', '2.0.27'));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  rmSync(root, { recursive: true, force: true });
});

describe('live bot release notes', () => {
  it('serves notes merged to main once they are newer than the bundled snapshot', async () => {
    const fetch = github(ok(contents(snapshot('2.0.29', '2.0.28', '2.0.27'))));
    expect((await readProjectReleases('bot')).map((release) => release.version)).toEqual([
      '2.0.29',
      '2.0.28',
      '2.0.27',
    ]);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(
      'https://api.github.com/repos/RealXKenny/Arrakis-Control-Dashboard/contents/docs/changelog/bot.md?ref=main',
    );
    expect(init.redirect).toBe('error');
  });

  it('never rolls the history back to an older copy on GitHub', async () => {
    github(ok(contents(snapshot('2.0.27'))));
    expect((await readProjectReleases('bot'))[0].version).toBe('2.0.28');
  });

  it('falls back to the bundled snapshot when GitHub fails or answers something else', async () => {
    github(new Error('offline'));
    expect((await readProjectReleases('bot'))[0].version).toBe('2.0.28');

    resetSharedCacheForTests();
    github(ok(contents('## [9.9.9] - 2026-12-12\n\n### Added\n\n- Not a generated snapshot\n')));
    expect((await readProjectReleases('bot'))[0].version).toBe('2.0.28');

    resetSharedCacheForTests();
    github(
      ok(
        contents(
          `${MARKER}\n\n## [2.0.29] - 2026-12-12\n\n### Added\n\n- A\n\n## [2.0.29] - 2026-12-12\n\n### Added\n\n- B\n`,
        ),
      ),
    );
    expect((await readProjectReleases('bot'))[0].version).toBe('2.0.28');
  });

  it('reads nothing from GitHub when turned off, and never for dashboard notes', async () => {
    const fetch = github();
    env.BOT_CHANGELOG_LIVE = 'false';
    expect(await readLiveBotNotes()).toBeNull();
    env.BOT_CHANGELOG_LIVE = 'true';
    writeFileSync(path.join(root, 'docs/changelog/dashboard.md'), snapshot('2.0.36'));
    await readProjectReleases('dashboard');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('reuses the stored copy when GitHub reports no change, and sends the token when one is set', async () => {
    env.ROADMAP_GITHUB_TOKEN = 'github_pat_test_token_value_123';
    const text = snapshot('2.0.29', '2.0.28');
    const fetch = github(ok(contents(text)), new Response(null, { status: 304 }));
    expect(await readLiveBotNotes()).toBe(text);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + 6 * 60_000);
    try {
      await readLiveBotNotes();
      // A stale reading is served at once and refreshed in the background.
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    } finally {
      vi.useRealTimers();
    }
    const headers = (fetch.mock.calls[1] as unknown as [string, RequestInit])[1].headers as Record<string, string>;
    expect(headers['If-None-Match']).toBe('"v1"');
    expect(headers.Authorization).toBe('Bearer github_pat_test_token_value_123');
    expect(await readLiveBotNotes()).toBe(text);
  });

  it('accepts only inline base64 files of a bounded size', () => {
    const text = snapshot('2.0.29');
    expect(decodeContents(contents(text))).toBe(text);
    expect(() => decodeContents({ ...contents(text), type: 'dir' })).toThrow();
    expect(() => decodeContents({ ...contents(text), encoding: 'none' })).toThrow();
    expect(() => decodeContents({ ...contents(text), size: 2_000_000 })).toThrow();
    expect(() => decodeContents(null)).toThrow();
  });
});

describe('live bot release note translations (#112)', () => {
  const translation = (...versions: string[]) =>
    versions.map((version) => `## [${version}] - 2026-12-12\n\n### Neu\n\n- Hinweise zu ${version}\n`).join('\n');
  function bundledTranslation(text: string) {
    mkdirSync(path.join(root, 'docs/changelog/translations/de'), { recursive: true });
    writeFileSync(path.join(root, 'docs/changelog/translations/de/bot.md'), text);
  }

  it('reads the translation merged to main, which wins over the bundled copy for its versions', async () => {
    bundledTranslation(translation('2.0.28', '2.0.27').replace('Hinweise zu 2.0.28', 'Alt'));
    const fetch = github(ok(contents(translation('2.0.29', '2.0.28'))));
    const releases = await readTranslatedReleases('bot', 'de');
    expect([...releases.keys()]).toEqual(['2.0.29', '2.0.28', '2.0.27']);
    expect(releases.get('2.0.28')?.[0].items).toEqual(['Hinweise zu 2.0.28']);
    expect(releases.get('2.0.27')?.[0].items).toEqual(['Hinweise zu 2.0.27']);
    const [url] = fetch.mock.calls[0] as unknown as [string];
    expect(url).toBe(
      'https://api.github.com/repos/RealXKenny/Arrakis-Control-Dashboard/contents/docs/changelog/translations/de/bot.md?ref=main',
    );
  });

  it('keeps the bundled translation when GitHub fails or the live read is off', async () => {
    bundledTranslation(translation('2.0.28'));
    github(new Error('offline'));
    expect([...(await readTranslatedReleases('bot', 'de')).keys()]).toEqual(['2.0.28']);
    env.BOT_CHANGELOG_LIVE = 'false';
    const fetch = github();
    expect(await readLiveBotTranslation('de')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('never builds a GitHub path from anything but a language code', async () => {
    const fetch = github();
    expect(await readLiveBotTranslation('../../package.json')).toBeNull();
    expect(await readLiveBotTranslation('de/../x')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('accepts translations without the generated-file marker, but the English snapshot still needs it', () => {
    expect(decodeContents(contents('## [2.0.29] - 2026-12-12'), false)).toBe('## [2.0.29] - 2026-12-12');
    expect(() => decodeContents(contents('## [2.0.29] - 2026-12-12'))).toThrow();
  });

  it('never reads dashboard translations from GitHub', async () => {
    const fetch = github();
    await readTranslatedReleases('dashboard', 'de');
    expect(fetch).not.toHaveBeenCalled();
  });
});
