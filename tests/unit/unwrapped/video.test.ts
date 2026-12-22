import { describe, expect, it } from 'vitest';
import { personalCards, serverCards } from '../../../src/features/unwrapped/video';

const same = (phrase: string) => phrase;

describe('Unwrapped video cards', () => {
  it('has only an opening and a closing card when nothing is known', () => {
    const server = { year: 2026, releases: null, dungeons: null, solaris: null, roadmap: null, playtime: null };
    expect(serverCards(server, same, 'en').map((card) => card.big)).toEqual(['2026', 'Arrakis Control']);
    const personal = {
      year: 2026,
      linked: true,
      character: 'Stilgar',
      dungeons: null,
      solaris: null,
      journey: null,
      tracking: null,
    };
    expect(personalCards(personal, same, 'en')).toHaveLength(2);
  });

  it('shows the rank and, on a big enough board, the standing', () => {
    const cards = personalCards(
      {
        year: 2026,
        linked: true,
        character: 'Stilgar',
        dungeons: null,
        solaris: { rank: 2, of: 20, balance: '100' },
        journey: null,
        tracking: null,
      },
      same,
      'en',
    );
    expect(cards.map((card) => card.big)).toEqual(['2026', '#2', '10%', 'Arrakis Control']);
  });
});
