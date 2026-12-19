/**
 * Browser policy reports (#213). Browsers send a report when the page's Content Security Policy blocks something (a
 * script, an image, a frame, a connection). The dashboard groups them by what was blocked, which rule blocked it and
 * on which page, counts each group per UTC day for 30 days, and shows the most common groups to administrators, so a
 * blocked script or image is noticed instead of silently breaking a page.
 *
 * Browser-safe: parsing and grouping are pure so they can be tested without a request. Reports are sent by any
 * visitor's browser without signing in, so everything here treats them as untrusted text: only a few fields are read,
 * each is reduced to a short, fixed shape (a directive name, an origin or keyword, a page path with ids replaced), and
 * nothing else from a report is kept. Query strings, fragments, script samples and full URLs never reach storage,
 * because they can carry tokens or personal data.
 */

/** Days a report group is kept and shown. */
export const POLICY_REPORT_DAYS = 30;
/** Report groups recorded per UTC day; later new groups are counted under one "other" group. */
export const POLICY_REPORT_GROUPS_PER_DAY = 500;
/** Groups shown on the page, most reports first. */
export const POLICY_REPORT_TOP = 25;
/** Reports read from one request body; the Reporting API batches several. */
export const POLICY_REPORTS_PER_REQUEST = 20;
/** The largest report body accepted. */
export const POLICY_REPORT_MAX_BYTES = 16_384;
/** The group name used once a day already has `POLICY_REPORT_GROUPS_PER_DAY` groups. */
export const OVERFLOW_GROUP = 'other|other|other';

/** One normalized report: what was blocked, by which rule, on which page. */
export interface PolicyReport {
  /** The CSP directive that blocked it, such as `script-src-elem` or `img-src`. */
  directive: string;
  /** What was blocked: an origin (`https://cdn.example`), or a keyword (`inline`, `eval`, `data`, `blob`, `self`). */
  blocked: string;
  /** The page path with ids replaced by `:id`, without query or fragment. */
  page: string;
}

export interface PolicyReportGroup extends PolicyReport {
  count: number;
  /** Days of the window this group was reported on. */
  days: number;
  /** Last time it was reported, epoch milliseconds. */
  lastSeen: number;
}

export interface PolicyReportSummary {
  days: number;
  total: number;
  /** Groups past the per-day limit, counted together. */
  overflow: number;
  groups: PolicyReportGroup[];
  /** How many groups there are in all, including those past `POLICY_REPORT_TOP`. */
  groupCount: number;
}

/** Directives a browser can report; anything else is not a real report. */
const DIRECTIVES = new Set([
  'default-src',
  'script-src',
  'script-src-elem',
  'script-src-attr',
  'style-src',
  'style-src-elem',
  'style-src-attr',
  'img-src',
  'font-src',
  'connect-src',
  'media-src',
  'object-src',
  'frame-src',
  'child-src',
  'worker-src',
  'manifest-src',
  'frame-ancestors',
  'form-action',
  'base-uri',
  'navigate-to',
  'require-trusted-types-for',
  'trusted-types',
  'fenced-frame-src',
  'prefetch-src',
]);
const KEYWORDS = new Set(['inline', 'eval', 'wasm-eval', 'trusted-types-policy', 'trusted-types-sink']);
const SCHEMES = new Set([
  'data',
  'blob',
  'filesystem',
  'about',
  'chrome-extension',
  'moz-extension',
  'safari-extension',
]);
const ID_SEGMENT =
  /^(\d+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{16,}|[A-Za-z0-9_-]{24,})$/i;

const text = (value: unknown, max = 2048) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** The directive name, without its source list (`script-src 'self'` -> `script-src`), or '' when it is not one. */
export function normalizeDirective(value: unknown): string {
  const name = text(value, 100).split(/\s+/)[0]?.toLowerCase() ?? '';
  return DIRECTIVES.has(name) ? name : '';
}

/**
 * What was blocked, as an origin or a keyword, or '' when it cannot be read. Browsers send a full URL, a keyword, or
 * just a scheme; only the origin of a URL is kept.
 */
export function normalizeBlocked(value: unknown, pageOrigin: string | null): string {
  const raw = text(value).toLowerCase();
  if (!raw) return '';
  if (KEYWORDS.has(raw)) return raw;
  const scheme = raw.replace(/:$/, '');
  if (SCHEMES.has(scheme)) return scheme;
  try {
    const url = new URL(raw);
    if (SCHEMES.has(url.protocol.replace(/:$/, ''))) return url.protocol.replace(/:$/, '');
    if (url.protocol !== 'http:' && url.protocol !== 'https:' && url.protocol !== 'wss:' && url.protocol !== 'ws:')
      return 'other';
    return pageOrigin && url.origin === pageOrigin ? 'self' : url.origin;
  } catch {
    return 'other';
  }
}

/** The page path of the report, ids replaced by `:id`, at most 8 segments; '' when the page is not a URL. */
export function normalizePage(value: unknown): { page: string; origin: string | null } {
  try {
    const url = new URL(text(value));
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return { page: '', origin: null };
    const segments = url.pathname
      .split('/')
      .filter(Boolean)
      .slice(0, 8)
      .map((encoded) => {
        let segment = encoded;
        try {
          segment = decodeURIComponent(encoded);
        } catch {
          // A broken escape stays as sent; the character filter below still applies.
        }
        return ID_SEGMENT.test(segment) ? ':id' : segment.slice(0, 40).replace(/[^A-Za-z0-9._~-]/g, '_');
      });
    return { page: `/${segments.join('/')}`, origin: url.origin };
  } catch {
    return { page: '', origin: null };
  }
}

function fromBody(body: Record<string, unknown>, legacy: boolean, allowedOrigin: string | null): PolicyReport | null {
  const directive = normalizeDirective(
    legacy
      ? (body['effective-directive'] ?? body['violated-directive'])
      : (body.effectiveDirective ?? body.violatedDirective),
  );
  const { page, origin } = normalizePage(legacy ? body['document-uri'] : body.documentURL);
  // A report about another site's page is not ours to count.
  if (allowedOrigin && origin !== allowedOrigin) return null;
  const blocked = normalizeBlocked(legacy ? body['blocked-uri'] : body.blockedURL, origin);
  // Report-only and browser-extension noise is still a report, but a report without these three is not usable.
  if (!directive || !blocked || !page) return null;
  return { directive, blocked, page };
}

const record = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/**
 * Read the reports in one request body. Accepts both formats browsers send:
 * - `application/csp-report` (the `report-uri` directive): `{ "csp-report": { "document-uri": …, … } }`
 * - `application/reports+json` (the Reporting API, `report-to`): `[{ "type": "csp-violation", "body": { … } }, …]`
 * Anything else, and reports of other types, are ignored. At most `POLICY_REPORTS_PER_REQUEST` are read. With
 * `allowedOrigin`, only reports about pages of that origin are kept.
 */
export function parsePolicyReports(payload: unknown, allowedOrigin: string | null = null): PolicyReport[] {
  if (record(payload) && record(payload['csp-report'])) {
    const report = fromBody(payload['csp-report'], true, allowedOrigin);
    return report ? [report] : [];
  }
  if (!Array.isArray(payload)) return [];
  const reports: PolicyReport[] = [];
  for (const entry of payload.slice(0, POLICY_REPORTS_PER_REQUEST)) {
    if (!record(entry) || entry.type !== 'csp-violation' || !record(entry.body)) continue;
    const report = fromBody(entry.body, false, allowedOrigin);
    if (report) reports.push(report);
  }
  return reports;
}

/** The stored group name: the three parts joined by `|`, which none of them can contain. */
export const groupKey = (report: PolicyReport) => `${report.directive}|${report.blocked}|${report.page}`;

/** A stored group name back into its parts, or null when it is not one. */
export function parseGroupKey(key: string): PolicyReport | null {
  const parts = key.split('|');
  if (parts.length !== 3 || parts.some((part) => !part || part.length > 400)) return null;
  return { directive: parts[0], blocked: parts[1], page: parts[2] };
}

/**
 * Combine per-day counts into the groups shown, most reports first (then most recent). The overflow group is counted
 * on its own, never shown as a row.
 */
export function summarizePolicyReports(
  days: Array<{ counts: Record<string, number>; lastSeen: Record<string, number> }>,
  top: number = POLICY_REPORT_TOP,
): PolicyReportSummary {
  const groups = new Map<string, PolicyReportGroup>();
  let total = 0;
  let overflow = 0;
  for (const day of days) {
    for (const [key, count] of Object.entries(day.counts)) {
      if (!Number.isSafeInteger(count) || count < 1) continue;
      total += count;
      if (key === OVERFLOW_GROUP) {
        overflow += count;
        continue;
      }
      const parsed = parseGroupKey(key);
      if (!parsed) continue;
      const seen = day.lastSeen[key] ?? 0;
      const group = groups.get(key);
      if (group) {
        group.count += count;
        group.days += 1;
        group.lastSeen = Math.max(group.lastSeen, seen);
      } else groups.set(key, { ...parsed, count, days: 1, lastSeen: seen });
    }
  }
  const sorted = [...groups.values()].sort(
    (a, b) => b.count - a.count || b.lastSeen - a.lastSeen || groupKey(a).localeCompare(groupKey(b)),
  );
  return { days: POLICY_REPORT_DAYS, total, overflow, groups: sorted.slice(0, top), groupCount: sorted.length };
}
