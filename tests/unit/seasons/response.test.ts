import { describe, expect, it } from 'vitest';
import {
  QUIET_RETRY_MS,
  readSeasonResponse,
  retryDelayMs,
  retryPlan,
  SeasonResponseError,
} from '../../../src/features/seasons/response';

const html = (status: number) =>
  new Response('<!DOCTYPE html><html><body>Bad gateway</body></html>', {
    status,
    headers: { 'Content-Type': 'text/html' },
  });

describe('season response reading', () => {
  it('turns an HTML error page into a clear, retryable message instead of a JSON parser error', async () => {
    const error = await readSeasonResponse(html(502)).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(SeasonResponseError);
    expect((error as SeasonResponseError).message).toContain('HTTP 502');
    expect((error as SeasonResponseError).message).not.toContain('Unexpected token');
    expect((error as SeasonResponseError).retryable).toBe(true);
    // A proxy page with a success status is still not season data.
    await expect(readSeasonResponse(html(200))).rejects.toMatchObject({ retryable: true, status: 200 });
  });

  it('passes server messages through and only retries transient statuses', async () => {
    const refusal = Response.json({ ok: false, error: 'A verified linked character is required.' }, { status: 403 });
    await expect(readSeasonResponse(refusal)).rejects.toMatchObject({
      message: 'A verified linked character is required.',
      retryable: false,
    });
    const limited = Response.json(
      { ok: false, error: 'Objective verification is temporarily limited.' },
      { status: 429 },
    );
    await expect(readSeasonResponse(limited)).rejects.toMatchObject({ retryable: true });
    await expect(readSeasonResponse(new Response('', { status: 500 }))).rejects.toMatchObject({
      message: 'Season request failed. (HTTP 500)',
      retryable: true,
    });
    await expect(readSeasonResponse<{ ok: boolean }>(Response.json({ ok: true }))).resolves.toEqual({ ok: true });
  });

  it('backs off between automatic retries up to five minutes', () => {
    expect([1, 2, 3, 4, 9].map(retryDelayMs)).toEqual([30000, 60000, 120000, 240000, 300000]);
  });

  it('retries the first failure quietly after 3 seconds, then pauses on the usual backoff', async () => {
    // A Cloudflare or Nginx 502 page from a reset keep-alive connection is retryable and usually gone a moment later.
    const proxyPage = new Response('<!DOCTYPE html><title>502 Bad gateway</title>', {
      status: 502,
      headers: { 'Content-Type': 'text/html' },
    });
    await expect(readSeasonResponse(proxyPage)).rejects.toMatchObject({ status: 502, retryable: true });
    expect(retryPlan(1)).toEqual({ wait: QUIET_RETRY_MS, quiet: true });
    expect(QUIET_RETRY_MS).toBe(3000);
    expect([2, 3, 4, 5, 10].map((n) => retryPlan(n))).toEqual(
      [30000, 60000, 120000, 240000, 300000].map((wait) => ({ wait, quiet: false })),
    );
  });

  it('keeps retrying when the game data is unusable (422) or a game read failed (424)', async () => {
    for (const status of [422, 424])
      await expect(
        readSeasonResponse(Response.json({ ok: false, error: 'Journey data is unusable.' }, { status })),
      ).rejects.toMatchObject({ message: 'Journey data is unusable.', status, retryable: true });
  });
});
