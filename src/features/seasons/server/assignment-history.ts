import '../../../lib/assert-server';
import type { Season } from '../contracts';
import type { AssignmentHistory } from '../engine/assignment';
import { kindKey } from '../engine/kinds';
import { listSeasons, loadAssignment, loadMember } from './store';

const SEASONS = 3;
const RECENCY = [1, 0.5, 0.25];
const MIN_OBJECTIVES = 3;

/**
 * Pure part of #31: recency-weighted kind counts and completion-based target sizing from earlier seasons, newest first.
 * `completed` lists the challenge IDs the member finished in that season.
 */
export function historyFrom(
  earlier: Array<{ objectives: Record<string, { type: string; group?: string }>; completed: ReadonlySet<string> }>,
): AssignmentHistory {
  const kindCounts: Record<string, number> = {};
  let assigned = 0;
  let done = 0;
  earlier.slice(0, SEASONS).forEach((season, index) => {
    for (const [challengeId, kind] of Object.entries(season.objectives)) {
      const key = kindKey(kind as Parameters<typeof kindKey>[0]);
      kindCounts[key] = (kindCounts[key] ?? 0) + RECENCY[index];
      assigned += 1;
      if (season.completed.has(challengeId)) done += 1;
    }
  });
  const rate = assigned >= MIN_OBJECTIVES ? done / assigned : null;
  // Members who finished most of their objectives get a little more; those who finished few get a little less.
  const targetScale = rate === null ? 1 : rate >= 0.8 ? 1.15 : rate <= 0.25 ? 0.85 : 1;
  return { kindCounts, targetScale };
}

/** Reads the member's assignments and approved objectives from up to three finished seasons before `season`. */
export async function loadAssignmentHistory(
  season: Season,
  owner: string,
  now = Date.now(),
): Promise<AssignmentHistory> {
  try {
    const start = Date.parse(season.definition.startsAt);
    const earlier = (await listSeasons(0))
      .filter(
        (other) =>
          other.id !== season.id &&
          Date.parse(other.definition.endsAt) <= Math.min(start, now) &&
          Date.parse(other.definition.endsAt) > 0,
      )
      .sort((a, b) => Date.parse(b.definition.endsAt) - Date.parse(a.definition.endsAt))
      .slice(0, SEASONS);
    const rows = await Promise.all(
      earlier.map(async (other) => {
        const assignment = await loadAssignment(other.id, owner);
        if (!assignment) return null;
        const member = await loadMember(other.id, owner);
        const completed = new Set(
          member.progress.value.submissions
            .filter((submission) => submission.status === 'approved')
            .map((submission) => submission.challengeId),
        );
        return { objectives: assignment.objectives, completed };
      }),
    );
    return historyFrom(rows.filter((row): row is NonNullable<typeof row> => row !== null));
  } catch {
    // History only adds variety; a plan without it is still valid.
    return {};
  }
}
