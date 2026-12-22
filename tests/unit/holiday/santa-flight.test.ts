import { describe, expect, it } from 'vitest';
import { santaFlight, SLEIGH_RATIO } from '../../../src/features/holiday/santa-flight';

/** A small repeatable random source. */
function seeded(seed: number) {
  let state = seed;
  return () => (state = (state * 48_271) % 2_147_483_647) / 2_147_483_647;
}

describe('Santa’s flights', () => {
  for (const viewport of [
    { width: 360, height: 640 },
    { width: 1920, height: 1080 },
  ]) {
    it(`cross a ${viewport.width}px screen in view, both ways and in every style`, () => {
      const width = viewport.width < 768 ? 170 : 260;
      const random = seeded(7);
      const flights = Array.from({ length: 200 }, () => santaFlight(random, viewport, width));
      for (const flight of flights) {
        const first = flight.points[0]!;
        const last = flight.points.at(-1)!;
        // Starts and ends just off screen, so nothing appears or vanishes in the middle.
        expect(first.x <= -width || first.x >= viewport.width || first.y <= -width * SLEIGH_RATIO, flight.style).toBe(
          true,
        );
        expect(last.x <= -width || last.x >= viewport.width).toBe(true);
        for (const point of flight.points.slice(1)) {
          expect(point.y).toBeGreaterThanOrEqual(8);
          expect(point.y).toBeLessThan(viewport.height);
          expect(Math.abs(point.tilt)).toBeLessThanOrEqual(14);
        }
        expect(flight.durationMs).toBeGreaterThanOrEqual(8000);
        expect(flight.durationMs).toBeLessThanOrEqual(14_000);
      }
      expect(new Set(flights.map((flight) => flight.style)).size).toBe(4);
      expect(new Set(flights.map((flight) => flight.direction)).size).toBe(2);
      // Elves come along sometimes, not always.
      const withElf = flights.filter((flight) => flight.elf).length;
      expect(withElf).toBeGreaterThan(60);
      expect(withElf).toBeLessThan(170);
    });
  }
});
