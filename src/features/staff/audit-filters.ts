import { easternMidnight, nextEasternMidnight } from '../../lib/time/eastern';
import { z } from 'zod';

/**
 * Audit log filters and CSV export (#151, March 2027 roadmap). Browser-safe: the audit page, the list API and the
 * export API all parse the same query string with {@link parseAuditFilters}, so the page address, the rows on screen
 * and the downloaded file always describe one filtered list.
 *
 * Dates are New York calendar days (`YYYY-MM-DD`), inclusive at both ends, because audit timestamps are stored in UTC
 * and a staff review usually covers whole days. The page labels them as ET.
 */

/** Most rows a list or an export can return. The log keeps at most 10,000 events (AUDIT_LOG_MAX_ENTRIES default). */
export const AUDIT_MAX_ROWS = 500;
/** Rows the page shows when the address names no limit. */
export const AUDIT_DEFAULT_ROWS = 200;
/** How many stored events one request reads (newest first) before filtering by action, person and outcome. */
export const AUDIT_SCAN_LIMIT = 5000;

const DAY_MS = 86_400_000;
const isoDay = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && dayStart(value) !== null, 'Invalid date');

const filterSchema = z
  .object({
    /** Part of the event (action) name, e.g. `staff.member` or `auth.login`. */
    q: z.string().trim().max(64).optional(),
    /** Discord user ID of the person who acted. */
    actor: z
      .string()
      .trim()
      .regex(/^\d{0,25}$/)
      .optional(),
    outcome: z.enum(['success', 'failure', 'denied']).optional(),
    /** First New York day included. */
    from: isoDay.optional(),
    /** Last New York day included. */
    to: isoDay.optional(),
    limit: z.coerce.number().int().min(1).max(AUDIT_MAX_ROWS).optional(),
  })
  .refine((value) => !value.from || !value.to || value.from <= value.to, {
    message: 'The start date must be on or before the end date.',
    path: ['to'],
  });

export type AuditFilters = {
  q?: string;
  actor?: string;
  outcome?: 'success' | 'failure' | 'denied';
  from?: string;
  to?: string;
  limit?: number;
};

/** Start of a `YYYY-MM-DD` New York day in epoch milliseconds, or null when the text is not a real calendar date. */
function dayStart(value: string): number | null {
  const ms = Date.parse(`${value}T12:00:00Z`);
  if (Number.isNaN(ms)) return null;
  // `Date.parse` rolls 2027-02-31 over to March; refuse it rather than silently widening a review window.
  if (new Date(ms).toISOString().slice(0, 10) !== value) return null;
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  return easternMidnight(year, month, day);
}

/**
 * Parse audit filters from a query string or `URLSearchParams`. Empty values count as "not set", so a form that
 * submits blank fields and an address without them mean the same list. Unknown parameters are ignored.
 *
 * @returns the filters, or null when any value is invalid (the API answers 400, the page starts unfiltered).
 */
export function parseAuditFilters(params: URLSearchParams | Record<string, string | string[] | undefined>) {
  const entries =
    params instanceof URLSearchParams
      ? [...params.entries()]
      : Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value] as const);
  const raw: Record<string, string> = {};
  for (const [key, value] of entries) {
    if (typeof value === 'string' && value.trim() !== '' && !(key in raw)) raw[key] = value;
  }
  const parsed = filterSchema.safeParse(raw);
  if (!parsed.success) return null;
  const out: AuditFilters = {};
  if (parsed.data.q) out.q = parsed.data.q.toLowerCase();
  if (parsed.data.actor) out.actor = parsed.data.actor;
  if (parsed.data.outcome) out.outcome = parsed.data.outcome;
  if (parsed.data.from) out.from = parsed.data.from;
  if (parsed.data.to) out.to = parsed.data.to;
  if (parsed.data.limit) out.limit = parsed.data.limit;
  return out;
}

/** The query string (with a leading `?`, or empty) for a set of filters, in a fixed parameter order. */
export function auditFiltersToQuery(filters: AuditFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.actor) params.set('actor', filters.actor);
  if (filters.outcome) params.set('outcome', filters.outcome);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.limit) params.set('limit', String(filters.limit));
  const query = params.toString();
  return query ? `?${query}` : '';
}

/** The stored-score window (epoch ms, inclusive) that the date filters cover. */
export function auditWindow(filters: AuditFilters): { min: number; max: number } {
  const from = filters.from ? dayStart(filters.from) : null;
  const to = filters.to ? dayStart(filters.to) : null;
  return {
    min: from ?? 0,
    // The whole last day is included: up to (but not including) the next midnight. Stored scores carry a sub-ms
    // sequence fraction, so stop just below the next day's first millisecond.
    max: to === null ? Number.MAX_SAFE_INTEGER : nextEasternMidnight(to + DAY_MS / 2) - 0.001,
  };
}

type FilterableEvent = { at: string; event: string; outcome: string; actor?: string };

/** Whether one stored event passes the action, person, outcome and date filters. */
export function matchesAuditFilters(event: FilterableEvent, filters: AuditFilters): boolean {
  if (filters.q && !event.event.toLowerCase().includes(filters.q)) return false;
  if (filters.actor && event.actor !== filters.actor) return false;
  if (filters.outcome && event.outcome !== filters.outcome) return false;
  if (filters.from || filters.to) {
    const at = Date.parse(event.at);
    const { min, max } = auditWindow(filters);
    if (Number.isNaN(at) || at < min || at > max) return false;
  }
  return true;
}

type CsvEvent = FilterableEvent & { id: string; data?: Record<string, string | number | boolean> };

/**
 * One CSV cell. Quotes every value (RFC 4180) and defuses spreadsheet formulas: a cell that starts with `=`, `+`,
 * `-`, `@`, tab or carriage return gets a leading apostrophe, so opening an export in Excel or Sheets can never run
 * text that a member managed to get into an audit detail (for example a display name).
 */
export function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * The CSV document for an exported list: a header row, then one row per event in the order given (newest first).
 * Columns match the page table (When, Event, Outcome, By, Details) plus the event ID for cross-referencing. Network
 * addresses are left out on purpose: the page does not show them and a spreadsheet is easy to pass around.
 */
export function auditCsv(events: CsvEvent[]): string {
  const rows = [['id', 'at_utc', 'event', 'outcome', 'actor', 'details']];
  for (const event of events) {
    const details = event.data
      ? Object.entries(event.data)
          .map(([key, value]) => `${key}=${String(value)}`)
          .join('; ')
      : '';
    rows.push([event.id, event.at, event.event, event.outcome, event.actor ?? '', details]);
  }
  // CRLF line endings and a BOM so Excel opens UTF-8 names correctly.
  return `﻿${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;
}
