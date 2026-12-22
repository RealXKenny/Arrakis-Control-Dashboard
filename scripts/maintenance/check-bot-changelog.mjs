#!/usr/bin/env node
/**
 * Checks that the bot release history snapshot (`docs/changelog/bot.md`) carries the bot's latest published
 * GitHub release. The bot's release announcements and Translate button read that snapshot through
 * `/api/v2/changelog`. After each bot release the bot repository's Dashboard Changelog Sync workflow opens a pull request
 * here with the new notes, and the snapshot falls behind until a person reviews and merges it.
 *
 *   npm run changelog:bot:check
 *
 * Fails when the snapshot is behind the latest stable bot release, or ahead of it (unpublished notes). One exception,
 * on pull requests only: a release branch may carry the notes of the bot release paired with it, the one with the
 * dashboard's own version. The scheduled run on `main` stays strict until the bot publishes that release.
 * Set GITHUB_TOKEN to raise GitHub's anonymous rate limit. To fix a stale snapshot, run the bot repository's
 * `node scripts/sync-dashboard-changelog.mjs <dashboard-worktree>`.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BOT_REPOSITORY = 'RealXKenny/Arrakis-Control-Bot';
const root = fileURLToPath(new URL('../../', import.meta.url));
const STABLE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/** @param {string} version */
function parts(version) {
  const match = STABLE.exec(version);
  if (!match) throw new Error(`Not a stable version: ${version}`);
  return match.slice(1, 4).map(Number);
}

/** @param {string} left @param {string} right */
export function compareVersions(left, right) {
  const a = parts(left);
  const b = parts(right);
  for (let index = 0; index < 3; index += 1) if (a[index] !== b[index]) return a[index] < b[index] ? -1 : 1;
  return 0;
}

/** Highest `## [x.y.z] - yyyy-mm-dd` version in a snapshot, or undefined when it has none. @param {string} markdown */
export function latestSnapshotVersion(markdown) {
  let latest;
  for (const [, version] of markdown.matchAll(/^## \[(\d+\.\d+\.\d+)\] - \d{4}-\d{2}-\d{2}$/gm))
    if (STABLE.test(version) && (latest === undefined || compareVersions(version, latest) > 0)) latest = version;
  return latest;
}

/** Version of a stable `vX.Y.Z` (or `X.Y.Z`) release tag, or undefined. @param {string} tag */
export function releaseTagVersion(tag) {
  const version = String(tag).replace(/^v/, '');
  return STABLE.test(version) ? version : undefined;
}

/**
 * @param {{ snapshot: string; tag: string; paired?: string }} input `paired` is the version allowed to be ahead.
 * @returns {{ ok: boolean; message: string }}
 */
export function checkBotChangelog({ snapshot, tag, paired }) {
  const released = releaseTagVersion(tag);
  if (!released)
    return { ok: false, message: `The latest bot release tag ${JSON.stringify(tag)} is not a stable version.` };
  const recorded = latestSnapshotVersion(snapshot);
  if (!recorded) return { ok: false, message: 'docs/changelog/bot.md has no dated bot releases.' };
  const order = compareVersions(recorded, released);
  if (order < 0)
    return {
      ok: false,
      message: `docs/changelog/bot.md stops at ${recorded}, but the bot released ${released}. Run the bot repository's scripts/sync-dashboard-changelog.mjs against this worktree.`,
    };
  if (order > 0 && recorded === paired)
    return {
      ok: true,
      message: `docs/changelog/bot.md carries ${recorded} ahead of its release (latest ${released}). Publish bot ${recorded} with this dashboard release.`,
    };
  if (order > 0)
    return {
      ok: false,
      message: `docs/changelog/bot.md lists ${recorded}, which the bot has not released yet (latest ${released}). Only copy published notes.`,
    };
  return { ok: true, message: `docs/changelog/bot.md matches the latest bot release ${released}.` };
}

/** @param {typeof fetch} fetchImpl @param {string | undefined} token */
export async function fetchLatestBotTag(fetchImpl = fetch, token = process.env.GITHUB_TOKEN) {
  const headers = { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetchImpl(`https://api.github.com/repos/${BOT_REPOSITORY}/releases/latest`, {
    headers,
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for the latest bot release.`);
  const body = await response.json();
  if (typeof body?.tag_name !== 'string') throw new Error('GitHub returned a release without a tag.');
  return body.tag_name;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const snapshot = readFileSync(resolve(root, 'docs/changelog/bot.md'), 'utf8');
  const paired =
    process.env.GITHUB_EVENT_NAME === 'pull_request'
      ? JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).version
      : undefined;
  const result = checkBotChangelog({ snapshot, tag: await fetchLatestBotTag(), paired });
  if (result.ok) console.log(result.message);
  else {
    console.error(`Bot changelog check failed: ${result.message}`);
    process.exitCode = 1;
  }
}
