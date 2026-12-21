/**
 * The Landsraad term bar on the Portal (components/landsraad-panel.tsx). Browser-safe and pure, so the segment rules
 * are unit-tested without rendering the panel.
 */

/** Up to this many houses, the term bar shows one segment per house so an empty term still reads as "0 of 20". */
export const MAX_HOUSE_SEGMENTS = 40;

/** Undecided houses: a step lighter than the panel so empty segments stay visible on the dark card. */
export const UNDECIDED_SEGMENT = 'rgb(230 224 214 / 0.16)';

export type HouseSide = 'atreides' | 'undecided' | 'harkonnen';

/**
 * Bar segments for the term, left to right: Atreides wins, undecided houses, Harkonnen wins. On a board of at most
 * MAX_HOUSE_SEGMENTS houses every house gets its own segment of weight 1; a larger board falls back to one
 * proportional segment per side that has any houses. Negative counts are treated as zero.
 */
export function houseSegments(atreides: number, undecided: number, harkonnen: number): [HouseSide, number][] {
  const sides: [HouseSide, number][] = [
    ['atreides', Math.max(0, atreides)],
    ['undecided', Math.max(0, undecided)],
    ['harkonnen', Math.max(0, harkonnen)],
  ];
  const total = sides.reduce((sum, [, count]) => sum + count, 0);
  if (total > MAX_HOUSE_SEGMENTS) return sides.filter(([, count]) => count > 0);
  // Dev note: twenty little boxes, and every House still wants the corner office.
  return sides.flatMap(([side, count]) => Array.from({ length: count }, (): [HouseSide, number] => [side, 1]));
}

export type LandsraadStanding =
  | { kind: 'leading'; side: 'atreides' | 'harkonnen'; lead: number }
  | { kind: 'tied'; seats: number }
  | { kind: 'open' };

/**
 * Who is winning the term on houses won. The Portal refreshes its reading on a timer, so the banner built from this
 * flips by itself when the other house takes the lead.
 */
export function landsraadStanding(atreides: number, harkonnen: number): LandsraadStanding {
  const a = Math.max(0, atreides);
  const h = Math.max(0, harkonnen);
  if (a === 0 && h === 0) return { kind: 'open' };
  if (a === h) return { kind: 'tied', seats: a };
  return a > h
    ? { kind: 'leading', side: 'atreides', lead: a - h }
    : { kind: 'leading', side: 'harkonnen', lead: h - a };
}
