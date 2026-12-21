import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { InvalidReadingError, peekShared, readShared, type CachePolicy } from '../../../lib/cache/shared-cache';
import { createLogger } from '../../../lib/logger';
import { githubGet } from '../../../server/integrations/github';

/**
 * Bot release notes between dashboard releases. The bot repository's Dashboard Changelog Sync workflow merges each
 * new bot release's notes into `docs/changelog/bot.md` on this repository's `main`, but a running dashboard only
 * changes when it installs a dashboard release. So the dashboard also reads that one file from `main` on GitHub
 * (public, read-only, conditional requests) and serves it when it is at least as new as the bundled copy. Any failure
 * falls back to the bundled snapshot; `BOT_CHANGELOG_LIVE=false` turns the GitHub read off.
 *
 * Translations of those notes (#112) land on `main` in the same sync pull request (its CI fails until all twelve
 * languages are there), so `readLiveBotTranslation` reads `docs/changelog/translations/<language>/bot.md` from `main`
 * the same way. Translated bot notes then reach the Changelog page and `/api/v2/changelog?lang=` within minutes of the
 * English ones, without waiting for a dashboard release.
 */
export const LIVE_BOT_NOTES_REPOSITORY = 'RealXKenny/Arrakis-Control-Dashboard';
const PATH = `/repos/${LIVE_BOT_NOTES_REPOSITORY}/contents/docs/changelog/bot.md?ref=main`;
/** The marker `scripts/sync-dashboard-changelog.mjs` (bot repository) writes at the top of every snapshot. */
const GENERATED_MARKER = '<!-- Generated from the bot repository CHANGELOG.md; do not edit manually. -->';
const MAX_BYTES = 1_000_000;
const FRESH_MS = 5 * 60_000;
const DAY_MS = 86_400_000;
/** A first read never holds a page or the changelog API back for longer than this; the bundled copy is served. */
const WAIT_MS = 2_500;
const log = createLogger('CHANGELOG');

type Stored = { text: string; etag: string | null };

function validateStored(raw: unknown): Stored | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const { text, etag } = raw as Record<string, unknown>;
  if (typeof text !== 'string' || !text.includes(GENERATED_MARKER) || Buffer.byteLength(text) > MAX_BYTES)
    return undefined;
  if (etag === null) return { text, etag: null };
  if (typeof etag !== 'string' || etag.length > 200) return undefined;
  return { text, etag };
}

const policy: CachePolicy<Stored> = {
  name: 'bot-changelog',
  version: 1,
  freshMs: FRESH_MS,
  retainMs: 30 * DAY_MS,
  validate: validateStored,
  maxBytes: 2 * MAX_BYTES,
};

/** Translations are written by hand, so they carry no generated-file marker; otherwise the same bounds apply. */
function validateTranslation(raw: unknown): Stored | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const { text, etag } = raw as Record<string, unknown>;
  if (typeof text !== 'string' || Buffer.byteLength(text) > MAX_BYTES) return undefined;
  if (etag === null) return { text, etag: null };
  if (typeof etag !== 'string' || etag.length > 200) return undefined;
  return { text, etag };
}

const translationPolicy: CachePolicy<Stored> = {
  name: 'bot-changelog-translation',
  version: 1,
  freshMs: FRESH_MS,
  retainMs: 30 * DAY_MS,
  validate: validateTranslation,
  maxBytes: 2 * MAX_BYTES,
};
/** Only the fixed language folders are ever requested, so a caller can never steer the GitHub path. */
const TRANSLATION_LANGUAGE = /^[a-z]{2}(?:-[A-Z]{2})?$/;

/**
 * Decodes a GitHub contents API file reply. Exported for tests.
 * @param marker When true (the English snapshot), the text must carry the sync script's generated-file marker.
 */
export function decodeContents(data: unknown, marker = true): string {
  if (!data || typeof data !== 'object') throw new InvalidReadingError('Not a file');
  const { type, encoding, content, size } = data as Record<string, unknown>;
  if (type !== 'file' || encoding !== 'base64' || typeof content !== 'string')
    throw new InvalidReadingError('Not an inline base64 file');
  if (typeof size !== 'number' || size > MAX_BYTES) throw new InvalidReadingError('File too large');
  const text = Buffer.from(content.replace(/\s/g, ''), 'base64').toString('utf8');
  if (marker && !text.includes(GENERATED_MARKER)) throw new InvalidReadingError('Not a generated bot snapshot');
  return text;
}

/** One conditional contents read, answering a 304 with the stored copy. */
async function fetchFile(
  path: string,
  filePolicy: CachePolicy<Stored>,
  key: string[],
  marker: boolean,
): Promise<Stored> {
  const previous = (await peekShared(filePolicy, key))?.data;
  const page = await githubGet(path, {
    token: getServerEnv().ROADMAP_GITHUB_TOKEN,
    etag: previous?.etag ?? null,
    timeoutMs: 8_000,
  });
  if (!('data' in page)) {
    if (!previous) throw new InvalidReadingError('Unexpected 304 without a stored reading');
    return previous;
  }
  return {
    text: decodeContents(page.data, marker),
    etag: page.etag && page.etag.length <= 200 ? page.etag : null,
  };
}

/**
 * The bot snapshot on GitHub `main`, or null when the live read is off, unavailable or slower than a moment. Never
 * throws: the caller always has the bundled snapshot to serve.
 */
export async function readLiveBotNotes(): Promise<string | null> {
  return readLive(policy, [], () => fetchFile(PATH, policy, [], true));
}

/**
 * One language's translated bot notes on GitHub `main` (#112), or null on any failure, an unknown language, or when
 * the live read is off. A missing file is a failure too: the bundled translations are then served unchanged.
 * @param language A changelog language folder such as `de` or `pt-BR`.
 */
export async function readLiveBotTranslation(language: string): Promise<string | null> {
  if (!TRANSLATION_LANGUAGE.test(language)) return null;
  const path = `/repos/${LIVE_BOT_NOTES_REPOSITORY}/contents/docs/changelog/translations/${language}/bot.md?ref=main`;
  return readLive(translationPolicy, [language], () => fetchFile(path, translationPolicy, [language], false));
}

async function readLive(filePolicy: CachePolicy<Stored>, key: string[], fetch: () => Promise<Stored>) {
  try {
    if (getServerEnv().BOT_CHANGELOG_LIVE !== 'true') return null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), WAIT_MS);
    });
    const reading = readShared(filePolicy, key, fetch).then((value) => value.data.text);
    // The refresh keeps running after a timeout, so the next request finds the reading in the cache.
    reading.catch(() => undefined);
    try {
      return await Promise.race([reading, timeout]);
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    log.debug('Live bot release notes unavailable; serving the bundled snapshot', {
      reason: error instanceof Error ? error.name : 'unknown',
    });
    return null;
  }
}
