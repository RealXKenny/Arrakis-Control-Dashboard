import { describe, expect, it } from 'vitest';
import { reportDay, weeklyReportText } from '../../src/features/server-status/weekly-report';

const input = {
  uptimeHours: 30,
  memoryMb: 512,
  cpuHours: 1.25,
  requests: 200,
  failed: 3,
  redisPercent: 41,
  workers: 20,
  failingWorkers: [],
};

describe('weekly report', () => {
  it('is due on Monday afternoon only', () => {
    expect(reportDay(Date.parse('2026-12-28T13:00:00Z'))).toBe('2026-12-28');
    expect(reportDay(Date.parse('2026-12-28T12:59:00Z'))).toBeNull();
    expect(reportDay(Date.parse('2026-12-29T14:00:00Z'))).toBeNull();
  });

  it('says what failed and what it uses', () => {
    expect(weeklyReportText(input)).toContain('All 20 background jobs');
    expect(weeklyReportText(input)).toContain('(1.5% failed)');
    expect(weeklyReportText({ ...input, failingWorkers: ['web-push'], redisPercent: null })).toContain('web-push');
  });
});
