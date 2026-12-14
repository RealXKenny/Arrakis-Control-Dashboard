import '../../../lib/assert-server';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { BOT_MODULE_IDS, EMPTY_SWITCHES, type BotControlReport, type BotSwitches } from '../control';

const SWITCHES_KEY = 'arrakis:bot-control:v1:switches';
const REPORT_KEY = 'arrakis:bot-control:v1:report';

const moduleId = z.enum(BOT_MODULE_IDS as [string, ...string[]]);

const switchesSchema = z
  .object({
    revision: z.number().int().min(0),
    paused: z.array(moduleId).max(BOT_MODULE_IDS.length),
    updatedAt: z.number().int().nullable(),
    updatedBy: z
      .string()
      .regex(/^\d{17,20}$/)
      .nullable(),
  })
  .strict();

/** What the bot sends each time it asks for the switches. Ids it does not know yet are dropped, not refused. */
export const botControlReportSchema = z
  .object({
    version: z
      .string()
      .trim()
      .regex(/^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-[0-9A-Za-z.-]{1,32})?$/),
    appliedRevision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    modules: z
      .array(
        z
          .object({
            id: z.string().regex(/^[a-z][a-z0-9-]{0,39}$/),
            configured: z.boolean(),
            running: z.boolean(),
          })
          .strict(),
      )
      .max(40),
  })
  .strict();

export type BotControlReportInput = z.infer<typeof botControlReportSchema>;

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Bot control storage is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

export async function readBotSwitches(): Promise<BotSwitches> {
  const value = await storage().get<unknown>(SWITCHES_KEY);
  if (value === null) return { ...EMPTY_SWITCHES, paused: [] };
  const parsed = switchesSchema.safeParse(value);
  // A damaged record must never pause anything by itself: treat it as "everything runs".
  return parsed.success ? (parsed.data as BotSwitches) : { ...EMPTY_SWITCHES, paused: [] };
}

// Compare-and-set on the stored revision so two admins in two tabs can't overwrite each other.
const SAVE = `
local current = redis.call('GET', KEYS[1])
local revision = 0
if current then
  local ok, decoded = pcall(cjson.decode, current)
  if ok and type(decoded) == 'table' and tonumber(decoded.revision) then revision = tonumber(decoded.revision) end
end
if revision ~= tonumber(ARGV[1]) then return 0 end
redis.call('SET', KEYS[1], ARGV[2])
return 1
`;

/**
 * Pause or resume one module. Throws STATE_CONFLICT when `expectedRevision` is not the stored one (someone else
 * changed the switches first); the caller reloads and asks again.
 */
export async function setBotModulePaused(input: {
  module: (typeof BOT_MODULE_IDS)[number];
  paused: boolean;
  expectedRevision: number;
  actor: string;
  now?: number;
}): Promise<BotSwitches> {
  const current = await readBotSwitches();
  if (current.revision !== input.expectedRevision)
    throw new AppError('The bot switches changed. Reload and try again.', 409, 'STATE_CONFLICT', true);
  const paused = new Set(current.paused);
  if (input.paused) paused.add(input.module);
  else paused.delete(input.module);
  const next: BotSwitches = {
    revision: current.revision + 1,
    paused: BOT_MODULE_IDS.filter((id) => paused.has(id)),
    updatedAt: input.now ?? Date.now(),
    updatedBy: input.actor,
  };
  const saved = await storage().eval(SAVE, [SWITCHES_KEY], [input.expectedRevision, JSON.stringify(next)]);
  if (Number(saved) !== 1)
    throw new AppError('The bot switches changed. Reload and try again.', 409, 'STATE_CONFLICT', true);
  return next;
}

export async function saveBotControlReport(input: BotControlReportInput, now = Date.now()): Promise<void> {
  const known = new Set<string>(BOT_MODULE_IDS);
  const report: BotControlReport = {
    version: input.version,
    appliedRevision: input.appliedRevision,
    modules: input.modules.filter((module) => known.has(module.id)) as BotControlReport['modules'],
    receivedAt: now,
  };
  await storage().set(REPORT_KEY, report, { ex: 7 * 86_400 });
}

const storedReportSchema = botControlReportSchema.extend({ receivedAt: z.number().int() });

export async function readBotControlReport(): Promise<BotControlReport | null> {
  const value = await storage().get<unknown>(REPORT_KEY);
  if (!value) return null;
  const parsed = storedReportSchema.safeParse(value);
  if (!parsed.success) return null;
  const known = new Set<string>(BOT_MODULE_IDS);
  return {
    ...parsed.data,
    modules: parsed.data.modules.filter((module) => known.has(module.id)),
  } as BotControlReport;
}
