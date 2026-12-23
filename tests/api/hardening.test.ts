import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppError, getSafeError } from '../../src/lib/errors';
import { createLogger, logger, logRequestAccess, shouldClearConsole } from '../../src/lib/logger';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { deleteSession, saveSession } from '../../src/features/auth/server/session-store';
import { getSession } from '../../src/features/auth/server/session';
import { getRequestCookie } from '../../src/server/cookies';

describe('shared production hardening', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('applies rate limits and reports remaining capacity', async () => {
    const key = `test-${Date.now()}-${Math.random()}`;
    expect((await checkRateLimit(key, { limit: 2, windowMs: 60_000 })).allowed).toBe(true);
    expect((await checkRateLimit(key, { limit: 2, windowMs: 60_000 })).remaining).toBe(0);
    expect((await checkRateLimit(key, { limit: 2, windowMs: 60_000 })).allowed).toBe(false);
  });

  it('persists and invalidates sessions through the storage interface', async () => {
    const sessionId = `session-${Date.now()}`;
    const session = {
      user: { id: '42', username: 'tester', guild_nickname: null },
      guildId: 'guild',
      roleIds: ['member'],
      verifiedAt: Date.now(),
      expiresAt: Date.now() + 60_000,
    };
    await saveSession(sessionId, session);
    await expect(getSession(sessionId)).resolves.toEqual(session);
    await deleteSession(sessionId);
    await expect(getSession(sessionId)).resolves.toBeNull();
  });

  it('ignores malformed and oversized cookie values', () => {
    expect(
      getRequestCookie({ headers: { cookie: 'dashboard_session=%E0%A4%A' } }, 'dashboard_session'),
    ).toBeUndefined();
    expect(
      getRequestCookie({ headers: { cookie: `dashboard_session=${'x'.repeat(5000)}` } }, 'dashboard_session'),
    ).toBeUndefined();
  });

  it('redacts secrets from development logs', () => {
    const output = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    logger.info('test', { token: 'secret-value', route: '/api/test' });
    const [message] = output.mock.calls[0];
    const plainMessage = message.replace(/\u001B\[[0-9;]*m/g, '');
    expect(plainMessage).toContain('● INFO');
    expect(plainMessage).toContain('DASHBOARD    │ test');
    expect(plainMessage).toContain('token = [REDACTED]');
    expect(plainMessage).toContain('route = /api/test');
    expect(plainMessage).not.toContain('secret-value');
  });

  it('writes debug details to the console only when enabled', () => {
    const output = vi.spyOn(console, 'debug').mockImplementation(() => undefined);
    createLogger('DUNE API', 'DEBUG').debug('Provider request completed', { status: 200 });
    const [message] = output.mock.calls[0];
    const plainMessage = message.replace(/\u001B\[[0-9;]*m/g, '');
    expect(plainMessage).toContain('◆ DEBUG DUNE API     │ Provider request completed');
    expect(plainMessage).toContain('· status = 200');
  });

  it('preserves redirected output while printing the startup banner', () => {
    const clear = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    createLogger('DASHBOARD', 'INFO').header('ARRAKIS CONTROL', 'Dune: Awakening Dashboard');

    if ((process.stdout.isTTY || process.env.P_SERVER_UUID) && process.env.NO_COLOR === undefined) {
      expect(clear).toHaveBeenCalledWith('\u001B[2J\u001B[3J\u001B[H');
      expect(clear.mock.invocationCallOrder[0]).toBeLessThan(output.mock.invocationCallOrder[0]);
    } else expect(clear).not.toHaveBeenCalled();
    expect(output.mock.calls.map(([message]) => message).join('\n')).toContain('ARRAKIS CONTROL');
  });

  it('clears the console before the banner inside a Pterodactyl container', () => {
    expect(shouldClearConsole({ P_SERVER_UUID: 'uuid' }, false)).toBe(true);
    expect(shouldClearConsole({}, true)).toBe(true);
    expect(shouldClearConsole({}, false)).toBe(false);
    expect(shouldClearConsole({ P_SERVER_UUID: 'uuid', NO_COLOR: '1' }, true)).toBe(false);
  });

  it('compacts successful request logs and summarizes repeated polling', () => {
    const output = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const request = {
      method: 'GET',
      route: `/api/test-${Date.now()}`,
      status: 200,
      durationMs: 41,
    };

    logRequestAccess(request, 1_000);
    logRequestAccess(request, 2_000);
    logRequestAccess(request, 302_000);

    expect(output).toHaveBeenCalledTimes(2);
    const first = output.mock.calls[0][0].replace(/\u001B\[[0-9;]*m/g, '');
    const second = output.mock.calls[1][0].replace(/\u001B\[[0-9;]*m/g, '');
    expect(first).toContain(`HTTP         │ GET ${request.route} → 200 (41ms)`);
    expect(first).not.toContain('requestId');
    expect(second).toContain('1 repeat suppressed');
  });

  it('keeps routine successful polling out of default Pterodactyl logs', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => undefined);

    logRequestAccess({
      method: 'GET',
      route: '/api/server/status',
      status: 200,
      durationMs: 125,
    });

    expect(info).not.toHaveBeenCalled();
    expect(debug).not.toHaveBeenCalled();
  });

  it("keeps the bot's reminders feed polling out of default logs", () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);

    logRequestAccess({ method: 'GET', route: '/api/v1/bot/reminders', status: 200, durationMs: 5 });
    logRequestAccess({ method: 'GET', route: '/api/v1/bot/weekly-leaderboards', status: 200, durationMs: 9 });

    expect(info).not.toHaveBeenCalled();
  });

  it("keeps the bot's successful posts out of default logs", () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);

    for (const route of ['/api/v1/bot/heartbeat', '/api/v1/bot/control', '/api/v1/bot/stats']) {
      logRequestAccess({ method: 'POST', route, status: 200, durationMs: 5 });
    }

    expect(info).not.toHaveBeenCalled();
  });

  it('makes compact background polling diagnostics available at DEBUG', async () => {
    vi.resetModules();
    vi.stubEnv('LOG_LEVEL', 'DEBUG');
    const output = vi.spyOn(console, 'debug').mockImplementation(() => undefined);
    const debugLogger = await import('../../src/lib/logger');

    debugLogger.logRequestAccess({
      method: 'GET',
      route: '/api/server/status',
      status: 200,
      durationMs: 125,
    });

    expect(output).toHaveBeenCalledTimes(1);
    expect(output.mock.calls[0][0].replace(/\u001B\[[0-9;]*m/g, '')).toContain(
      'HTTP         │ GET /api/server/status → 200 (125ms)',
    );
  });

  it('does not expose unexpected server errors', () => {
    expect(getSafeError(new Error('database password is wrong'))).toEqual({
      message: 'Internal server error',
      statusCode: 500,
      code: 'INTERNAL_ERROR',
    });
    expect(getSafeError(new AppError('Invalid input', 400, 'INVALID_INPUT', true))).toEqual({
      message: 'Invalid input',
      statusCode: 400,
      code: 'INVALID_INPUT',
    });
  });
});
