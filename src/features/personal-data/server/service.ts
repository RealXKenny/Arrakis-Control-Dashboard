import '../../../lib/assert-server';
import { readPersonalTasks, erasePersonalTasks } from '../../tasks/server/store';
import { readPrivacy, erasePrivacy } from '../../privacy/server/store';
import { emptyPrivacy, type PrivacyRecord } from '../../privacy/model';
import type { TaskRecord } from '../../tasks/model';
import { AppError } from '../../../lib/errors';
import { dataExportSchema, dataSummarySchema, type DataScope, type ScopeSummary } from '../model';
import { readActivityViews, eraseActivityViews } from '../../activity-views/server/store';
import type { ActivityRecord } from '../../activity-views/model';
import { clearJournal, erasePlanner, readJournal, readPlanner } from '../../progression/server/store';
import type { PlannerRecord } from '../../progression/model';
import type { JournalRecord } from '../../progression/journal';

/**
 * Planner and journal records belong to the account plus the linked character confirmed for this request. Without a
 * confirmed character those scopes are reported as unavailable and never read, exported or erased.
 */
type Character = string | null | undefined;

function viewsSummary(record: ActivityRecord): ScopeSummary {
  return { scope: 'views', revision: record.revision, entries: record.views.length, snapshots: 0 };
}
function tasksSummary(record: TaskRecord): ScopeSummary {
  return { scope: 'tasks', revision: record.revision, entries: record.tasks.length, snapshots: 0 };
}
function sharingSummary(record: PrivacyRecord): ScopeSummary {
  const empty = emptyPrivacy();
  return {
    scope: 'sharing',
    revision: record.revision,
    entries: Object.keys(empty.drafts).filter(
      (key) =>
        JSON.stringify(record.drafts[key as keyof typeof empty.drafts]) !==
        JSON.stringify(empty.drafts[key as keyof typeof empty.drafts]),
    ).length,
    snapshots: Object.values(record.publications).filter(Boolean).length,
  };
}
function plannerSummary(record: PlannerRecord): ScopeSummary {
  const entries =
    record.goals.length +
    record.research.length +
    record.builds.length +
    record.recipes.length +
    record.journeyPins.length +
    record.checklist.length +
    record.notes.length;
  return { scope: 'planner', revision: record.revision, entries, snapshots: 0 };
}
function journalSummary(record: JournalRecord): ScopeSummary {
  return { scope: 'journal', revision: record.revision, entries: record.snapshots.length, snapshots: 0 };
}
const unavailableSummary = (scope: 'planner' | 'journal'): ScopeSummary => ({
  scope,
  revision: null,
  entries: 0,
  snapshots: 0,
  unavailable: true,
});
function requireCharacter(character: Character): string {
  if (!character)
    throw new AppError(
      'Your linked character could not be confirmed, so progression data was not changed. Reload the summary.',
      409,
      'CHARACTER_UNAVAILABLE',
      true,
    );
  return character;
}

export async function summarizePersonalData(owner: string, character?: Character) {
  const [tasks, sharing, views, planner, journal] = await Promise.all([
    readPersonalTasks(owner),
    readPrivacy(owner),
    readActivityViews(owner),
    character ? readPlanner(owner, character).then(plannerSummary) : unavailableSummary('planner'),
    character ? readJournal(owner, character).then(journalSummary) : unavailableSummary('journal'),
  ]);
  return dataSummarySchema.parse({
    checkedAt: new Date().toISOString(),
    scopes: [tasksSummary(tasks), sharingSummary(sharing), viewsSummary(views), planner, journal],
  });
}

async function readScope(owner: string, scope: DataScope, character: Character) {
  switch (scope) {
    case 'tasks':
      return readPersonalTasks(owner);
    case 'sharing':
      return readPrivacy(owner);
    case 'views':
      return readActivityViews(owner);
    case 'planner':
      return readPlanner(owner, requireCharacter(character));
    case 'journal':
      return readJournal(owner, requireCharacter(character));
  }
}

export async function exportPersonalData(
  owner: string,
  selections: { scope: DataScope; revision: string | null }[],
  character?: Character,
) {
  const records = await Promise.all(
    selections.map(async ({ scope, revision }) => {
      const current = await readScope(owner, scope, character);
      if (current.revision !== revision)
        throw new AppError(
          'Personal data changed. Reload the summary before exporting.',
          409,
          'PERSONAL_DATA_CONFLICT',
          true,
        );
      if (scope === 'tasks') {
        const record = current as TaskRecord;
        return { scope, data: { schemaVersion: record.schemaVersion, revision: record.revision, tasks: record.tasks } };
      }
      if (scope === 'views') {
        const record = current as ActivityRecord;
        return { scope, data: { schemaVersion: record.schemaVersion, revision: record.revision, views: record.views } };
      }
      if (scope === 'planner') return { scope, data: current as PlannerRecord };
      if (scope === 'journal') return { scope, data: current as JournalRecord };
      const record = current as PrivacyRecord;
      return {
        scope,
        data: {
          schemaVersion: record.schemaVersion,
          revision: record.revision,
          drafts: record.drafts,
          publications: record.publications,
        },
      };
    }),
  );
  const exported = dataExportSchema.parse({
    format: 'arrakis-personal-data',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    records,
  });
  const text = JSON.stringify(exported);
  if (Buffer.byteLength(text) > 524288)
    throw new AppError(
      'Export exceeds the supported download bound. Export fewer scopes at a time.',
      413,
      'EXPORT_TOO_LARGE',
      true,
    );
  return exported;
}

export async function erasePersonalData(
  owner: string,
  scope: DataScope,
  revision: string | null,
  character?: Character,
) {
  switch (scope) {
    case 'tasks':
      return tasksSummary(await erasePersonalTasks(owner, revision));
    case 'sharing':
      return sharingSummary(await erasePrivacy(owner, revision));
    case 'views':
      return viewsSummary(await eraseActivityViews(owner, revision));
    case 'planner':
      return plannerSummary(await erasePlanner(owner, requireCharacter(character), revision));
    case 'journal':
      return journalSummary(await clearJournal(owner, requireCharacter(character), revision));
  }
}
