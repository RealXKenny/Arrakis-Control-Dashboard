import { describe, expect, it } from 'vitest';
import { bankMonths } from '../../../src/features/unwrapped/model';
import { personalScenes, playerType, serverScenes } from '../../../src/features/unwrapped/scenes';

const same = (phrase: string) => phrase;
const empty = {
  year: 2026,
  linked: true,
  character: 'Stilgar',
  dungeons: null,
  solaris: null,
  journey: null,
  tracking: null,
};

describe('Wrapped scenes', () => {
  it('has no scene for a reading that is missing', () => {
    expect(personalScenes(empty, same, 'en').map((scene) => scene.id)).toEqual(['intro', 'type', 'outro']);
    const server = { year: 2026, releases: null, dungeons: null, solaris: null, roadmap: null, playtime: null };
    expect(serverScenes(server, same, 'en').map((scene) => scene.id)).toEqual(['intro', 'outro']);
  });

  it('shows time played, vehicles and the busiest bank month', () => {
    const recap = {
      ...empty,
      playtime: { seconds: 143 * 3600, rank: 2, of: 40 },
      fleet: { count: 6, names: ['Ornithopter'] },
      bank: bankMonths([Date.UTC(2026, 3, 10), Date.UTC(2026, 3, 11), Date.UTC(2025, 3, 11)], 2026),
    };
    const scenes = personalScenes(recap, same, 'en');
    expect(scenes.find((scene) => scene.id === 'hours')?.big).toBe(143);
    expect(scenes.find((scene) => scene.id === 'bank')?.big).toBe('April');
    expect(scenes.find((scene) => scene.id === 'standing')?.big).toBe('5%');
    expect(playerType(recap).title).toBe('The Collector');
    expect(bankMonths([], 2026)).toBeNull();
  });
});
