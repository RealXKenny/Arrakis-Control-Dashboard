import { describe, expect, it } from 'vitest';
import {
  centredScroll,
  followStep,
  foldName,
  matchFindablePlayers,
  type FindablePlayer,
  type PlayerFinderView,
} from '../../../src/features/map/player-finder';

const player = (id: string, name: string, self = false): FindablePlayer => ({ id, name, x: 1, y: 2, self });
const view = (players: FindablePlayer[]): PlayerFinderView => ({
  scope: 'guild',
  map: 'HaggaBasin',
  players,
  truncated: false,
  sharingUntil: null,
  canShare: true,
  observedAt: new Date(0).toISOString(),
});

describe('player finder search (#101)', () => {
  const players = [player('1', 'Zed'), player('2', 'Alia'), player('3', 'Paul'), player('4', 'Me', true)];

  it('folds case and accents', () => {
    expect(foldName('  ÉLodie ')).toBe('elodie');
  });

  it('lists the viewer first, then everyone alphabetically, when nothing is typed', () => {
    expect(matchFindablePlayers(players, '').map((p) => p.name)).toEqual(['Me', 'Alia', 'Paul', 'Zed']);
  });

  it('puts names that start with the query before names that only contain it', () => {
    const list = [player('1', 'Kaul'), player('2', 'Paul'), player('3', 'Paulina')];
    expect(matchFindablePlayers(list, 'pau').map((p) => p.name)).toEqual(['Paul', 'Paulina']);
    expect(matchFindablePlayers(list, 'aul').map((p) => p.name)).toEqual(['Kaul', 'Paul', 'Paulina']);
  });

  it('finds nobody for a name that is not online', () => {
    expect(matchFindablePlayers(players, 'stilgar')).toEqual([]);
  });
});

describe('following a player (#101)', () => {
  it('does nothing when nobody is followed or the reading failed', () => {
    expect(followStep(null, view([player('1', 'A')]))).toEqual({ kind: 'idle' });
    // A failed reading keeps the follow on its last position rather than ending an escort.
    expect(followStep('1', null)).toEqual({ kind: 'idle' });
  });

  it('centres on the followed player’s new position', () => {
    const moved = { ...player('1', 'A'), x: 50, y: 60 };
    expect(followStep('1', view([moved]))).toEqual({ kind: 'centre', player: moved });
  });

  it('stops when the player logs out, leaves the map or stops sharing', () => {
    expect(followStep('1', view([player('2', 'B')]))).toEqual({ kind: 'lost' });
  });
});

describe('centring the frame', () => {
  const frame = { clientWidth: 400, clientHeight: 300, scrollWidth: 2000, scrollHeight: 1000 };

  it('puts the point in the middle of the frame at the current zoom', () => {
    expect(centredScroll({ px: 1000, py: 1000 }, 0.5, frame)).toEqual({ left: 300, top: 350 });
  });

  it('never scrolls past the map edges', () => {
    expect(centredScroll({ px: 0, py: 0 }, 1, frame)).toEqual({ left: 0, top: 0 });
    expect(centredScroll({ px: 5000, py: 5000 }, 1, frame)).toEqual({ left: 1600, top: 700 });
    expect(centredScroll({ px: 10, py: 10 }, 1, { ...frame, scrollWidth: 100, scrollHeight: 100 })).toEqual({
      left: 0,
      top: 0,
    });
  });
});
