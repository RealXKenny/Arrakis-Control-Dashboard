/**
 * Live map player finder (#101), browser-safe part: the shapes the finder API returns and the pure helpers the map
 * uses to search and follow. The server side (who may find whom) is `server/player-finder.ts`.
 *
 * Privacy model, in short: a member never sees another player's position unless that player chose to share it with
 * their guild (an opt-in that lasts {@link SHARE_HOURS} hours) or the viewer is current staff (moderator or higher).
 */

/** How long one "Share my position with my guild" switch-on lasts before it turns itself off. */
export const SHARE_HOURS = 12;

/** How often the open finder re-reads positions while the page is visible, in milliseconds. */
export const FINDER_POLL_MS = 5_000;

/** Most players one finder answer carries; the Console caps a roster at 10,000 rows, the finder far below that. */
export const MAX_FINDABLE = 500;

/**
 * Why the viewer may see the players in the answer:
 * - `staff`: a current moderator, administrator or owner; every online player on the map.
 * - `guild`: guild-mates who are sharing their position, plus the viewer's own character.
 * - `self`: no guild (or none verified); only the viewer's own character.
 * - `none`: not linked and not staff, so nobody can be found.
 */
export type FinderScope = 'staff' | 'guild' | 'self' | 'none';

export type FindablePlayer = {
  /** The Console pawn ID: stable while the player stays online, used to keep following them. */
  id: string;
  name: string;
  x: number;
  y: number;
  /** True for the viewer's own character. */
  self: boolean;
};

export type PlayerFinderView = {
  scope: FinderScope;
  map: string;
  players: FindablePlayer[];
  /** True when more players were findable than {@link MAX_FINDABLE}; search narrows the list. */
  truncated: boolean;
  /** When the viewer's own guild sharing ends (ISO time), or null when they are not sharing or cannot share. */
  sharingUntil: string | null;
  /** True when the viewer is in a verified guild and so may switch sharing on. */
  canShare: boolean;
  /** The time the Console roster was read, never the time of the request. */
  observedAt: string;
};

/** Case- and accent-insensitive text for matching names. */
export function foldName(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * The players whose name contains the query, best matches first: names that start with the query, then the rest,
 * each group alphabetically. An empty query lists everyone, the viewer's own character first.
 */
export function matchFindablePlayers(players: readonly FindablePlayer[], query: string): FindablePlayer[] {
  const needle = foldName(query);
  const rank = (player: FindablePlayer) => {
    const name = foldName(player.name);
    if (!needle) return player.self ? 0 : 1;
    if (name.startsWith(needle)) return 0;
    return name.includes(needle) ? 1 : -1;
  };
  return players
    .map((player) => ({ player, rank: rank(player) }))
    .filter((entry) => entry.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.player.name.localeCompare(b.player.name))
    .map((entry) => entry.player);
}

/**
 * What following a player should do after a new reading: keep centring on their new position, or stop because they
 * logged out, left this map or stopped sharing (they are no longer in the answer). A failed reading keeps following
 * on the last position, so a single network blip does not end an escort.
 */
export function followStep(
  followedId: string | null,
  view: PlayerFinderView | null,
): { kind: 'idle' } | { kind: 'centre'; player: FindablePlayer } | { kind: 'lost' } {
  if (!followedId) return { kind: 'idle' };
  if (!view) return { kind: 'idle' };
  const player = view.players.find((entry) => entry.id === followedId);
  return player ? { kind: 'centre', player } : { kind: 'lost' };
}

/**
 * The scroll position that puts a map point (in map pixels at zoom 1) in the middle of the frame, clamped to the
 * scrollable range so the map never scrolls past its edge.
 */
export function centredScroll(
  point: { px: number; py: number },
  zoom: number,
  frame: { clientWidth: number; clientHeight: number; scrollWidth: number; scrollHeight: number },
): { left: number; top: number } {
  const clamp = (value: number, max: number) => Math.max(0, Math.min(Math.max(0, max), value));
  return {
    left: clamp(point.px * zoom - frame.clientWidth / 2, frame.scrollWidth - frame.clientWidth),
    top: clamp(point.py * zoom - frame.clientHeight / 2, frame.scrollHeight - frame.clientHeight),
  };
}
