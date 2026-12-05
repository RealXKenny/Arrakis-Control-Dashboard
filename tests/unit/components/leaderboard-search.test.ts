import { describe, expect, it } from 'vitest';
import { leaderboardHref, leaderboardQuery, matchesPlayer } from '../../../src/components/ui/leaderboard-query';

describe('leaderboard player search', () => {
  it('matches names ignoring case and accents', () => {
    expect(matchesPlayer('Chani Kynes', 'chani')).toBe(true);
    expect(matchesPlayer('Léto', 'leto')).toBe(true);
    expect(matchesPlayer('Stilgar', 'paul')).toBe(false);
    expect(matchesPlayer(null, 'x')).toBe(false);
    expect(matchesPlayer(null, '')).toBe(true);
  });

  it('reads one trimmed, capped search and keeps it in page links', () => {
    expect(leaderboardQuery('  vox ')).toBe('vox');
    expect(leaderboardQuery(['a', 'b'])).toBe('');
    expect(leaderboardQuery('x'.repeat(100))).toHaveLength(40);
    expect(leaderboardHref('/pvp', 0, '')).toBe('/pvp');
    expect(leaderboardHref('/pvp', 2, 'a b')).toBe('/pvp?page=3&q=a+b');
  });
});
