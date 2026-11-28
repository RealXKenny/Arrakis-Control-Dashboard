import { beforeEach, expect, it, vi } from 'vitest';
import { emptyTasks } from '../../../src/features/tasks/model';
import { emptyPrivacy } from '../../../src/features/privacy/model';
import { emptyActivities } from '../../../src/features/activity-views/model';
import { emptyPlanner } from '../../../src/features/progression/model';
import { emptyJournal } from '../../../src/features/progression/journal';
vi.mock('../../../src/features/activity-views/server/store', () => ({
  readActivityViews: vi.fn(async () => emptyActivities()),
  eraseActivityViews: vi.fn(async () => emptyActivities()),
}));
const state = vi.hoisted(() => ({
  tasks: vi.fn(),
  sharing: vi.fn(),
  eraseTasks: vi.fn(),
  eraseSharing: vi.fn(),
  planner: vi.fn(),
  journal: vi.fn(),
  erasePlanner: vi.fn(),
  clearJournal: vi.fn(),
}));
vi.mock('../../../src/features/progression/server/store', () => ({
  readPlanner: state.planner,
  readJournal: state.journal,
  erasePlanner: state.erasePlanner,
  clearJournal: state.clearJournal,
}));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/features/tasks/server/store', () => ({
  readPersonalTasks: state.tasks,
  erasePersonalTasks: state.eraseTasks,
}));
vi.mock('../../../src/features/privacy/server/store', () => ({
  readPrivacy: state.sharing,
  erasePrivacy: state.eraseSharing,
}));
import {
  exportPersonalData,
  summarizePersonalData,
  erasePersonalData,
} from '../../../src/features/personal-data/server/service';
beforeEach(() => {
  vi.clearAllMocks();
  state.tasks.mockResolvedValue(emptyTasks());
  state.sharing.mockResolvedValue(emptyPrivacy());
  state.eraseTasks.mockResolvedValue(emptyTasks());
  state.eraseSharing.mockResolvedValue(emptyPrivacy());
  state.planner.mockResolvedValue(emptyPlanner());
  state.journal.mockResolvedValue(emptyJournal());
});
it('exports explicit stored-data projections without routing identifiers, raw keys or game snapshots', async () => {
  const privacy = { ...emptyPrivacy(), shareId: 'a'.repeat(64) };
  privacy.drafts.profile.about = 'Private chosen note';
  state.sharing.mockResolvedValue(privacy);
  const data = await exportPersonalData('self', [{ scope: 'sharing', revision: null }]);
  expect(data.records).toHaveLength(1);
  expect(JSON.stringify(data)).toContain('Private chosen note');
  expect(JSON.stringify(data)).not.toMatch(/shareId|arrakis:|session|inventory|controller/);
  expect(state.tasks).not.toHaveBeenCalled();
  expect(state.sharing).toHaveBeenCalledWith('self');
});
it('refuses stale exports and propagates unavailable storage without returning a partial file', async () => {
  state.tasks.mockResolvedValue({ ...emptyTasks(), revision: '10a92e9c-767d-4191-aec2-c1c288c6823b' });
  await expect(exportPersonalData('self', [{ scope: 'tasks', revision: null }])).rejects.toMatchObject({
    statusCode: 409,
  });
  state.sharing.mockRejectedValue(new Error('Unavailable'));
  await expect(summarizePersonalData('self')).rejects.toThrow();
});
it('deletes exactly one chosen scope without touching the other source', async () => {
  expect(await erasePersonalData('self', 'tasks', null)).toMatchObject({ scope: 'tasks', entries: 0 });
  expect(state.eraseTasks).toHaveBeenCalledWith('self', null);
  expect(state.eraseSharing).not.toHaveBeenCalled();
  expect(await erasePersonalData('self', 'sharing', null)).toMatchObject({
    scope: 'sharing',
    entries: 0,
    snapshots: 0,
  });
});
it('summarizes, exports and erases progression records only for the confirmed linked character', async () => {
  const revision = '5d1c0c8e-4a43-4a10-9f6b-0c3f7e0a1b2c';
  const planner = {
    ...emptyPlanner(),
    revision,
    notes: [
      {
        id: '6f1d2a4b-9c3e-4f5a-8b7c-1d2e3f4a5b6c',
        title: 'Private notebook entry',
        body: 'Spice route notes',
        tags: [],
        links: [],
        createdAt: '2026-11-01T00:00:00.000Z',
        updatedAt: '2026-11-01T00:00:00.000Z',
      },
    ],
  };
  state.planner.mockResolvedValue(planner);
  const linked = await summarizePersonalData('self', '4242');
  expect(linked.scopes.find((s) => s.scope === 'planner')).toMatchObject({ revision, entries: 1 });
  expect(state.planner).toHaveBeenCalledWith('self', '4242');

  state.planner.mockClear();
  state.journal.mockClear();
  const unlinked = await summarizePersonalData('self', null);
  expect(unlinked.scopes.find((s) => s.scope === 'journal')).toMatchObject({ unavailable: true, entries: 0 });
  expect(state.planner).not.toHaveBeenCalled();
  expect(state.journal).not.toHaveBeenCalled();

  const exported = await exportPersonalData('self', [{ scope: 'planner', revision }], '4242');
  expect(JSON.stringify(exported)).toContain('Spice route notes');
  expect(JSON.stringify(exported)).not.toContain('4242');
  await expect(exportPersonalData('self', [{ scope: 'planner', revision }], null)).rejects.toMatchObject({
    statusCode: 409,
  });

  state.erasePlanner.mockResolvedValue({ ...emptyPlanner(), revision: '7a2b3c4d-5e6f-4a1b-8c2d-3e4f5a6b7c8d' });
  expect(await erasePersonalData('self', 'planner', revision, '4242')).toMatchObject({ scope: 'planner', entries: 0 });
  expect(state.erasePlanner).toHaveBeenCalledWith('self', '4242', revision);
  state.clearJournal.mockResolvedValue({ ...emptyJournal(), revision: '8b3c4d5e-6f7a-4b2c-9d3e-4f5a6b7c8d9e' });
  expect(await erasePersonalData('self', 'journal', null, '4242')).toMatchObject({ scope: 'journal', entries: 0 });
  expect(state.clearJournal).toHaveBeenCalledWith('self', '4242', null);
  await expect(erasePersonalData('self', 'journal', null, null)).rejects.toMatchObject({ statusCode: 409 });
  expect(state.eraseTasks).not.toHaveBeenCalled();
});
