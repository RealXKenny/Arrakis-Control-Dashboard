import { describe, expect, it } from 'vitest';
import { activityReport } from '../../src/features/guilds/activity';
import { applyDues, emptyDues, type DuesInput } from '../../src/features/guilds/dues';

const change = (dues: ReturnType<typeof emptyDues>, input: Record<string, unknown>) =>
  applyDues(dues, { revision: null, ...input } as DuesInput);

describe('guild dues and activity', () => {
  it('adds members once, records months paid and keeps twelve', () => {
    let dues = change(emptyDues('g'), { action: 'add', name: 'Chani' })!;
    expect(change(dues, { action: 'add', name: 'Chani' })).toBeNull();
    expect(change(dues, { action: 'paid', name: 'Paul', month: '2026-12', paid: true })).toBeNull();
    for (let month = 1; month <= 12; month++)
      dues = change(dues, {
        action: 'paid',
        name: 'Chani',
        month: `2026-${String(month).padStart(2, '0')}`,
        paid: true,
      })!;
    dues = change(dues, { action: 'paid', name: 'Chani', month: '2027-01', paid: true })!;
    expect(dues.members[0]!.paid).toHaveLength(12);
    expect(dues.members[0]!.paid.at(-1)).toBe('2027-01');
    expect(change(dues, { action: 'remove', name: 'Chani' })!.members).toEqual([]);
  });

  it('counts sign-ups per member, busiest first', () => {
    const report = activityReport([
      { signups: [{ name: 'Chani' }, { name: 'Paul' }] },
      { signups: [{ name: 'Paul' }] },
    ]);
    expect(report).toEqual({
      operations: 2,
      members: [
        { name: 'Paul', signups: 2 },
        { name: 'Chani', signups: 1 },
      ],
    });
  });
});
