import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ReportTrendsCard } from '../../../src/features/moderation/components/report-trends';
import {
  parseTrendField,
  summarizeReportTrends,
  trendDayKeys,
  trendSlot,
  type LocalParts,
  type ReportTrendBucket,
} from '../../../src/features/moderation/trends';

/* #210: report trends shaped in the reader's local time. */
const NOW = Date.parse('2027-06-15T12:30:00.000Z');
const H = 3_600_000;
const D = 86_400_000;
/** A fixed zone two hours behind UTC, like a reader in the Americas. */
const zone =
  (offsetHours: number): LocalParts =>
  (ms) => {
    const shifted = new Date(ms + offsetHours * H);
    return {
      hour: shifted.getUTCHours(),
      weekday: shifted.getUTCDay(),
      date: shifted.toISOString().slice(0, 10),
    };
  };
const bucket = (hour: number, type: ReportTrendBucket['type'], count: number): ReportTrendBucket => ({
  hour,
  type,
  count,
});

describe('report trend slots', () => {
  it('files a report under its UTC day and hour', () => {
    expect(trendSlot('2027-06-15T23:59:59.000Z', 'listing-report')).toEqual({
      day: '2027-06-15',
      field: '23:listing-report',
    });
    expect(parseTrendField('2027-06-15', '23:listing-report', '4')).toEqual({
      hour: Date.parse('2027-06-15T23:00:00.000Z'),
      type: 'listing-report',
      count: 4,
    });
  });

  it('refuses damaged fields and counts', () => {
    expect(parseTrendField('2027-06-15', '24:player-report', '1')).toBeNull();
    expect(parseTrendField('2027-06-15', '05:unknown', '1')).toBeNull();
    expect(parseTrendField('2027-06-15', '05:player-report', '0')).toBeNull();
    expect(parseTrendField('2027-06-15', '05:player-report', '1.5')).toBeNull();
    expect(parseTrendField('bad', '05:player-report', '1')).toBeNull();
  });

  it('reads today and the 90 days before', () => {
    const keys = trendDayKeys(NOW);
    expect(keys).toHaveLength(91);
    expect(keys[0]).toBe('2027-06-15');
    expect(keys[90]).toBe('2027-03-17');
  });
});

describe('summarizeReportTrends', () => {
  const trends = {
    days: 90,
    buckets: [
      bucket(Date.parse('2027-06-15T01:00:00.000Z'), 'player-report', 3),
      bucket(Date.parse('2027-06-14T20:00:00.000Z'), 'player-report', 1),
      bucket(Date.parse('2027-06-14T20:00:00.000Z'), 'assistance-abuse', 2),
      // Outside the window: never counted.
      bucket(NOW - 91 * D, 'player-report', 50),
    ],
  };

  it('folds counts into local hours, weekdays and days', () => {
    const summary = summarizeReportTrends(trends, 'all', NOW, zone(-2));
    expect(summary.total).toBe(6);
    expect(summary.byType).toEqual({ 'player-report': 4, 'listing-report': 0, 'assistance-abuse': 2 });
    // 01:00 UTC is 23:00 the day before at UTC-2; 20:00 UTC is 18:00.
    expect(summary.byHour[23]).toBe(3);
    expect(summary.byHour[18]).toBe(3);
    expect(summary.busiestHour).toBe(18);
    // Both fall on Monday 2027-06-14 locally.
    expect(summary.byWeekday[1]).toBe(6);
    expect(summary.busiestWeekday).toBe(1);
    expect(summary.byDay).toHaveLength(90);
    expect(summary.byDay.at(-1)).toEqual({ date: '2027-06-15', count: 0 });
    expect(summary.byDay.at(-2)).toEqual({ date: '2027-06-14', count: 6 });
  });

  it('filters by category and keeps the per-type totals for the whole window', () => {
    const summary = summarizeReportTrends(trends, 'assistance-abuse', NOW, zone(0));
    expect(summary.total).toBe(2);
    expect(summary.byHour[20]).toBe(2);
    expect(summary.byType['player-report']).toBe(4);
  });

  it('has no busiest hour or day without reports', () => {
    const summary = summarizeReportTrends({ days: 90, buckets: [] }, 'all', NOW, zone(0));
    expect(summary).toMatchObject({ total: 0, busiestHour: null, busiestWeekday: null });
  });

  it('never lists a local date twice around a daylight-saving change', () => {
    // A zone that jumps forward an hour halfway through the window.
    const switchAt = NOW - 45 * D;
    const dst: LocalParts = (ms) => zone(ms < switchAt ? -5 : -4)(ms);
    const dates = summarizeReportTrends({ days: 90, buckets: [] }, 'all', NOW, dst).byDay.map((day) => day.date);
    expect(new Set(dates).size).toBe(dates.length);
  });
});

describe('ReportTrendsCard', () => {
  it('renders the heading and filter before the local-time charts', () => {
    const html = renderToStaticMarkup(
      createElement(ReportTrendsCard, { trends: { since: null, days: 90, buckets: [] } }),
    );
    expect(html).toContain('Report trends');
    expect(html).toContain('<option value="assistance-abuse">');
    // Local times depend on the reader's clock, so the server render shows the waiting text only.
    expect(html).toContain('Preparing local-time report trends');
    expect(html).not.toContain('By hour of the day');
  });
});
