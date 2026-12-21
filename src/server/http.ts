import '../lib/assert-server';
import { AppError } from '../lib/errors';
import { getServerEnv } from '../config/env';
import { logger } from '../lib/logger';
import { recordAudit } from '../lib/security/audit';
import { incrementCounter, observeSeconds, routeTemplate } from '../lib/metrics/registry';
import type { DashboardSession } from '../features/auth/server/session-store';
import { currentSession } from '../features/auth/server/session';
import { assertApiFeatureOn } from '../features/staff/server/feature-switches';

const NO_STORE = { 'Cache-Control': 'no-store' } as const;

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { ...NO_STORE, ...headers } });
}

/** Wrap a route handler: AppErrors that opt in are shown, everything else becomes a generic 500. */
export function route<Args extends unknown[]>(handler: (request: Request, ...args: Args) => Promise<Response>) {
  return async (request: Request, ...args: Args): Promise<Response> => {
    const started = performance.now();
    let status = 500;
    try {
      // Feature switches (#211): routes of a feature an administrator switched off answer 503 FEATURE_OFF before
      // their handler runs. Other paths return at once without reading anything.
      await assertApiFeatureOn(new URL(request.url).pathname);
      const response = await handler(request, ...args);
      status = response.status;
      return response;
    } catch (error) {
      if (error instanceof AppError && error.expose) {
        status = error.statusCode;
        return json({ ok: false, error: error.message, code: error.code }, error.statusCode);
      }
      // Dev note: stack traces stay home; the client only gets a polite shrug.
      logger.error('Route handler failed', error);
      return json({ ok: false, error: 'Internal server error', code: 'INTERNAL_ERROR' }, 500);
    } finally {
      // Operator metrics (#23): route template and status class only, never identifiers.
      try {
        const labels = { route: routeTemplate(new URL(request.url).pathname), method: request.method };
        incrementCounter('arrakis_http_requests_total', { ...labels, status: `${Math.floor(status / 100)}xx` });
        observeSeconds('arrakis_http_request_duration_seconds', labels, (performance.now() - started) / 1000);
      } catch {
        // never fail a response over metrics
      }
    }
  };
}

/** API variant of `requireSession`: a 401 the client can handle, instead of a redirect. */
export async function requireApiSession(): Promise<DashboardSession> {
  const session = await currentSession();
  if (!session) throw new AppError('Sign in to use the Base Marketplace.', 401, 'UNAUTHORIZED', true);
  return session;
}

function requestOrigin(request: Request): string {
  const proto = request.headers.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
  return new URL(`${proto}://${request.headers.get('host') ?? 'localhost'}`).origin;
}

function expectedOrigins(request: Request): string[] {
  const env = getServerEnv();
  const configured = env.APP_URL ? new URL(env.APP_URL).origin : undefined;
  if (!configured) return [requestOrigin(request)];
  // Development is browsed on localhost even when APP_URL names the public domain.
  return env.NODE_ENV === 'development' ? [configured, requestOrigin(request)] : [configured];
}

/** Mutations must come from this app's own pages: same Origin, and never a cross-site fetch. */
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get('origin');
  if (!origin || request.headers.get('sec-fetch-site') === 'cross-site') {
    void recordAudit({
      event: 'security.origin_rejected',
      outcome: 'denied',
      data: { path: new URL(request.url).pathname },
    });
    throw new AppError('Invalid request origin.', 403, 'INVALID_ORIGIN', true);
  }
  let ok = false;
  try {
    ok = expectedOrigins(request).includes(new URL(origin).origin);
  } catch {
    ok = false;
  }
  if (!ok) {
    void recordAudit({
      event: 'security.origin_rejected',
      outcome: 'denied',
      data: { path: new URL(request.url).pathname },
    });
    throw new AppError('Invalid request origin.', 403, 'INVALID_ORIGIN', true);
  }
}
