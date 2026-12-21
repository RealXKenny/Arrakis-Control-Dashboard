import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: unknown }) => createElement('a', { href }, children as never),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/guilds',
  useSearchParams: () => new URLSearchParams(),
}));

import { LeaderboardRank, RankedName } from '../../../src/components/ui/leaderboard-rank';
import { GuildLeaderboard } from '../../../src/features/guild-leaderboards/components/guild-leaderboard';
import type { GuildBoardRow, GuildBoardsResponse } from '../../../src/features/guild-leaderboards/model';
import { LocaleProvider } from '../../../src/lib/i18n/context';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const german = (node: ReactNode) =>
  html(createElement(LocaleProvider, { locale: 'de', phrases: { Rank: 'Rang' } } as never, node));

const row = (rank: number, guild: string): GuildBoardRow => ({
  rank,
  guildId: `g${rank}`,
  guild,
  score: 100 - rank,
  solaris: '1000',
  playtime: 3600,
  kills: 10,
  dungeons: 2,
  members: 5,
});

describe('leaderboard ranks for screen readers (#135)', () => {
  it('labels medals with the rank in the reader language and prints other ranks as numbers', () => {
    expect(html(createElement(LeaderboardRank, { rank: 1 }))).toBe('<span role="img" aria-label="Rank 1">🥇</span>');
    expect(german(createElement(LeaderboardRank, { rank: 2 }))).toContain('aria-label="Rang 2"');
    expect(html(createElement(LeaderboardRank, { rank: 4 }))).toBe('<span class="font-mono text-sand-400">4</span>');
    expect(html(createElement(LeaderboardRank, { rank: 1, medals: false }))).toBe(
      '<span class="font-mono text-sand-400">1</span>',
    );
  });

  it('puts a hidden rank in front of the name so every cell is read with rank and name', () => {
    expect(html(createElement(RankedName, { rank: 3 } as never, 'Crimson Skies'))).toBe(
      '<span class="sr-only">Rank 3, </span>Crimson Skies',
    );
    expect(german(createElement(RankedName, { rank: 12 } as never, 'Vox'))).toBe(
      '<span class="sr-only">Rang 12, </span>Vox',
    );
  });

  it('renders the guild leaderboard with a caption, a sorted rank column and rank in each row header', () => {
    const view: GuildBoardsResponse = {
      ok: true,
      updatedAt: 0,
      rosterReady: true,
      weekly: { weekId: '2027-02-01', rows: [row(1, 'Crimson Skies'), row(2, 'House Vox')], guilds: 2 },
      all: { weekId: null, rows: [], guilds: 0 },
    };
    const markup = html(createElement(GuildLeaderboard, { view, board: 'weekly' }));
    expect(markup).toContain('<caption class="sr-only">Guild leaderboard this week</caption>');
    expect(markup).toMatch(/<th scope="col" class="w-16 px-3 py-2" aria-sort="ascending">Rank<\/th>/);
    expect(markup).toMatch(
      /<th scope="row"[^>]*><span class="sr-only">Rank 1, <\/span><a [^>]*>Crimson Skies<\/a><\/th>/,
    );
    expect(markup).toMatch(/<th scope="row"[^>]*><span class="sr-only">Rank 2, <\/span><a [^>]*>House Vox<\/a><\/th>/);
    // This board has always shown plain numbers, not medals.
    expect(markup).not.toContain('🥇');
    // Every column has a header.
    expect(markup.match(/<th scope="col"/g)).toHaveLength(8);
  });
});
