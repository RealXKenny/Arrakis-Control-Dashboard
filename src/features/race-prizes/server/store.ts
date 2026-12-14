import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { racePrizeKeys } from '../../../lib/redis/keys';
import {
  isHolidayBonusWeek,
  PRIZE_AMOUNT,
  PRIZE_BOARDS,
  PRIZE_LIMITS,
  withBonus,
  type PrizeBoard,
  type PrizeSettings,
  type WeekPrizes,
} from '../model';

/**
 * Weekly race prize amounts (#250). Administrators save one settings record (revision CAS in one Lua script); each
 * board's week fixes its amounts the first time the week is read (`SET NX`), so a change applies from the next week
 * and a week is always paid what its page showed. Boards with no saved amounts keep using their server setting.
 */
const SAVE = `-- race-prizes:save
local raw = redis.call('GET', KEYS[1])
local current = 0
if raw then
  local ok, value = pcall(cjson.decode, raw)
  if not ok or type(value) ~= 'table' or type(value.revision) ~= 'number' then return 'corrupt' end
  current = value.revision
end
if current ~= tonumber(ARGV[1]) then return 'conflict' end
redis.call('SET', KEYS[1], ARGV[2])
return 'ok'
`;

const ENV: Record<
  PrizeBoard,
  'SOLARIS_WEEKLY_PRIZES' | 'DUNGEON_WEEKLY_PRIZES' | 'PVP_WEEKLY_PRIZES' | 'PLAYTIME_WEEKLY_PRIZES'
> = {
  solaris: 'SOLARIS_WEEKLY_PRIZES',
  dungeons: 'DUNGEON_WEEKLY_PRIZES',
  pvp: 'PVP_WEEKLY_PRIZES',
  playtime: 'PLAYTIME_WEEKLY_PRIZES',
};
/** Week amounts outlive the week so a late payment still reads them. */
const WEEK_RETAIN_SECONDS = 120 * 86_400;

const amounts = z.array(z.string().regex(PRIZE_AMOUNT)).max(PRIZE_LIMITS.places);
export const prizeBoardsSchema = z
  .object(Object.fromEntries(PRIZE_BOARDS.map((board) => [board, amounts.nullable().optional()])))
  .strict();
const recordSchema = z
  .object({
    revision: z.number().int().positive(),
    boards: prizeBoardsSchema,
    holidayBonus: z.boolean(),
    updatedAt: z.string().datetime(),
    updatedBy: z.object({ id: z.string().regex(/^\d{5,25}$/), name: z.string().max(100) }).strict(),
  })
  .strict();
// Bonus weeks can hold amounts one digit longer than a setting allows.
const weekSchema = z
  .object({ prizes: z.array(z.string().regex(/^[1-9]\d{0,14}$/)).max(PRIZE_LIMITS.places), bonus: z.boolean() })
  .strict();

const memory = { settings: null as string | null, weeks: new Map<string, string>() };
export function resetPrizeAmountsForTests() {
  memory.settings = null;
  memory.weeks.clear();
}

const EMPTY: PrizeSettings = { revision: 0, boards: {}, holidayBonus: true, updatedAt: null, updatedBy: null };

/** A board's amounts from its server setting ("500000,250000,100000"). */
export function serverSettingPrizes(board: PrizeBoard): string[] {
  return (getServerEnv()[ENV[board]] ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

export async function readPrizeSettings(): Promise<PrizeSettings> {
  const client = getRedisClient();
  const raw = client ? await client.command(['GET', racePrizeKeys.settings]) : memory.settings;
  if (raw === null || raw === undefined) return EMPTY;
  try {
    const parsed = recordSchema.safeParse(JSON.parse(String(raw)));
    if (parsed.success) return parsed.data as PrizeSettings;
  } catch {
    /* falls through */
  }
  // An unreadable record never silently falls back to other amounts: prizes are money.
  throw new AppError('The saved prize amounts could not be read.', 500, 'RACE_PRIZES_CORRUPT', true);
}

/** The amounts a board pays right now, before any bonus: the saved amounts, else its server setting. */
export function currentPrizes(settings: PrizeSettings, board: PrizeBoard): string[] {
  const saved = settings.boards[board];
  return saved ? [...saved] : serverSettingPrizes(board);
}

export async function savePrizeSettings(input: {
  expectedRevision: number;
  boards: PrizeSettings['boards'];
  holidayBonus: boolean;
  actor: { id: string; name: string };
  now?: number;
}): Promise<PrizeSettings> {
  const boards = prizeBoardsSchema.parse(input.boards) as PrizeSettings['boards'];
  const current = await readPrizeSettings();
  if (current.revision !== input.expectedRevision)
    throw new AppError('Someone else saved the prizes first. Reload to see them.', 409, 'RACE_PRIZES_CONFLICT', true);
  const next: PrizeSettings = {
    revision: current.revision + 1,
    boards,
    holidayBonus: input.holidayBonus,
    updatedAt: new Date(input.now ?? Date.now()).toISOString(),
    updatedBy: input.actor,
  };
  const record = JSON.stringify(next);
  const client = getRedisClient();
  if (!client) {
    memory.settings = record;
    return next;
  }
  const result = await client.eval(SAVE, [racePrizeKeys.settings], [input.expectedRevision, record]);
  if (result === 'conflict')
    throw new AppError('Someone else saved the prizes first. Reload to see them.', 409, 'RACE_PRIZES_CONFLICT', true);
  if (result !== 'ok')
    throw new AppError('The saved prize amounts could not be read.', 500, 'RACE_PRIZES_CORRUPT', true);
  return next;
}

function parseWeek(raw: unknown): WeekPrizes | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = weekSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * The prizes of `board`'s week `weekId`. The first read fixes them (the amounts saved at that moment, doubled in the
 * holiday bonus week when the bonus is on); every later read, the close of the week and the payment use the same.
 */
export async function weekPrizes(board: PrizeBoard, weekId: string): Promise<WeekPrizes> {
  const key = racePrizeKeys.week(board, weekId);
  const client = getRedisClient();
  const stored = parseWeek(client ? await client.command(['GET', key]) : memory.weeks.get(key));
  if (stored) return stored;
  const settings = await readPrizeSettings();
  const bonus = settings.holidayBonus && isHolidayBonusWeek(weekId);
  const fixed: WeekPrizes = { prizes: withBonus(currentPrizes(settings, board), bonus), bonus };
  const record = JSON.stringify(fixed);
  if (!client) {
    if (!memory.weeks.has(key)) memory.weeks.set(key, record);
    return parseWeek(memory.weeks.get(key)) ?? fixed;
  }
  if ((await client.command(['SET', key, record, 'EX', WEEK_RETAIN_SECONDS, 'NX'])) === 'OK') return fixed;
  // Another process fixed the week first: use its amounts.
  return parseWeek(await client.command(['GET', key])) ?? fixed;
}

/** The `prizes` and `prizeBonus` fields of a race page's answer for its current week. */
export async function weekPrizeView(
  board: PrizeBoard,
  weekId: string,
): Promise<{ prizes: string[]; prizeBonus: boolean }> {
  const week = await weekPrizes(board, weekId);
  return { prizes: week.prizes, prizeBonus: week.bonus };
}
