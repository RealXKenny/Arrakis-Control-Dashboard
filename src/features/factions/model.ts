/**
 * How the server's characters split between the two Great Houses. Counts only: no names or ids reach the browser.
 * `unaligned` is every listed character with no reputation lead for either House (the neutral middle of the bar).
 */
export type FactionSplit = {
  atreides: number;
  harkonnen: number;
  unaligned: number;
  /** Characters whose faction reading failed; not counted anywhere above. */
  unknown: number;
  truncated: boolean;
};

export type FactionSide = 'atreides' | 'harkonnen' | 'unaligned';

/** Whole-number shares that always add up to 100 (largest remainder), so the bar never over- or under-fills. */
export function factionShares(
  split: Pick<FactionSplit, 'atreides' | 'harkonnen' | 'unaligned'>,
): Record<FactionSide, number> {
  const sides: FactionSide[] = ['atreides', 'unaligned', 'harkonnen'];
  const total = sides.reduce((sum, side) => sum + split[side], 0);
  if (total <= 0) return { atreides: 0, unaligned: 0, harkonnen: 0 };
  const raw = sides.map((side) => (split[side] / total) * 100);
  const shares = raw.map(Math.floor);
  let left = 100 - shares.reduce((sum, value) => sum + value, 0);
  const order = raw.map((value, index) => ({ index, rest: value - Math.floor(value) })).sort((a, b) => b.rest - a.rest);
  for (const { index } of order) {
    if (left <= 0) break;
    shares[index]! += 1;
    left -= 1;
  }
  return { atreides: shares[0]!, unaligned: shares[1]!, harkonnen: shares[2]! };
}
