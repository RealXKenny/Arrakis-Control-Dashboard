import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Webhook abuse limits (#119) in memory mode (no REDIS_URL): blocking after repeated refusals, the unknown-address
 * exemption, one alert per incident and the handlers' use of the guard.
 */

const audit = vi.fn(async (_event: unknown) => undefined);
const announce = vi.fn(async (..._args: unknown[]) => ({ status: 'sent' as const }));

vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: (event: unknown) => audit(event) }));
vi.mock('../../../src/server/integrations/discord-bot', () => ({
  syncDiscordAnnouncement: (...args: unknown[]) => announce(...args),
}));

const NOW = Date.parse('2026-12-17T12:00:00.000Z');

async function load() {
  vi.resetModules();
  return import('../../../src/server/webhook-guard');
}

const refused = () => new Response('{}', { status: 401 });
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const events = () => audit.mock.calls.map(([event]) => (event as { event: string }).event);

beforeEach(() => {
  delete (globalThis as { arrakisWebhookGuard?: unknown }).arrakisWebhookGuard;
  audit.mockClear();
  announce.mockClear();
});
afterEach(() => vi.unstubAllEnvs());

describe('webhook guard', () => {
  it('blocks an address after five refusals in ten minutes, for fifteen minutes', async () => {
    const guard = await load();
    for (let strike = 1; strike <= 4; strike += 1) {
      await guard.refuseWebhook('kofi', '203.0.113.7', 'bad-secret', refused(), NOW + strike);
      expect(await guard.webhookPenalty('kofi', '203.0.113.7', NOW + strike)).toBe(0);
    }
    await guard.refuseWebhook('kofi', '203.0.113.7', 'bad-secret', refused(), NOW + 5);
    expect(await guard.webhookPenalty('kofi', '203.0.113.7', NOW + 10)).toBe(900);
    // Other webhooks and other addresses are not affected.
    expect(await guard.webhookPenalty('release', '203.0.113.7', NOW + 10)).toBe(0);
    expect(await guard.webhookPenalty('kofi', '203.0.113.8', NOW + 10)).toBe(0);
    expect(await guard.webhookPenalty('kofi', '203.0.113.7', NOW + 5 + 15 * 60_000)).toBe(0);
  });

  it('forgets strikes after the ten-minute window', async () => {
    const guard = await load();
    for (let strike = 0; strike < 4; strike += 1)
      await guard.refuseWebhook('kofi', '203.0.113.7', 'bad-secret', refused(), NOW);
    await guard.refuseWebhook('kofi', '203.0.113.7', 'bad-secret', refused(), NOW + 10 * 60_000 + 1);
    expect(await guard.webhookPenalty('kofi', '203.0.113.7', NOW + 10 * 60_000 + 2)).toBe(0);
  });

  it('never blocks the unknown address, so a forger cannot lock out the real sender', async () => {
    const guard = await load();
    for (let strike = 0; strike < 10; strike += 1)
      await guard.refuseWebhook('kofi', 'unknown', 'bad-secret', refused(), NOW);
    expect(await guard.webhookPenalty('kofi', 'unknown', NOW)).toBe(0);
  });

  it('raises one alert per incident, with an audit event and one staff post', async () => {
    vi.stubEnv('WEBHOOK_ALERT_CHANNEL_ID', '123456789012345678');
    const guard = await load();
    for (let strike = 0; strike < 12; strike += 1)
      await guard.refuseWebhook('dune-docker', '198.51.100.4', 'bad-secret', refused(), NOW + strike);
    await settle();
    expect(events().filter((event) => event === 'webhook.abuse_incident')).toHaveLength(1);
    expect(events().filter((event) => event === 'webhook.client_blocked')).toHaveLength(1);
    expect(announce).toHaveBeenCalledTimes(1);
    const [stateKey, channel, payload] = announce.mock.calls[0];
    expect(String(stateKey)).toMatch(/^arrakis:\{webhook-guard:dune-docker\}:alert:/);
    expect(channel).toBe('123456789012345678');
    const text = JSON.stringify(payload);
    expect(text).toContain('Dune Docker updates');
    expect(text).not.toContain('198.51.100.4');
  });

  it('opens an incident for a spread-out attack and keeps it open while refusals continue', async () => {
    const guard = await load();
    // 19 addresses, one refusal each: no block, no incident yet.
    for (let n = 1; n < 20; n += 1) await guard.refuseWebhook('release', `192.0.2.${n}`, 'bad-secret', refused(), NOW);
    await settle();
    expect(events()).not.toContain('webhook.abuse_incident');
    await guard.refuseWebhook('release', '192.0.2.20', 'bad-secret', refused(), NOW + 1);
    await settle();
    expect(events().filter((event) => event === 'webhook.abuse_incident')).toHaveLength(1);
    // Refusals every 50 minutes keep the same incident open well past its first hour.
    for (let step = 1; step <= 3; step += 1)
      await guard.refuseWebhook('release', '192.0.2.99', 'bad-secret', refused(), NOW + step * 50 * 60_000);
    await settle();
    expect(events().filter((event) => event === 'webhook.abuse_incident')).toHaveLength(1);
    // After an hour of quiet, enough new refusals start a new incident.
    const later = NOW + 3 * 50 * 60_000 + 61 * 60_000;
    for (let n = 1; n <= 20; n += 1)
      await guard.refuseWebhook('release', `192.0.2.${n}`, 'bad-secret', refused(), later + n);
    await settle();
    expect(events().filter((event) => event === 'webhook.abuse_incident')).toHaveLength(2);
    // No channel configured: the audit log is the alert, nothing is posted.
    expect(announce).not.toHaveBeenCalled();
  });

  it('returns the given response unchanged and answers blocked callers with Retry-After', async () => {
    const guard = await load();
    const response = refused();
    expect(await guard.refuseWebhook('kofi', '203.0.113.9', 'malformed', response, NOW)).toBe(response);
    const blocked = guard.webhookBlockedResponse(120);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('retry-after')).toBe('120');
  });

  it('keeps addresses out of key names', async () => {
    const guard = await load();
    const keys = guard.webhookGuardKeys('kofi', '203.0.113.7');
    expect(Object.values(keys).join(' ')).not.toContain('203.0.113.7');
    expect(new Set(Object.values(keys).map((key) => key.match(/\{[^}]+\}/)?.[0]))).toEqual(
      new Set(['{webhook-guard:kofi}']),
    );
  });
});

describe('webhook handlers use the guard', () => {
  const forwarded = (address: string) => ({ 'x-forwarded-for': address });

  it('Ko-fi blocks an address that keeps sending the wrong token', async () => {
    vi.stubEnv('KOFI_VERIFICATION_TOKEN', 'synthetic-kofi-token-0000-1111-2222');
    vi.resetModules();
    const { kofiWebhook } = await import('../../../src/features/support/server/kofi-donations');
    const post = () =>
      kofiWebhook(
        new Request('https://dash.example.test/api/v2/support/kofi', {
          method: 'POST',
          body: new URLSearchParams({ data: JSON.stringify({ verification_token: 'wrong' }) }).toString(),
          headers: { 'content-type': 'application/x-www-form-urlencoded', ...forwarded('203.0.113.50') },
        }),
      );
    for (let attempt = 0; attempt < 5; attempt += 1) expect((await post()).status).toBe(401);
    const blocked = await post();
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0);
  });

  it('the GitHub release webhook blocks an address that keeps sending bad signatures', async () => {
    vi.stubEnv('UPDATE_WEBHOOK_SECRET', 'synthetic-update-secret-0123456789abcdef');
    vi.resetModules();
    const { releaseWebhook } = await import('../../../src/features/updates/server/release-signal');
    const post = () =>
      releaseWebhook(
        new Request('https://dash.example.test/api/v2/updates/github', {
          method: 'POST',
          body: '{}',
          headers: { 'x-hub-signature-256': `sha256=${'0'.repeat(64)}`, ...forwarded('203.0.113.51') },
        }),
      );
    for (let attempt = 0; attempt < 5; attempt += 1) expect((await post()).status).toBe(401);
    expect((await post()).status).toBe(429);
  });

  it('the Dune Docker webhook blocks an address that keeps sending bad signatures', async () => {
    vi.stubEnv('DUNE_WEBHOOK_SECRET', 'synthetic-console-secret-0123456789');
    vi.resetModules();
    const { duneDockerWebhook } = await import('../../../src/features/updates/server/dune-docker-webhook');
    const post = () =>
      duneDockerWebhook(
        new Request('https://dash.example.test/api/v2/updates/dune-docker', {
          method: 'POST',
          body: '{}',
          headers: { 'x-dunedocker-signature': `sha256=${'0'.repeat(64)}`, ...forwarded('203.0.113.52') },
        }),
      );
    for (let attempt = 0; attempt < 5; attempt += 1) expect((await post()).status).toBe(401);
    expect((await post()).status).toBe(429);
  });
});
