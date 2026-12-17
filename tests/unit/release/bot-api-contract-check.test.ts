import { describe, expect, it, vi } from 'vitest';
import { BOT_CHECK_NAME, awaitBotContractCheck } from '../../../scripts/maintenance/await-bot-api-contract-check.mjs';
import { OTHER_REPOSITORY } from '../../../scripts/maintenance/check-updater-sync.mjs';

const sha = 'a'.repeat(40);

type Run = { status: string; conclusion?: string | null; html_url?: string };

/** A fake GitHub check-runs API answering one reading per call, repeating the last one. */
function github(readings: Run[][]) {
  let call = 0;
  return vi.fn((input: string | URL | Request) => {
    const url = new URL(String(input));
    expect(url.pathname).toBe(`/repos/${OTHER_REPOSITORY}/commits/${sha}/check-runs`);
    expect(url.searchParams.get('check_name')).toBe(BOT_CHECK_NAME);
    const runs = readings[Math.min(call, readings.length - 1)] ?? [];
    call += 1;
    return Promise.resolve(Response.json({ total_count: runs.length, check_runs: runs }));
  });
}

/** A clock that only moves when the poller sleeps. */
function clock() {
  let time = 0;
  return { now: () => time, sleep: vi.fn((ms: number) => Promise.resolve(void (time += ms))) };
}

describe('bot API contract check result', () => {
  it('passes when the bot pull request contract check succeeded', async () => {
    const { now, sleep } = clock();
    const result = await awaitBotContractCheck({
      sha,
      fetchImpl: github([[{ status: 'completed', conclusion: 'success', html_url: 'https://github.com/x' }]]),
      token: undefined,
      now,
      sleep,
    });
    expect(result).toEqual({ ok: true, message: expect.stringContaining('passed') });
    expect(sleep).not.toHaveBeenCalled();
  });

  it('fails when the bot check failed, so a contract break the bot cannot read stays red', async () => {
    const { now, sleep } = clock();
    const result = await awaitBotContractCheck({
      sha,
      fetchImpl: github([[{ status: 'completed', conclusion: 'failure' }]]),
      token: undefined,
      now,
      sleep,
    });
    expect(result).toEqual({ ok: false, message: expect.stringContaining('"failure"') });
  });

  it.each(['skipped', 'neutral', 'cancelled', null])('does not count a %s conclusion as a pass', async (conclusion) => {
    const { now, sleep } = clock();
    const result = await awaitBotContractCheck({
      sha,
      fetchImpl: github([[{ status: 'completed', conclusion }]]),
      token: undefined,
      now,
      sleep,
    });
    expect(result.ok).toBe(false);
  });

  it('waits while the bot check is queued or running and uses its final result', async () => {
    const { now, sleep } = clock();
    const fetchImpl = github([
      [],
      [{ status: 'queued' }],
      [{ status: 'in_progress' }],
      [{ status: 'completed', conclusion: 'success' }],
    ]);
    const result = await awaitBotContractCheck({ sha, fetchImpl, token: undefined, now, sleep, intervalMs: 1000 });
    expect(result.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(4);
    expect(sleep).toHaveBeenCalledTimes(3);
  });

  it('fails after the deadline when the check never finishes or never appears', async () => {
    const running = clock();
    const stuck = await awaitBotContractCheck({
      sha,
      fetchImpl: github([[{ status: 'in_progress' }]]),
      token: undefined,
      timeoutMs: 5000,
      intervalMs: 1000,
      ...running,
    });
    expect(stuck).toEqual({ ok: false, message: expect.stringContaining('still "in_progress"') });

    const missing = clock();
    const absent = await awaitBotContractCheck({
      sha,
      fetchImpl: github([[]]),
      token: undefined,
      timeoutMs: 5000,
      intervalMs: 1000,
      ...missing,
    });
    expect(absent).toEqual({ ok: false, message: expect.stringContaining('never appeared') });
  });

  it('refuses anything but a full commit SHA before calling GitHub', async () => {
    const fetchImpl = github([[]]);
    for (const bad of ['main', 'a'.repeat(39), `${'a'.repeat(40)}/../x`, ''])
      await expect(awaitBotContractCheck({ sha: bad, fetchImpl, token: undefined })).rejects.toThrow(
        'Not a full commit SHA',
      );
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('surfaces a GitHub error instead of passing', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(new Response('', { status: 403 })));
    await expect(awaitBotContractCheck({ sha, fetchImpl, token: undefined })).rejects.toThrow('GitHub answered 403');
  });
});
