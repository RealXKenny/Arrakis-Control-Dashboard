/**
 * Whole years since `date` (`YYYY-MM-DD`) during the fortnight that starts on the anniversary, or 0 outside it
 * (roadmap d306).
 */
export function anniversaryYears(date: string | undefined, now = new Date()): number {
  if (!date) return 0;
  const start = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return 0;
  for (const year of [now.getUTCFullYear(), now.getUTCFullYear() - 1]) {
    const day = Date.UTC(year, start.getUTCMonth(), start.getUTCDate());
    const since = now.getTime() - day;
    if (since >= 0 && since < 14 * 86_400_000) return Math.max(0, year - start.getUTCFullYear());
  }
  return 0;
}
