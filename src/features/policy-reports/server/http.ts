import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { createLogger } from '../../../lib/logger';
import { checkRateLimit, getClientAddress } from '../../../lib/security/rate-limit';
import { json } from '../../../server/http';
import { POLICY_REPORT_MAX_BYTES, parsePolicyReports } from '../model';
import { recordPolicyReports } from './store';

const log = createLogger('SECURITY');
/** Report bodies browsers send: `report-uri` and the Reporting API (`report-to`). */
const REPORT_TYPES = new Set(['application/csp-report', 'application/reports+json', 'application/json']);
/** Reports one address may send per minute. A broken page sends one per blocked item per load, so this is generous. */
const REPORTS_PER_MINUTE = 60;

const accepted = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

/** The page origin reports must come from: the dashboard's own, when `APP_URL` is set. */
function dashboardOrigin(): string | null {
  try {
    const url = getServerEnv().APP_URL;
    return url ? new URL(url).origin : null;
  } catch {
    return null;
  }
}

/**
 * `POST /api/v2/security/csp-report` (#213): where browsers send Content Security Policy violation reports. No
 * session is needed (browsers send reports without one, and a page blocked before sign-in must still report), so the
 * endpoint trusts nothing in the body: it is rate limited per address, bounded to 16 KiB, reads only three fields of
 * at most 20 reports, keeps only reports about the dashboard's own pages, and answers 204 without echoing anything.
 */
export async function receivePolicyReport(request: Request, now: () => number = Date.now): Promise<Response> {
  const client = getClientAddress({
    headers: { 'x-forwarded-for': request.headers.get('x-forwarded-for') ?? undefined },
  });
  if (!(await checkRateLimit(`${client}:security:csp-report`, { limit: REPORTS_PER_MINUTE, windowMs: 60_000 })).allowed)
    return json({ ok: false, error: 'Too many requests.' }, 429);
  const type = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (!REPORT_TYPES.has(type)) return json({ ok: false, error: 'Expected a policy report.' }, 415);
  const body = await readBoundedBody(request, POLICY_REPORT_MAX_BYTES);
  if (!body) return json({ ok: false, error: 'Payload too large.' }, 413);
  let payload: unknown;
  try {
    payload = JSON.parse(new TextDecoder().decode(body));
  } catch {
    return json({ ok: false, error: 'Invalid report.' }, 400);
  }
  const reports = parsePolicyReports(payload, dashboardOrigin());
  try {
    await recordPolicyReports(reports, now());
  } catch (error) {
    // Dev note: a smoke detector with a dead battery still shouldn't set the kitchen on fire.
    log.warn('Could not record a browser policy report', { reason: error instanceof Error ? error.name : 'unknown' });
  }
  return accepted();
}
