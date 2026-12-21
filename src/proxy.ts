import { NextResponse, type NextRequest } from 'next/server';
import { KOFI_CSP, kofiPage } from './features/support/kofi';

/** The poker Discord Activity page, the only page Discord may frame. */
const ACTIVITY_PATH = '/activity/poker';
/**
 * Where browsers send Content Security Policy violation reports (#213): `report-to` names the `csp` endpoint declared
 * in `Reporting-Endpoints` (current browsers), and `report-uri` is the older form for browsers without the Reporting
 * API. A relative URL is resolved against the page's own address, so reports always go to this dashboard.
 */
const POLICY_REPORT_PATH = '/api/v2/security/csp-report';
/** Discord clients that host Activity iframes. */
const ACTIVITY_FRAME_ANCESTORS = 'https://discord.com https://ptb.discord.com https://canary.discord.com';

/**
 * Discord loads an Activity at the root of its URL mapping with `frame_id` and `instance_id` query parameters.
 * Rewriting that one shape keeps the mapping at the site root, so `/_next` assets and `/api` resolve unchanged.
 */
function activityRewriteTarget(request: NextRequest): URL | null {
  if (process.env.POKER_ACTIVITY_ENABLED !== 'true') return null;
  const { pathname, searchParams } = request.nextUrl;
  if (pathname !== '/' || !searchParams.has('frame_id') || !searchParams.has('instance_id')) return null;
  const target = request.nextUrl.clone();
  target.pathname = ACTIVITY_PATH;
  return target;
}

function secureResponse(request: NextRequest) {
  // Dev note: proxy still stands in the middle; sideware sounded suspicious.
  const suppliedRequestId = request.headers.get('x-request-id');
  const requestId =
    suppliedRequestId && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(suppliedRequestId)
      ? suppliedRequestId
      : crypto.randomUUID();
  // A fresh nonce per request lets Next.js 16.4's inline Turbopack bootstrap run under the strict script policy.
  const rewrite = activityRewriteTarget(request);
  const activity =
    rewrite !== null || (process.env.POKER_ACTIVITY_ENABLED === 'true' && request.nextUrl.pathname === ACTIVITY_PATH);
  // The Ko-fi support button (KOFI_WIDGET) is the one third-party script; never inside Discord's Activity frame.
  const kofi = !activity && kofiPage(process.env.KOFI_WIDGET) !== null;
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const contentSecurityPolicy = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    activity ? `frame-ancestors ${ACTIVITY_FRAME_ANCESTORS}` : "frame-ancestors 'none'",
    "object-src 'none'",
    "font-src 'self' https://fonts.gstatic.com",
    `frame-src ${['https://discord.com', ...(kofi ? KOFI_CSP.frame : [])].join(' ')}`,
    ["img-src 'self' data: blob:", ...(kofi ? KOFI_CSP.img : [])].join(' '),
    "connect-src 'self' blob:",
    "manifest-src 'self'",
    "media-src 'none'",
    "worker-src 'self' blob:",
    ["style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", ...(kofi ? KOFI_CSP.style : [])].join(' '),
    [
      `script-src 'self' 'nonce-${nonce}'`,
      ...(kofi ? KOFI_CSP.script : []),
      ...(process.env.NODE_ENV === 'development' ? ["'unsafe-eval'"] : []),
    ].join(' '),
    ...(process.env.NODE_ENV === 'production' ? ['upgrade-insecure-requests'] : []),
    `report-uri ${POLICY_REPORT_PATH}`,
    'report-to csp',
  ].join('; ');
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', contentSecurityPolicy);
  // Only the proxy decides the surface; a client-supplied value is always replaced.
  // Public player cards preview with their own picture in Discord, not the site-wide card.
  const card = !activity && request.nextUrl.pathname.startsWith('/card/');
  requestHeaders.set('x-arrakis-surface', activity ? 'activity' : card ? 'card' : 'site');
  const response = rewrite
    ? NextResponse.rewrite(rewrite, { request: { headers: requestHeaders } })
    : NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('X-Request-ID', requestId);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  // X-Frame-Options cannot name Discord, so the Activity page relies on CSP frame-ancestors alone.
  if (!activity) response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  response.headers.set('Origin-Agent-Cluster', '?1');
  response.headers.set('Content-Security-Policy', contentSecurityPolicy);
  response.headers.set('Reporting-Endpoints', `csp="${POLICY_REPORT_PATH}"`);
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  return response;
}

export function proxy(request: NextRequest) {
  return secureResponse(request);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
