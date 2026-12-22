/**
 * One randomly drawn crossing of Santa's sleigh: where it enters, how it moves and whether an elf pops up. Pure (the
 * random source is passed in), so every variation can be tested. Positions are the sleigh's top-left corner in pixels.
 */
export type FlightStyle = 'glide' | 'swoop' | 'climb' | 'drop';
export type ElfGesture = 'peek' | 'wave' | 'hop';
export type FlightPoint = { x: number; y: number; tilt: number };
export type Elf = { gesture: ElfGesture; color: 'green' | 'red' | 'blue'; delayMs: number };
export type SantaFlight = {
  style: FlightStyle;
  /** 1 flies left to right, -1 right to left (the art is mirrored). */
  direction: 1 | -1;
  durationMs: number;
  points: FlightPoint[];
  elf: Elf | null;
};

export const ELF_CHANCE = 0.55;
export const SLEIGH_RATIO = 60 / 220;
const STYLES: readonly FlightStyle[] = ['glide', 'swoop', 'climb', 'drop'];
const STEPS = 24;

const pick = <T>(list: readonly T[], random: () => number): T =>
  list[Math.min(list.length - 1, Math.floor(random() * list.length))]!;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function santaFlight(
  random: () => number,
  viewport: { width: number; height: number },
  sleighWidth: number,
): SantaFlight {
  const style = pick(STYLES, random);
  const direction: 1 | -1 = random() < 0.5 ? 1 : -1;
  const sleighHeight = sleighWidth * SLEIGH_RATIO;
  const top = 8;
  const bottom = Math.max(top, viewport.height * 0.75 - sleighHeight);
  const between = (min: number, max: number) => min + random() * (max - min);
  const height = (share: number) => clamp(viewport.height * share, top, bottom);

  // Entry and exit just past the side edges; a "drop" comes in over the top edge instead.
  let startX = direction === 1 ? -sleighWidth : viewport.width;
  const endX = direction === 1 ? viewport.width : -sleighWidth;
  let startY = height(between(0.06, 0.5));
  let endY = height(between(0.06, 0.55));
  let middleY = (startY + endY) / 2 + viewport.height * between(-0.08, 0.08);
  if (style === 'swoop') middleY = height(between(0.45, 0.7));
  if (style === 'climb') [startY, middleY, endY] = [height(between(0.5, 0.7)), height(0.4), height(between(0.04, 0.2))];
  if (style === 'drop') {
    const inset = viewport.width * between(0.05, 0.25);
    startX = direction === 1 ? inset : viewport.width - sleighWidth - inset;
    startY = -sleighHeight;
    middleY = height(between(0.3, 0.5));
  }

  const waves = between(1, 2.2);
  const swell = between(5, 14);
  const raw = Array.from({ length: STEPS + 1 }, (_, step) => {
    const t = step / STEPS;
    const curve = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * middleY + t * t * endY;
    const wobble = Math.sin(t * Math.PI * 2 * waves) * swell * Math.sin(t * Math.PI);
    return {
      x: step === STEPS ? endX : startX + (endX - startX) * t,
      y: step === 0 ? startY : clamp(curve + wobble, top, bottom),
    };
  });
  const points = raw.map((point, index) => {
    const before = raw[Math.max(0, index - 1)]!;
    const after = raw[Math.min(raw.length - 1, index + 1)]!;
    const slope = Math.atan2(after.y - before.y, Math.abs(after.x - before.x)) * (180 / Math.PI);
    return { x: point.x, y: point.y, tilt: clamp(slope * 0.6, -14, 14) * direction };
  });

  // Wider screens take a little longer, within 8 to 14 seconds.
  const durationMs = Math.round(clamp(7000 + viewport.width * 2 + between(-1200, 1800), 8000, 14_000));
  const elf: Elf | null =
    random() < ELF_CHANCE
      ? {
          gesture: pick(['peek', 'wave', 'hop'] as const, random),
          color: pick(['green', 'red', 'blue'] as const, random),
          delayMs: Math.round(durationMs * between(0.2, 0.55)),
        }
      : null;
  return { style, direction, durationMs, points, elf };
}

/** The pause before the next crossing. */
export const nextFlightDelayMs = (random: () => number) => Math.round(25_000 + random() * 30_000);
