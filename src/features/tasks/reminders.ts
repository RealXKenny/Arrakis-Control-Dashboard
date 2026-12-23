import type { PersonalTask } from './model';

/**
 * Discord reminders from personal tasks (roadmap b209, d293) and the weekly goals summary (b208). Dates are calendar
 * days in Eastern time, like the rest of the dashboard's schedules.
 */
export function easternMoment(now: number) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  }).formatToParts(new Date(now));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return {
    day: `${get('year')}-${get('month')}-${get('day')}`,
    hour: Number(get('hour')),
    monday: get('weekday') === 'Mon',
  };
}

const lines = (entries: string[]) => entries.slice(0, 8).join('\n').slice(0, 800);

/** Open tasks due today or earlier, or null when there are none. */
export function dueSummary(tasks: readonly PersonalTask[], day: string): string | null {
  const due = tasks.filter((task) => task.status === 'open' && task.dueDate !== null && task.dueDate <= day);
  return due.length ? lines(due.map((task) => `• ${task.title} (${task.dueDate})`)) : null;
}

/** Progress of each open goal: its linked tasks that are finished, or null without open goals. */
export function goalSummary(tasks: readonly PersonalTask[]): string | null {
  const goals = tasks.filter((task) => task.kind === 'goal' && task.status === 'open');
  if (!goals.length) return null;
  return lines(
    goals.map((goal) => {
      const linked = tasks.filter((task) => task.target.type === 'goal' && task.target.ref === goal.id);
      const done = linked.filter((task) => task.status === 'completed').length;
      return linked.length ? `• ${goal.title}: ${done}/${linked.length}` : `• ${goal.title}`;
    }),
  );
}
