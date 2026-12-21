import { describe, expect, it } from 'vitest';
import { readableName, timeRemaining, worldReading } from '../../../src/features/portal/world';

describe('dashboard world readings', () => {
  it('only exposes public aggregates and ignores non-spice actors', () => {
    const result = worldReading(
      'DeepDesert',
      {
        capabilities: { spice_active: true },
        coriolisNextCycleAt: '2026-09-08T11:00:00Z',
        rows: [
          { type: 'player', account_id: 'private' },
          { type: 'spice_active', sector: 'D5' },
          { type: 'spice_active', sector: 'D5' },
          { type: 'spice_active', sector: 'invalid' },
        ],
      },
      { totalListings: 0, uniqueItems: 0, playerListings: 0 },
      {
        term: { term_id: '3', end_time: '2026-09-08T10:55:00Z' },
        tasks: [{ completed: true }, { completed: false }, { completed: true, sysselraad: true }],
        playerContributions: [{ account_id: 'private' }],
      },
    );
    expect(result.spice).toEqual({ count: 3, sectors: ['D5'], fields: [] });
    expect(result.council).toMatchObject({ term: '3', decided: 1, total: 2 });
    expect(result.market?.listings).toBe(0);
    expect(JSON.stringify(result)).not.toMatch(/private|account_id|playerContributions/);
  });
  it('distinguishes unsupported or failed sources from empty results', () => {
    expect(worldReading('DeepDesert', null, null, null)).toMatchObject({
      spice: null,
      council: null,
      market: null,
      nextCycleAt: null,
    });
    expect(
      worldReading(
        'DeepDesert',
        { capabilities: { spice_active: false }, rows: [] },
        { capabilities: { exchange: false } },
        null,
      ).spice,
    ).toBeNull();
    expect(worldReading('DeepDesert', { capabilities: { spice_active: true }, rows: [] }, null, null).spice).toEqual({
      count: 0,
      sectors: [],
      fields: [],
    });
  });
  it('never presents an elapsed or missing cycle as an active storm', () => {
    expect(timeRemaining(null, 0)).toBe('Not reported');
    expect(timeRemaining('invalid', 0)).toBe('Not reported');
    expect(timeRemaining('2026-09-08T11:00:00Z', Date.parse('2026-09-08T12:00:00Z'))).toBe('Awaiting update');
    expect(timeRemaining('2026-09-08T11:00:00Z', Date.parse('2026-09-07T10:00:00Z'))).toBe('1d 1h 0m');
  });
});

describe('Landsraad details on the portal', () => {
  it('reports the seat, decrees and every house with readable names', () => {
    const council = worldReading('HaggaBasin', null, null, {
      term: {
        term_id: 16,
        start_time: '2026-12-01T00:00:00Z',
        end_time: '2026-12-08T10:00:00Z',
        reigning_faction: 'Atreides',
        active_decree: 'DA_Decree_SpiceYieldBoost',
        elected_decree: '',
      },
      tasks: [
        { display_name: 'Richese', completed: true, winning_faction: 'Atreides', goal_amount: 100 },
        { house_name: 'DA_HouseHagal', completed: false, goal_amount: 1000, faction_progress: 625 },
        { display_name: 'Ecaz', completed: true, winning_faction: 'Harkonnen' },
        { display_name: 'Sor', completed: false, goal_amount: 0, faction_progress: 10 },
        { display_name: 'Sysselraad', sysselraad: true, completed: true, winning_faction: 'Atreides' },
      ],
    }).council;
    expect(council).toMatchObject({
      term: '16',
      startsAt: '2026-12-01T00:00:00.000Z',
      decided: 2,
      total: 4,
      atreides: 1,
      harkonnen: 1,
      reigning: 'atreides',
      activeDecree: 'Spice Yield Boost',
      electedDecree: null,
    });
    expect(council?.houses).toEqual([
      { name: 'Richese', key: null, winner: 'atreides', progress: null },
      { name: 'Hagal', key: 'DA_HouseHagal', winner: null, progress: 62 },
      { name: 'Ecaz', key: null, winner: 'harkonnen', progress: null },
      { name: 'Sor', key: null, winner: null, progress: null },
    ]);
  });
  it('turns Console asset names into words', () => {
    expect(readableName('DA_HouseMoritani')).toBe('Moritani');
    expect(readableName('DA_Decree_ReducedRepairCost')).toBe('Reduced Repair Cost');
    expect(readableName('  ')).toBeNull();
    expect(readableName(7)).toBeNull();
  });
});
