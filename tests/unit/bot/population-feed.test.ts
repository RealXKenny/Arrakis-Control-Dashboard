import { describe, expect, it } from 'vitest';
import { populationFeed } from '../../../src/features/bot/server/population';

const NOW = Date.parse('2027-03-10T12:30:00.000Z');
const at = (iso: string, online: number) => ({ at: Date.parse(iso), online });

describe('population feed for the bot (#90)', () => {
  it('skips bad samples and samples outside the seven-day window, and never invents empty hours', () => {
    const feed = populationFeed(
      [
        at('2027-03-03T12:59:00.000Z', 99), // the hour before the window's first hour
        at('2027-03-03T13:00:00.000Z', 2),
        { at: Date.parse('2027-03-09T10:00:00.000Z'), online: -1 },
        { at: Number.NaN, online: 3 },
        at('2027-03-10T12:31:00.000Z', 40), // after now
      ],
      NOW,
    );
    expect(feed.hours).toEqual([{ at: '2027-03-03T13:00:00.000Z', average: 2, peak: 2, samples: 1 }]);
    expect(feed.samples).toBe(1);
    expect(feed.latest).toEqual({ at: '2027-03-03T13:00:00.000Z', online: 2 });
  });

  it('ranks the busiest hours of the day, earlier hour first on a tie, and leaves out empty ones', () => {
    const feed = populationFeed(
      [
        at('2027-03-09T08:00:00.000Z', 4),
        at('2027-03-09T20:00:00.000Z', 4),
        at('2027-03-10T02:00:00.000Z', 0),
        at('2027-03-10T11:00:00.000Z', 1),
      ],
      NOW,
    );
    expect(feed.busiest).toEqual([
      { hour: 8, average: 4 },
      { hour: 20, average: 4 },
      { hour: 11, average: 1 },
    ]);
  });

  it('answers an empty feed when nothing was recorded', () => {
    expect(populationFeed([], NOW)).toEqual({ hours: [], busiest: [], latest: null, samples: 0 });
  });
});
