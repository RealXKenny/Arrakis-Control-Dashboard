import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  env: {} as Record<string, unknown>,
  redis: { eval: vi.fn() } as { eval: ReturnType<typeof vi.fn> } | null,
}));

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => state.env }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => state.redis }));

beforeEach(() => {
  vi.restoreAllMocks();
  state.env = {
    AUDIT_LOG_STDOUT: true,
    AUDIT_LOG_REDIS: true,
    AUDIT_LOG_RETENTION_DAYS: 30,
    AUDIT_LOG_MAX_ENTRIES: 500,
    LOG_LEVEL: 'FATAL',
  };
  state.redis = { eval: vi.fn().mockResolvedValue(1) };
});
afterEach(() => vi.unstubAllEnvs());

describe('audit data sanitising', () => {
  it('drops credential-like keys, nested data and control characters, and bounds values', async () => {
    const { sanitizeAuditData } = await import('../../../src/lib/security/audit');
    const data = sanitizeAuditData({
      operation: 'post-x\nforged line',
      password: 'hunter2',
      accessToken: 'abc',
      Authorization: 'Bearer abc',
      sessionId: 'sid',
      email: 'a@b.c',
      body: '{"secret":1}',
      nested: { a: 1 },
      list: [1],
      count: 3,
      ok: true,
      long: 'x'.repeat(1000),
      'bad key': 'x',
    });
    expect(Object.keys(data!).sort()).toEqual(['count', 'long', 'ok', 'operation']);
    expect(data!.operation).toBe('post-x forged line');
    expect(String(data!.long)).toHaveLength(200);
  });
});

describe('recordAudit', () => {
  it('writes readable audit details to stdout and preserves the full bounded JSON record in Redis', async () => {
    vi.stubEnv('NO_COLOR', '1');
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const { recordAudit } = await import('../../../src/lib/security/audit');
    await recordAudit({
      event: 'admin.operation',
      outcome: 'success',
      actor: '123456789012345678',
      ip: '203.0.113.9',
      data: { operation: 'delete-guilds-guildid', token: 'must-not-appear' },
    });
    const line = String(write.mock.calls.find(([text]) => String(text).includes('AUDIT'))?.[0]);
    expect(line).not.toContain('must-not-appear');
    expect(line).toContain('INFO  AUDIT');
    expect(line).toContain('event = admin.operation');
    expect(line).toContain('outcome = success');
    expect(line).toContain('actor = 123456789012345678');
    expect(line).not.toMatch(/[{}\u001b]/);

    const [script, keys, args] = state.redis!.eval.mock.calls[0];
    const event = JSON.parse(args[1]);
    expect(event).toMatchObject({ event: 'admin.operation', outcome: 'success', actor: '123456789012345678' });
    expect(event.data).toEqual({ operation: 'delete-guilds-guildid' });
    expect(line).toContain(`audit id = ${event.id}`);
    expect(script).toContain('ZREMRANGEBYSCORE');
    expect(script).toContain('ZREMRANGEBYRANK');
    expect(keys).toEqual(['arrakis:{audit}:v1:events']);
    // Retention window (30 days) and entry cap (500) come from configuration.
    expect(args[2]).toBeLessThan(Date.now() - 29 * 86_400_000);
    expect(args.slice(3)).toEqual([500, 30 * 86_400]);
  });

  it('gives sign-ins and sign-outs clear names even with application logging set to FATAL', async () => {
    vi.stubEnv('NO_COLOR', '1');
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const { recordAudit } = await import('../../../src/lib/security/audit');
    await recordAudit({ event: 'auth.login', outcome: 'success', actor: '123' });
    await recordAudit({ event: 'auth.logout', outcome: 'success', actor: '123' });
    expect(write.mock.calls.map(([text]) => String(text)).join('\n')).toContain('Member signed in');
    expect(write.mock.calls.map(([text]) => String(text)).join('\n')).toContain('Member signed out');
    expect(state.redis!.eval).toHaveBeenCalledTimes(2);
  });

  it('colors denied events amber and keeps them on stdout with safe terminal text', async () => {
    vi.stubEnv('NO_COLOR', undefined);
    vi.stubEnv('LOG_COLOR', 'always');
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const { recordAudit } = await import('../../../src/lib/security/audit');
    await recordAudit({
      event: 'auth.login_failed',
      outcome: 'denied',
      data: { reason: 'missing role\nforged\u001b[2J' },
    });
    const line = String(write.mock.calls[0][0]);
    expect(line).toContain('\u001b[33m▲ WARN');
    expect(line).toContain('Sign-in refused');
    expect(line).toContain('outcome');
    expect(line).not.toMatch(/\nforged|\u001b\[2J/);
  });

  it('honours the stdout and Redis switches', async () => {
    state.env.AUDIT_LOG_STDOUT = false;
    state.env.AUDIT_LOG_REDIS = false;
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const { recordAudit } = await import('../../../src/lib/security/audit');
    await recordAudit({ event: 'x', outcome: 'success' });
    expect(write).not.toHaveBeenCalled();
    expect(state.redis!.eval).not.toHaveBeenCalled();
  });

  it('keeps the console event when Redis storage is disabled', async () => {
    state.env.AUDIT_LOG_REDIS = false;
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const { recordAudit } = await import('../../../src/lib/security/audit');
    await recordAudit({ event: 'auth.logout', outcome: 'success' });
    expect(String(write.mock.calls[0][0])).toContain('Member signed out');
    expect(state.redis!.eval).not.toHaveBeenCalled();
  });

  it('never throws when Redis fails and still emits the stdout copy', async () => {
    vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    state.redis!.eval.mockRejectedValue(new Error('down'));
    const { recordAudit } = await import('../../../src/lib/security/audit');
    await expect(recordAudit({ event: 'auth.login', outcome: 'success', actor: '1' })).resolves.toBeUndefined();
  });

  it('ignores actors that are not Discord IDs', async () => {
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const { recordAudit } = await import('../../../src/lib/security/audit');
    await recordAudit({ event: 'x', outcome: 'denied', actor: 'forged\nactor' });
    expect(String(write.mock.calls[0][0])).not.toContain('forged');
  });
});

describe('readAudit', () => {
  it('returns parsed newest-first entries, skips malformed ones and caps the limit', async () => {
    state.redis!.eval.mockResolvedValue([JSON.stringify({ event: 'a', outcome: 'success' }), 'not json']);
    const { readAudit } = await import('../../../src/lib/security/audit');
    expect(await readAudit(10_000)).toEqual([{ event: 'a', outcome: 'success' }]);
    expect(state.redis!.eval.mock.calls[0][2]).toEqual([500]);
  });
});

describe('readAuditEvents', () => {
  it('walks the log a page at a time and keeps only successful events of one name', async () => {
    const line = (event: string, outcome: string, id: number) => JSON.stringify({ id: String(id), event, outcome });
    const first = Array.from({ length: 500 }, (_, index) =>
      index === 3 ? line('admin.bot_module', 'success', index) : line('admin.other', 'success', index),
    );
    first[4] = line('admin.bot_module', 'failure', 4);
    first[5] = 'not json';
    const second = [line('admin.bot_module', 'success', 600), line('admin.bot_module', 'success', 601)];
    state.redis!.eval.mockResolvedValueOnce(first).mockResolvedValueOnce(second);
    const { readAuditEvents } = await import('../../../src/lib/security/audit');
    const found = await readAuditEvents('admin.bot_module', 2);
    expect(found.map((event) => event.id)).toEqual(['3', '600']);
    expect(state.redis!.eval.mock.calls.map((call) => call[2])).toEqual([
      [0, 499],
      [500, 999],
    ]);
  });

  it('stops at the end of the log and after the scan limit', async () => {
    state.redis!.eval.mockResolvedValue([]);
    const { readAuditEvents } = await import('../../../src/lib/security/audit');
    expect(await readAuditEvents('x')).toEqual([]);
    expect(state.redis!.eval).toHaveBeenCalledTimes(1);
    state.redis!.eval.mockClear();
    state.redis!.eval.mockResolvedValue(Array.from({ length: 500 }, () => '{}'));
    expect(await readAuditEvents('x', 50, 1000)).toEqual([]);
    expect(state.redis!.eval).toHaveBeenCalledTimes(2);
  });
});
