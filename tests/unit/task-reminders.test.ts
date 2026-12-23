import { describe, expect, it } from 'vitest';
import type { PersonalTask } from '../../src/features/tasks/model';
import { dueSummary, easternMoment, goalSummary } from '../../src/features/tasks/reminders';

const task = (extra: Partial<PersonalTask>): PersonalTask => ({
  id: '11111111-1111-4111-8111-111111111111',
  kind: 'task',
  title: 'Refill water',
  notes: '',
  priority: 'normal',
  dueDate: null,
  target: { type: 'none' },
  status: 'open',
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  completedAt: null,
  ...extra,
});

describe('task reminders', () => {
  it('reads the Eastern day, hour and Monday', () => {
    expect(easternMoment(Date.parse('2026-12-28T14:30:00Z'))).toEqual({ day: '2026-12-28', hour: 9, monday: true });
    expect(easternMoment(Date.parse('2026-12-29T02:00:00Z'))).toMatchObject({ day: '2026-12-28', monday: true });
  });

  it('lists open tasks due today or earlier', () => {
    const tasks = [
      task({ dueDate: '2026-12-27' }),
      task({ title: 'Later', dueDate: '2027-01-01' }),
      task({ title: 'Done', dueDate: '2026-12-27', status: 'completed' }),
    ];
    expect(dueSummary(tasks, '2026-12-28')).toBe('• Refill water (2026-12-27)');
    expect(dueSummary([], '2026-12-28')).toBeNull();
  });

  it('counts finished tasks under each open goal', () => {
    const goal = task({ id: '22222222-2222-4222-8222-222222222222', kind: 'goal', title: 'Build a base' });
    const linked = { target: { type: 'goal' as const, ref: goal.id } };
    expect(goalSummary([goal, task(linked), task({ ...linked, status: 'completed' })])).toBe('• Build a base: 1/2');
    expect(goalSummary([task({})])).toBeNull();
  });
});
