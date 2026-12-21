import { frostbiteStacks } from './collections';
import { getNumber } from '../../lib/format';
import { getCurrencyValue } from '../portal/telemetry';

export function buildCharacter(player) {
  const details = player.details || {};

  const progression = details.progression || {};

  const intel = details.intel || {};

  const vitals = details.vitals || {};

  const solarisCoin = details['solaris-coin'] || {};

  const character = {
    avatarUrl: typeof player.avatarUrl === 'string' ? player.avatarUrl : null,
    playerId: player.pawnId ?? player.playerId ?? player.controllerId ?? null,
    name: player.characterName || 'Unknown Character',

    status: player.onlineStatus || 'Offline',

    guild: details.guild ?? null,

    level: getNumber(
      progression.level,
      progression.characterLevel,
      progression.character_level,
      details.level,
      player.level,
    ),

    xp: getNumber(
      progression.xp,
      progression.experience,
      progression.experiencePoints,
      progression.experience_points,
      details.xp,
      player.xp,
    ),

    intel: getNumber(intel.intel),

    maxIntel: getNumber(intel.maxIntel),

    solaris: getNumber(solarisCoin.total),

    health: getNumber(vitals.currentHealth),

    maxHealth: getNumber(vitals.maxHealth),

    hydration: getNumber(vitals.hydration),

    solarisCredit: getCurrencyValue(
      player.currency,
      details.currency,
      player.solarisCredit,
      player.solaris_credit,
      player.credit,
      player.credits,
    ),

    scrip: getNumber(details.scrip, player.scrip),
  };

  return character;
}

const num = (value: unknown): number | null =>
  value == null || value === '' || typeof value === 'boolean' || !Number.isFinite(Number(value)) ? null : Number(value);
const obj = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

export type Gauge = { value: number | null; max: number | null };
export type CharacterStats = {
  health: Gauge & { estimated: boolean };
  hydration: Gauge;
  spiceAddiction: Gauge;
  /** Heat exhaustion bar; `sunstroke` is true while the character has sunstroke. */
  heat: Gauge & { sunstroke: boolean | null };
  /** Cold bar (null when the save holds none) and the frostbite stage name derived from it. */
  cold: Gauge & { stage: string | null };
  /** The game's saved Frostbite stack count (a separate counter from the cold bar); null when the save has none. */
  frostbiteStacks: number | null;
  processedIce: number | null;
  dungeonRuns: number | null;
  combat: { kills: number; deaths: number; kd: number | null } | null;
  playtimeSeconds: number | null;
};

/**
 * The character stats the Console added in game 1.6.0 and later, read from the profile's detail sections: survival
 * bars (`/vitals`), Processed Ice (`/processed-ice`), dungeon runs, recorded PvP combat and total playtime. Anything
 * the Console did not report is null, never zero.
 */
export function characterStats(details: Record<string, unknown>): CharacterStats {
  const vitals = obj(details.vitals);
  const ice = obj(details['processed-ice']);
  const combat = details.combat ? obj(details.combat) : null;
  const iceSupported = obj(ice.capabilities).processedIce !== false;
  return {
    health: {
      value: num(vitals.currentHealth),
      max: num(vitals.maxHealth),
      estimated: vitals.maxHealthEstimated === true,
    },
    hydration: { value: num(vitals.hydration), max: num(vitals.maxHydration) },
    spiceAddiction: { value: num(vitals.spiceAddictionLevel), max: num(vitals.maxSpiceAddictionLevel) },
    heat: {
      value: num(vitals.heatExhaustion),
      max: num(vitals.maxHeatExhaustion),
      sunstroke: typeof vitals.sunstroke === 'boolean' ? vitals.sunstroke : null,
    },
    cold: {
      value: num(vitals.coldLevel),
      max: num(vitals.maxColdLevel),
      stage: typeof vitals.frostbiteStageName === 'string' ? vitals.frostbiteStageName.slice(0, 40) : null,
    },
    frostbiteStacks: frostbiteStacks(vitals),
    processedIce: iceSupported ? num(ice.total) : null,
    dungeonRuns: num(obj(details.dungeons).totalRuns),
    combat: combat ? { kills: num(combat.kills) ?? 0, deaths: num(combat.deaths) ?? 0, kd: num(combat.kd) } : null,
    playtimeSeconds: num(obj(details.playtime).seconds),
  };
}

/** "12 h 5 min", "3 d 4 h". */
export function formatPlaytime(seconds: number | null): string {
  if (seconds == null || seconds < 0) return '—';
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days} d ${hours % 24} h`;
  if (hours > 0) return `${hours} h ${minutes % 60} min`;
  return `${minutes} min`;
}
