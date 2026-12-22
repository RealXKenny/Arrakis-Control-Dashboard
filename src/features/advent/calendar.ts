/**
 * Browser-safe Christmas advent calendar: 25 doors, one free in-game item each, from December 1 to December 25. Door N
 * opens at 12:00 AM Eastern Time (America/New_York) on December N and stays open, so a member who misses a day can still
 * open it later. Every door closes when the calendar ends at 12:00 AM Eastern on January 1.
 *
 * Gifts come from the bundled Dune: Awakening item list (`admin-items.json`, the same template ids the Console's
 * `give-item-id` takes) and each has a matching picture under `/items/`. The calendar repeats every December; claims are
 * stored per year, so next year starts fresh.
 */
export const ADVENT_TIME_ZONE = 'America/New_York';
export const ADVENT_DAYS = 25;

export type AdventGift = {
  day: number;
  /** Console item template id, passed unchanged to `give-item-id`. */
  itemId: string;
  /** In-game item name (kept in English, as the game shows it). */
  name: string;
  quantity: number;
  /** Item grade, 0 for the plain item. */
  quality: number;
};

const gift = (day: number, itemId: string, name: string, quantity: number): AdventGift => ({
  day,
  itemId,
  name,
  quantity,
  quality: 0,
});

/**
 * One gift per door. Everyday supplies early on, crafting materials through the middle, and the best pieces in the
 * last week: a Double-sealed Stilltent on the longest night, Spiced Liquor on Christmas Eve and The Emperor's Wings Mk6
 * on Christmas Day.
 */
export const ADVENT_GIFTS: ReadonlyArray<AdventGift> = [
  gift(1, 'WaterPack_Consumable', 'Cup of Water', 10),
  gift(2, 'SaphoJuice', 'Sapho Juice', 5),
  gift(3, 'HealthPack_Channeled_2', 'Healkit Mk2', 5),
  gift(4, 'SpiceAddictionConsumable_03', 'Melange Spiced Coffee', 5),
  gift(5, 'PlantFiber', 'Plant Fiber', 250),
  gift(6, 'IronBar', 'Iron Ingot', 100),
  gift(7, 'AntiRadiationPill', 'Iodine Pill', 10),
  gift(8, 'WindTrapFilter3', 'Particulate Filter', 5),
  gift(9, 'Silicone', 'Silicone Block', 100),
  gift(10, 'SteelBar', 'Steel Ingot', 100),
  gift(11, 'Bloodsack_03', 'Large Blood Sack', 1),
  gift(12, 'FuelCanister_Large', 'Large Vehicle Fuel Cell', 3),
  gift(13, 'SpiceAddictionConsumable_04', 'Melange Spiced Wine', 5),
  gift(14, 'T2MachineComponent', 'Complex Machinery', 20),
  gift(15, 'HealthPack_Channeled_3', 'Healkit Mk4', 5),
  gift(16, 'WindTurbineLubricant2', 'Industrial-grade Lubricant', 50),
  gift(17, 'SpicedFuelCell', 'Spice-infused Fuel Cell', 50),
  gift(18, 'DuraluminumRod', 'Duraluminum Ingot', 100),
  gift(19, 'PowerPack3', 'Power Pack Mk4', 1),
  gift(20, 'MelangeSpice', 'Spice Melange', 100),
  gift(21, 'Stilltent_Unique_01', 'Double-sealed Stilltent', 1),
  gift(22, 'HighCapacityLiterjon_06', 'Hajra Literjon Mk6', 1),
  gift(23, 'T6RefinedResourceA', 'Plastanium Ingot', 50),
  gift(24, 'SpiceAddictionConsumable_T6', 'Melange Spiced Liquor', 10),
  gift(25, 'GlidePartialStabilizationBelt_06', "The Emperor's Wings Mk6", 1),
];

export function giftFor(day: number): AdventGift | null {
  return ADVENT_GIFTS.find((entry) => entry.day === day) ?? null;
}

const zoneFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: ADVENT_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
});

/** Calendar date and time in Eastern Time for an instant. */
export function easternParts(at: number) {
  const parts: Record<string, number> = {};
  for (const part of zoneFormat.formatToParts(new Date(at)))
    if (part.type !== 'literal') parts[part.type] = Number(part.value);
  return {
    year: parts.year!,
    month: parts.month!,
    day: parts.day!,
    hour: parts.hour! % 24,
    minute: parts.minute!,
    second: parts.second!,
  };
}

/** The instant of 12:00 AM Eastern Time on the given date (month 1–12), daylight saving included. */
export function easternMidnight(year: number, month: number, day: number): number {
  const wall = Date.UTC(year, month - 1, day);
  // Eastern Time is UTC-5 or UTC-4: start from the UTC-5 guess and correct by however far the wall clock is off.
  let guess = wall + 5 * 3_600_000;
  for (let step = 0; step < 2; step++) {
    const seen = easternParts(guess);
    const shown = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute, seen.second);
    guess += wall - shown;
  }
  return guess;
}

/**
 * The calendar year that `now` belongs to: this December from February on (upcoming, then open), and last December
 * during January, so the ended calendar and any gifts still waiting for delivery stay with their year.
 */
export function adventYear(now: number): number {
  const { year, month } = easternParts(now);
  return month === 1 ? year - 1 : year;
}

export const doorOpensAt = (year: number, day: number) => easternMidnight(year, 12, day);
/** Every door closes when the calendar ends, at 12:00 AM Eastern Time on January 1. */
export const adventEndsAt = (year: number) => easternMidnight(year + 1, 1, 1);

export type AdventPhase = 'upcoming' | 'open' | 'ended';

/** Where the calendar stands at `now`: how many doors are open and when the next one opens. */
export function adventStatus(now: number, year = adventYear(now)) {
  const startsAt = doorOpensAt(year, 1);
  const endsAt = adventEndsAt(year);
  let opened = 0;
  for (let day = 1; day <= ADVENT_DAYS; day++) if (now >= doorOpensAt(year, day)) opened = day;
  const phase: AdventPhase = now < startsAt ? 'upcoming' : now >= endsAt ? 'ended' : 'open';
  const nextDay = phase === 'ended' || opened >= ADVENT_DAYS ? null : opened + 1;
  return {
    year,
    phase,
    startsAt,
    endsAt,
    /** Doors open so far (0 before December 1). Door N is open when N <= opened. */
    opened: phase === 'ended' ? ADVENT_DAYS : opened,
    nextDay,
    nextOpensAt: nextDay ? doorOpensAt(year, nextDay) : null,
  };
}

/** Whether a member may open door `day` at `now`: the door has opened and the calendar has not ended. */
export function canOpenDoor(day: number, now: number, year = adventYear(now)): boolean {
  if (!Number.isInteger(day) || day < 1 || day > ADVENT_DAYS) return false;
  return now >= doorOpensAt(year, day) && now < adventEndsAt(year);
}

export type HolidayThemeSetting = 'auto' | 'on' | 'off' | 'christmas' | 'new-year';
export type HolidayTheme = 'christmas' | 'new-year';

/** The New Year look starts at 12:00 AM Eastern on December 31, when the Christmas lights come down. */
export const newYearStartsAt = (year: number) => easternMidnight(year, 12, 31);
/** ...and ends at 12:00 AM Eastern on January 3, after New Year's Day and the day after. */
export const newYearEndsAt = (year: number) => easternMidnight(year + 1, 1, 3);

/**
 * Which holiday look the site wears, if any. `auto` shows the Christmas look (lights along the top bar) from 12:00 AM
 * Eastern on December 1 until December 31, then the New Year look (gold and silver sparkles, fireworks glow) from
 * December 31 until 12:00 AM Eastern on January 3. `on` shows whichever is due, or the Christmas look outside the
 * season; `christmas` and `new-year` force one look; `off` shows neither.
 */
export function holidayTheme(setting: HolidayThemeSetting, now = Date.now()): HolidayTheme | null {
  if (setting === 'off') return null;
  if (setting === 'christmas' || setting === 'new-year') return setting;
  const year = adventYear(now);
  const seasonal: HolidayTheme | null =
    now >= newYearStartsAt(year) && now < newYearEndsAt(year)
      ? 'new-year'
      : now >= doorOpensAt(year, 1) && now < newYearStartsAt(year)
        ? 'christmas'
        : null;
  return setting === 'on' ? (seasonal ?? 'christmas') : seasonal;
}

/** Whole Eastern Time days left before December 25; 0 on the day, null outside December 1 to 25. */
export function daysUntilChristmas(now = Date.now()): number | null {
  const { month, day } = easternParts(now);
  return month === 12 && day <= 25 ? 25 - day : null;
}

/** Whether any holiday look is showing (kept for callers that only need yes or no). */
export function holidayThemeActive(setting: HolidayThemeSetting, now = Date.now()): boolean {
  return holidayTheme(setting, now) !== null;
}
