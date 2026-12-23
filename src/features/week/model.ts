/** A personal week (roadmap, dashboard #154): what you finished and what is coming up. */
const DAY = 86_400_000;

export type WeekSource = {
  tasks: { title: string; status: string; dueDate: string | null; completedAt: string | null }[] | null;
  events: { title: string; startsAt: string | null }[] | null;
  jobs: { title: string; status: string; mine: boolean; updatedAt: number }[] | null;
  loans: { other: string; owed: number; due: string | null; status: string }[] | null;
};
export type WeekLine = { text: string; when: string };
/** A null section could not be read; the page says so instead of showing it as empty. */
export type Week = Record<'done' | 'due' | 'events' | 'jobs' | 'loans', WeekLine[] | null>;

export function buildWeek(source: WeekSource, now: number): Week {
  const day = (time: number) => new Date(time).toISOString().slice(0, 10);
  const [past, today, ahead] = [day(now - 7 * DAY), day(now), day(now + 7 * DAY)];
  const { tasks, events, jobs, loans } = source;
  return {
    done: tasks && [
      ...tasks
        .filter((t) => t.status === 'completed' && t.completedAt && t.completedAt.slice(0, 10) >= past)
        .map((t) => ({ text: t.title, when: t.completedAt!.slice(0, 10) })),
      ...(jobs ?? [])
        .filter((j) => j.mine && j.status === 'done' && j.updatedAt >= now - 7 * DAY)
        .map((j) => ({ text: j.title, when: day(j.updatedAt) })),
    ],
    due:
      tasks &&
      tasks
        .filter((t) => t.status === 'open' && t.dueDate && t.dueDate <= ahead)
        .map((t) => ({ text: t.title, when: t.dueDate! }))
        .sort((a, b) => a.when.localeCompare(b.when)),
    events:
      events &&
      events
        .filter((e) => e.startsAt && e.startsAt.slice(0, 10) >= today && e.startsAt.slice(0, 10) <= ahead)
        .map((e) => ({ text: e.title, when: e.startsAt!.slice(0, 10) })),
    jobs: jobs && jobs.filter((j) => j.mine && j.status === 'taken').map((j) => ({ text: j.title, when: '' })),
    loans:
      loans &&
      loans
        .filter((l) => l.status === 'active')
        .map((l) => ({ text: `${l.other}: ${l.owed} Solari`, when: l.due ?? '' })),
  };
}
