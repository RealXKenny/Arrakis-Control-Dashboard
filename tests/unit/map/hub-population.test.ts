import { describe, expect, it } from 'vitest';
import { countHubPlayers } from '../../../src/features/map/hub-count';

describe('hub population (#220)', () => {
  it('counts only online players on that hub', () => {
    const rows = [
      { type: 'player', map: 'Arrakeen', online_status: 'Online' },
      { type: 'player', map: 'Arrakeen', online_status: 'Offline' },
      { type: 'vehicle', map: 'Arrakeen', online_status: 'Online' },
      { type: 'player', map: 'HarkoVillage', online_status: 'Online' },
    ];
    expect(countHubPlayers({ capabilities: { players: true }, rows }, 'Arrakeen')).toBe(1);
    expect(countHubPlayers({ rows }, 'Arrakeen')).toBeNull();
  });
});
