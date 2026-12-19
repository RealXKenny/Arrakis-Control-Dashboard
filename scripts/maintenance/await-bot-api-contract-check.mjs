#!/usr/bin/env node
/**
 * Waits for the bot repository's own "Bot API Contract / Bot clients" check on one bot commit and passes or fails
 * with it.
 *
 * Why this exists: when a dashboard pull request changes `tests/fixtures/bot-api/`, the bot half of that change sits
 * in an open bot pull request until both release together. The Bot API Contract workflow used to check out that bot
 * pull request's head commit and run the bot's contract test here. Checking out a commit picked at run time from
 * another pull request is what GitHub code scanning reports as "Checkout of untrusted code" (alert 41), so commit
 * eb422cf on `main` removed that checkout and every pull request run tested the bot's `main` instead, which fails for
 * every coordinated contract change until the bot release merges.
 *
 * Instead of running the bot's code, this reads the result of the identical test that the bot repository already ran
 * on that commit. `pick-bot-api-contract-ref.mjs` only picks a bot pull request whose `tests/fixtures/bot-api/` is
 * byte-identical to this repository's, and the bot workflow's "Bot clients" job runs
 * `tests/infrastructure/http/dashboard/botApiContract.test.ts` against exactly those examples, so its result is the
 * result this workflow would compute. No code from the bot repository is checked out or executed here.
 *
 *   BOT_SHA=<40-hex commit> node scripts/maintenance/await-bot-api-contract-check.mjs
 *
 * Exit code 0 when the check succeeded, 1 when it failed, was cancelled, never appeared, or the wait timed out.
 * Set GITHUB_TOKEN to raise GitHub's anonymous rate limit (the bot repository is public).
 */
import { resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { OTHER_REPOSITORY, getJson } from './check-updater-sync.mjs';

const API = 'https://api.github.com';

/** Name of the bot repository's job that runs its dashboard-client contract test (bot `.github/workflows/bot-api-contract.yml`). */
export const BOT_CHECK_NAME = 'Bot API Contract / Bot clients';

/** Conclusions that count as a pass. `skipped` and `neutral` are not: the test did not run. */
const PASSING = new Set(['success']);

/**
 * Polls the bot commit's check runs until the contract check completes or the deadline passes.
 *
 * Only the latest run of the check is read (GitHub's default `filter=latest`), so a re-run after a flaky failure
 * replaces the earlier result.
 *
 * @param {{
 *   sha: string;
 *   repository?: string;
 *   fetchImpl?: typeof globalThis.fetch;
 *   token?: string;
 *   timeoutMs?: number;
 *   intervalMs?: number;
 *   sleep?: (ms: number) => Promise<void>;
 *   now?: () => number;
 * }} options
 * @returns {Promise<{ ok: boolean; message: string }>}
 * @throws {Error} When `sha` is not a full 40-character commit hash.
 */
export async function awaitBotContractCheck({
  sha,
  repository = OTHER_REPOSITORY,
  fetchImpl = globalThis.fetch,
  token = process.env.GITHUB_TOKEN,
  timeoutMs = 8 * 60_000,
  intervalMs = 20_000,
  sleep = (ms) => new Promise((done) => globalThis.setTimeout(done, ms)),
  now = Date.now,
}) {
  // The SHA reaches a URL; accept nothing but a full commit hash so no path or query can be injected.
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error(`Not a full commit SHA: ${JSON.stringify(sha)}`);
  const url = `${API}/repos/${repository}/commits/${sha}/check-runs?check_name=${encodeURIComponent(BOT_CHECK_NAME)}&per_page=10`;
  const where = `${repository}@${sha.slice(0, 12)}`;
  const deadline = now() + timeoutMs;
  for (;;) {
    /** @type {{ check_runs?: { status?: string; conclusion?: string | null; html_url?: string }[] }} */
    const body = await getJson(fetchImpl, url, token);
    const run = Array.isArray(body?.check_runs) ? body.check_runs[0] : undefined;
    if (run?.status === 'completed') {
      const conclusion = String(run.conclusion ?? 'unknown');
      const link = run.html_url ? ` (${run.html_url})` : '';
      return PASSING.has(conclusion)
        ? { ok: true, message: `"${BOT_CHECK_NAME}" passed on ${where}${link}.` }
        : { ok: false, message: `"${BOT_CHECK_NAME}" ended "${conclusion}" on ${where}${link}.` };
    }
    if (now() >= deadline)
      return {
        ok: false,
        message: run
          ? `"${BOT_CHECK_NAME}" on ${where} was still "${run.status}" after ${Math.round(timeoutMs / 1000)}s; re-run this job once it finishes.`
          : `"${BOT_CHECK_NAME}" never appeared on ${where} within ${Math.round(timeoutMs / 1000)}s.`,
      };
    await sleep(intervalMs);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    const { ok, message } = await awaitBotContractCheck({ sha: String(process.env.BOT_SHA ?? '') });
    globalThis.console[ok ? 'log' : 'error'](message);
    if (!ok) process.exitCode = 1;
  } catch (error) {
    globalThis.console.error(
      `Could not read the bot contract check: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exitCode = 1;
  }
}
