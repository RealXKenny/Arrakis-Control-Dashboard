import { describe, expect, it } from 'vitest';
import { weekRecords } from '../../src/features/hall-of-fame/model';
import { anniversaryYears } from '../../src/features/holiday/anniversary';

describe('records and anniversary', () => {
  it('takes the best single week of each race', () => {
    const winner = (name: string, extra: object) => ({ place: 1, name, prize: '0', ...extra });
    const records = weekRecords([
      { weekId: '2026-12-14', solaris: [winner('Ann', { gain: '900' })], dungeons: [winner('Bo', { runs: 3 })] },
      { weekId: '2026-12-07', solaris: [winner('Cy', { gain: '12000' })], dungeons: [winner('Di', { runs: 2 })] },
    ]);
    expect(records.gain).toMatchObject({ name: 'Cy', value: '12000' });
    expect(records.runs).toMatchObject({ name: 'Bo', value: 3 });
    expect(weekRecords([])).toEqual({ gain: null, runs: null });
  });

  it('marks each anniversary for a fortnight', () => {
    expect(anniversaryYears('2026-01-01', new Date('2027-01-05T00:00:00Z'))).toBe(1);
    expect(anniversaryYears('2026-01-01', new Date('2026-01-05T00:00:00Z'))).toBe(0);
    expect(anniversaryYears('2026-01-01', new Date('2027-02-01T00:00:00Z'))).toBe(0);
    expect(anniversaryYears(undefined)).toBe(0);
  });
});
