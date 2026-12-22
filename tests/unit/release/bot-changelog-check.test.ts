import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  BOT_REPOSITORY,
  checkBotChangelog,
  compareVersions,
  fetchLatestBotTag,
  latestSnapshotVersion,
} from '../../../scripts/maintenance/check-bot-changelog.mjs';

const snapshot = (...versions: string[]) =>
  [
    '# Arrakis Control Bot release history',
    '',
    ...versions.flatMap((version) => [`## [${version}] - 2026-12-01`, '', '### Fixed', '', '- A fix', '']),
  ].join('\n');

describe('bot changelog snapshot check', () => {
  it('compares versions numerically', () => {
    expect(compareVersions('2.0.10', '2.0.9')).toBe(1);
    expect(compareVersions('2.0.9', '2.1.0')).toBe(-1);
    expect(compareVersions('2.0.25', '2.0.25')).toBe(0);
  });

  it('reads the highest dated version, whatever the order', () => {
    expect(latestSnapshotVersion(snapshot('2.0.9', '2.0.10', '2.0.2'))).toBe('2.0.10');
    expect(latestSnapshotVersion('# Nothing yet\n')).toBeUndefined();
  });

  it('passes when the snapshot carries the latest release', () => {
    expect(checkBotChangelog({ snapshot: snapshot('2.0.25', '2.0.24'), tag: 'v2.0.25' }).ok).toBe(true);
  });

  it('fails when the snapshot falls behind the bot', () => {
    const result = checkBotChangelog({ snapshot: snapshot('2.0.24'), tag: 'v2.0.25' });
    expect(result.ok).toBe(false);
    expect(result.message).toContain('stops at 2.0.24');
    expect(result.message).toContain('sync-dashboard-changelog.mjs');
  });

  it('fails on unpublished notes, empty snapshots and odd tags', () => {
    expect(checkBotChangelog({ snapshot: snapshot('2.0.26'), tag: 'v2.0.25' }).ok).toBe(false);
    // A release branch may carry only the bot notes that share its own version.
    const ahead = { snapshot: snapshot('2.0.26'), tag: 'v2.0.25' };
    expect(checkBotChangelog({ ...ahead, paired: '2.0.26' }).ok).toBe(true);
    expect(checkBotChangelog({ ...ahead, paired: '2.0.27' }).ok).toBe(false);
    expect(checkBotChangelog({ snapshot: '# Empty\n', tag: 'v2.0.25' }).ok).toBe(false);
    expect(checkBotChangelog({ snapshot: snapshot('2.0.25'), tag: 'v2.0.26-beta.1' }).ok).toBe(false);
  });

  it('reads the latest bot release from GitHub', async () => {
    const fetchImpl = vi.fn(async () => Response.json({ tag_name: 'v2.0.25' }));
    await expect(fetchLatestBotTag(fetchImpl as unknown as typeof fetch, 'token')).resolves.toBe('v2.0.25');
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`https://api.github.com/repos/${BOT_REPOSITORY}/releases/latest`);
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer token');
    const failing = vi.fn(async () => new Response('', { status: 404 }));
    await expect(fetchLatestBotTag(failing as unknown as typeof fetch, undefined)).rejects.toThrow('404');
  });

  it('keeps the committed snapshot well formed', () => {
    expect(latestSnapshotVersion(readFileSync('docs/changelog/bot.md', 'utf8'))).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
