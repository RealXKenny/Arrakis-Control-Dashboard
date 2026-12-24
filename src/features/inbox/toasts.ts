/** How many notices stack at once, and how many alert ids are remembered as already shown. */
const MOST_AT_ONCE = 3;
const REMEMBERED = 200;

/** The waiting alerts that have not popped up yet (urgent first), and the list of shown ids to keep. */
export function newToasts<T extends { id: string; priority: string }>(waiting: T[], stored: string) {
  const seen = new Set(stored.split('\n').filter(Boolean));
  const shown = waiting
    .filter((alert) => !seen.has(alert.id))
    .sort((a, b) => Number(b.priority === 'urgent') - Number(a.priority === 'urgent'))
    .slice(0, MOST_AT_ONCE);
  return { shown, seen: [...seen, ...shown.map((alert) => alert.id)].slice(-REMEMBERED).join('\n') };
}
