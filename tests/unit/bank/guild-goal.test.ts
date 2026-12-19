import { describe, expect, it } from 'vitest';
import { MAX_GOAL_DAYS, goalProgress, parseGuildBankGoal } from '../../../src/features/bank/guild/goal';

/** Guild bank savings goal (#129): input checks and progress from the vault balance. */

const NOW = Date.UTC(2027, 1, 10, 15, 30); // 2027-02-10 15:30 UTC
const goal = (name: unknown, amount: unknown, deadline: unknown = null) =>
  parseGuildBankGoal({ name, amount, deadline }, NOW);

describe('parseGuildBankGoal', () => {
  it('keeps a valid goal and tidies the name', () => {
    expect(goal('  New   base  ', '5000000', '2027-03-01')).toEqual({
      name: 'New base',
      amount: '5000000',
      deadline: '2027-03-01',
    });
    expect(goal('Thopter', '0001', '')).toEqual({ name: 'Thopter', amount: '1', deadline: null });
    expect(goal('Thopter', '1000000000000')).toMatchObject({ amount: '1000000000000' });
  });

  it('refuses empty, overlong or control-character names', () => {
    expect(goal('   ', '10')).toBeNull();
    expect(goal('x'.repeat(61), '10')).toBeNull();
    expect(goal('a'.repeat(60), '10')).not.toBeNull();
    expect(goal('bad\u0007name', '10')).toBeNull();
    expect(goal(42, '10')).toBeNull();
  });

  it('refuses amounts that are not whole numbers from 1 to 1,000,000,000,000', () => {
    for (const amount of ['0', '-5', '1.5', '1,000', '1e6', '', '1000000000001', 5000, null])
      expect(goal('Goal', amount)).toBeNull();
  });

  it('accepts a deadline from today up to three years ahead, and only real dates', () => {
    expect(goal('Goal', '10', '2027-02-10')?.deadline).toBe('2027-02-10');
    expect(goal('Goal', '10', '2027-02-09')).toBeNull();
    expect(goal('Goal', '10', '2027-02-30')).toBeNull();
    expect(goal('Goal', '10', '10/03/2027')).toBeNull();
    const last = new Date(Date.UTC(2027, 1, 10) + MAX_GOAL_DAYS * 86_400_000).toISOString().slice(0, 10);
    const tooFar = new Date(Date.UTC(2027, 1, 10) + (MAX_GOAL_DAYS + 1) * 86_400_000).toISOString().slice(0, 10);
    expect(goal('Goal', '10', last)?.deadline).toBe(last);
    expect(goal('Goal', '10', tooFar)).toBeNull();
  });

  it('lets a stored goal keep a deadline that has since passed when read without a clock', () => {
    expect(parseGuildBankGoal({ name: 'Old', amount: '10', deadline: '2020-01-01' })?.deadline).toBe('2020-01-01');
  });
});

describe('goalProgress', () => {
  const saved = { name: 'New base', amount: '1000', deadline: '2027-02-15' };

  it('works out percent, remaining and days left', () => {
    expect(goalProgress(saved, '250', NOW)).toEqual({ percent: 25, remaining: '750', reached: false, daysLeft: 5 });
    expect(goalProgress(saved, '999', NOW).percent).toBe(99);
  });

  it('caps at 100 percent once the balance reaches the goal', () => {
    expect(goalProgress(saved, '1000', NOW)).toMatchObject({ percent: 100, remaining: '0', reached: true });
    expect(goalProgress(saved, '5000', NOW)).toMatchObject({ percent: 100, remaining: '0', reached: true });
  });

  it('counts today as day 0 and a passed deadline as negative, and none without a deadline', () => {
    expect(goalProgress({ ...saved, deadline: '2027-02-10' }, '0', NOW).daysLeft).toBe(0);
    expect(goalProgress({ ...saved, deadline: '2027-02-08' }, '0', NOW).daysLeft).toBe(-2);
    expect(goalProgress({ ...saved, deadline: null }, '0', NOW).daysLeft).toBeNull();
  });

  it('keeps exact values past the float range and treats an unreadable balance as 0', () => {
    const big = { name: 'Huge', amount: '1000000000000', deadline: null };
    expect(goalProgress(big, '999999999999', NOW)).toMatchObject({ percent: 99, remaining: '1' });
    expect(goalProgress(saved, 'oops', NOW)).toMatchObject({ percent: 0, remaining: '1000' });
  });
});
