import { describe, expect, it } from 'vitest';
import { budgetBreaches, pageSpeedReport, readPageSpeedBudgets } from '../../helpers/page-speed';

/** The page speed budget file and its messages (#110); the measuring itself runs in tests/browser/page-speed.spec.ts. */
describe('page speed budgets', () => {
  const budgets = readPageSpeedBudgets();

  it('covers the Portal, the live map and the four leaderboards with positive budgets', () => {
    expect(Object.keys(budgets.pages).sort()).toEqual(
      ['/', '/dungeons', '/map/hagga-basin', '/playtime', '/pvp', '/solaris'].sort(),
    );
    for (const { name, budget } of Object.values(budgets.pages)) {
      expect(name.length).toBeGreaterThan(0);
      for (const value of [budget.jsKiB, budget.weightKiB, budget.loadMs]) {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThan(0);
      }
      // Page weight includes the JavaScript, so its budget can never be the smaller one.
      expect(budget.weightKiB).toBeGreaterThanOrEqual(budget.jsKiB);
    }
  });

  it('names the page, measure, reading, budget and overshoot for every breach', () => {
    const budget = { jsKiB: 600, weightKiB: 1200, loadMs: 3000 };
    const reading = { jsKiB: 650, scripts: 12, weightKiB: 1200, loadMs: 3500, lcpMs: 400 };
    expect(budgetBreaches('/', 'Portal', reading, budget)).toEqual([
      'Portal (/): JavaScript is 650 KiB, over its 600 KiB budget by 50 KiB.',
      'Portal (/): load time is 3500 ms, over its 3000 ms budget by 500 ms.',
    ]);
    expect(budgetBreaches('/', 'Portal', { ...reading, jsKiB: 600, loadMs: 3000 }, budget)).toEqual([]);
  });

  it('reports every page in a table and lists breaches under it', () => {
    const budget = { jsKiB: 600, weightKiB: 1200, loadMs: 3000 };
    const row = { path: '/pvp', name: 'PvP leaderboard', budget };
    const fine = pageSpeedReport(
      [{ ...row, reading: { jsKiB: 500, scripts: 9, weightKiB: 900, loadMs: 200, lcpMs: null } }],
      [],
    );
    expect(fine).toContain(
      '| PvP leaderboard | `/pvp` | 500 / 600 KiB (9 files) | 900 / 1200 KiB | 200 / 3000 ms | n/a |',
    );
    expect(fine).toContain('All pages are within budget.');
    const over = pageSpeedReport(
      [],
      ['PvP leaderboard (/pvp): JavaScript is 700 KiB, over its 600 KiB budget by 100 KiB.'],
    );
    expect(over).toContain('**Over budget:**');
    expect(over).toContain('- PvP leaderboard (/pvp): JavaScript is 700 KiB');
  });
});
