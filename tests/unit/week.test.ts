import { describe, expect, it } from 'vitest';
import { buildWeek } from '../../src/features/week/model';

describe('your week', () => {
  it('keeps the past and next seven days and marks unreadable sections', () => {
    const now = Date.parse('2026-12-22T12:00:00Z');
    const week = buildWeek(
      {
        tasks: [
          { title: 'Old', status: 'completed', dueDate: null, completedAt: '2026-12-01T00:00:00Z' },
          { title: 'Done', status: 'completed', dueDate: null, completedAt: '2026-12-20T00:00:00Z' },
          { title: 'Late', status: 'open', dueDate: '2026-12-10', completedAt: null },
          { title: 'Far', status: 'open', dueDate: '2027-02-01', completedAt: null },
        ],
        events: [
          { title: 'Raid', startsAt: '2026-12-23T01:00:00Z' },
          { title: 'Gone', startsAt: '2026-12-01T01:00:00Z' },
        ],
        jobs: [{ title: 'Haul', status: 'taken', mine: true, updatedAt: now }],
        loans: null,
      },
      now,
    );
    expect(week.done).toEqual([{ text: 'Done', when: '2026-12-20' }]);
    expect(week.due).toEqual([{ text: 'Late', when: '2026-12-10' }]);
    expect(week.events).toEqual([{ text: 'Raid', when: '2026-12-23' }]);
    expect(week.jobs).toEqual([{ text: 'Haul', when: '' }]);
    expect(week.loans).toBeNull();
  });
});
