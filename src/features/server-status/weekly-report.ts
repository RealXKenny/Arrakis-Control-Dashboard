/** The owners' weekly health and resource report (roadmap d212, d317). */
export type WeeklyReportInput = {
  uptimeHours: number;
  memoryMb: number;
  cpuHours: number;
  requests: number;
  failed: number;
  redisPercent: number | null;
  workers: number;
  failingWorkers: string[];
};

/** Monday from 13:00 UTC; the key names the day, so one instance sends it once. */
export function reportDay(now: number): string | null {
  const date = new Date(now);
  return date.getUTCDay() === 1 && date.getUTCHours() >= 13 ? date.toISOString().slice(0, 10) : null;
}

export function weeklyReportText(input: WeeklyReportInput): string {
  const share = input.requests ? Math.round((input.failed / input.requests) * 1000) / 10 : 0;
  return [
    '**Arrakis Control dashboard: weekly health report**',
    input.failingWorkers.length
      ? `⚠️ Background jobs failing: ${input.failingWorkers.join(', ')}`
      : `✅ All ${input.workers} background jobs ran fine on their last try.`,
    `Requests since the last restart: ${input.requests} (${share}% failed)`,
    `Running for ${Math.round(input.uptimeHours)} hours, using ${Math.round(input.memoryMb)} MB of memory and ${input.cpuHours.toFixed(1)} processor hours.`,
    input.redisPercent === null ? 'Redis memory: not reported.' : `Redis memory: ${input.redisPercent}% used.`,
  ].join('\n');
}
