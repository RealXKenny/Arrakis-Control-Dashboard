/**
 * Earlier Landsraad terms and the decree pool, from the Console's read-only history routes
 * (`GET /api/admin/landsraad/terms` and `/decrees`, both `landsraad:read`). Names, numbers and flags only: the
 * Console sends no row ids and no player data. Pure and browser-safe.
 */

import { consoleTime } from '../player/collections';

export const LANDSRAAD_TERMS_LIMIT = 12;

export type TermFaction = { name: string; progress: number; housesWon: number };
export type TermHouse = { name: string; completed: boolean; winner: string };
export type LandsraadTerm = {
  number: number;
  current: boolean;
  startTime: string | null;
  endTime: string | null;
  testTerm: boolean;
  reigning: string;
  activeDecree: string;
  electedDecree: string;
  winner: string;
  houseCount: number;
  housesCompleted: number;
  factions: TermFaction[];
  houses: TermHouse[];
};
export type LandsraadDecree = {
  name: string;
  weight: number;
  disabled: boolean;
  inRotation: boolean;
  active: boolean;
  elected: boolean;
};
export type LandsraadHistory = {
  /** Null when the Console has no history routes (older Console) or the read failed. */
  terms: LandsraadTerm[] | null;
  decrees: LandsraadDecree[] | null;
};

type Raw = Record<string, unknown>;
const obj = (value: unknown): Raw | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Raw) : null;
const text = (value: unknown, max = 80): string =>
  typeof value === 'string'
    ? value
        .replace(/\p{Cc}/gu, ' ')
        .trim()
        .slice(0, max)
    : '';
const count = (value: unknown): number => {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : 0;
};
const time = consoleTime;

function term(raw: unknown): LandsraadTerm | null {
  const row = obj(raw);
  if (!row || !Number.isSafeInteger(Number(row.number))) return null;
  const factions = Array.isArray(row.factions) ? row.factions : [];
  const houses = Array.isArray(row.houses) ? row.houses : [];
  return {
    number: Number(row.number),
    current: row.current === true,
    startTime: time(row.startTime),
    endTime: time(row.endTime),
    testTerm: row.testTerm === true,
    reigning: text(row.reigning ?? row.reigningFaction, 40),
    activeDecree: text(row.activeDecree),
    electedDecree: text(row.electedDecree),
    winner: text(row.winner ?? row.winningFaction, 40),
    houseCount: count(row.houseCount),
    housesCompleted: count(row.housesCompleted),
    factions: factions
      .map(obj)
      .filter((faction): faction is Raw => faction !== null && text(faction.name, 40) !== '')
      .slice(0, 8)
      .map((faction) => ({
        name: text(faction.name, 40),
        progress: count(faction.progress),
        housesWon: count(faction.housesWon),
      })),
    houses: houses
      .map(obj)
      .filter((house): house is Raw => house !== null)
      .slice(0, 40)
      .map((house) => ({
        name: text(house.name, 60),
        completed: house.completed === true,
        winner: text(house.winner ?? house.winningFaction, 40),
      })),
  };
}

/** `GET /api/admin/landsraad/terms` (or the stored list): newest first, at most LANDSRAAD_TERMS_LIMIT. */
export function parseTerms(raw: unknown): LandsraadTerm[] | null {
  const payload = obj(raw);
  const rows = Array.isArray(raw) ? raw : payload && Array.isArray(payload.terms) ? payload.terms : null;
  if (!rows || (payload && obj(payload.capabilities)?.landsraad === false)) return null;
  return rows
    .map(term)
    .filter((entry): entry is LandsraadTerm => entry !== null)
    .slice(0, LANDSRAAD_TERMS_LIMIT);
}

/** `GET /api/admin/landsraad/decrees` (or the stored list). */
export function parseDecrees(raw: unknown): LandsraadDecree[] | null {
  const payload = obj(raw);
  const rows = Array.isArray(raw) ? raw : payload && Array.isArray(payload.decrees) ? payload.decrees : null;
  if (!rows || (payload && obj(payload.capabilities)?.landsraad === false)) return null;
  return rows
    .map(obj)
    .filter((row): row is Raw => row !== null && text(row.name) !== '')
    .slice(0, 60)
    .map((row) => ({
      name: text(row.name),
      weight: count(row.weight),
      disabled: row.disabled === true,
      inRotation: row.inRotation === true,
      active: row.active === true,
      elected: row.elected === true,
    }));
}

/** Validates a stored history (the shape this module writes); both parts may be null. */
export function parseHistory(raw: unknown): LandsraadHistory | undefined {
  const payload = obj(raw);
  if (!payload) return undefined;
  const history = {
    terms: payload.terms == null ? null : parseTerms(payload.terms),
    decrees: payload.decrees == null ? null : parseDecrees(payload.decrees),
  };
  return history.terms || history.decrees ? history : undefined;
}

/** Faction name as one of the two Great Houses, for colouring. */
export function factionSide(name: string): 'atreides' | 'harkonnen' | null {
  const lower = name.trim().toLowerCase();
  return lower === 'atreides' || lower === 'harkonnen' ? lower : null;
}
