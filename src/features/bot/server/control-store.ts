import '../../../lib/assert-server';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { randomUUID } from 'node:crypto';
import {
  BOT_MODULE_IDS,
  EMPTY_SETTINGS,
  EMPTY_SWITCHES,
  modulePausedAt,
  type BotAction,
  type BotActionType,
  type BotControlReport,
  type BotGuildDirectory,
  type BotModuleId,
  type BotSettingOverrides,
  type BotSwitches,
} from '../control';

const SWITCHES_KEY = 'arrakis:bot-control:v1:switches';
const REPORT_KEY = 'arrakis:bot-control:v1:report';
const GUILD_KEY = 'arrakis:bot-control:v1:guild';
const ACTIONS_KEY = 'arrakis:bot-control:v1:actions';
const SETTINGS_KEY = 'arrakis:bot-control:v1:settings';

const SNOWFLAKE = /^\d{17,20}$/;
/** Environment names the bot may report as channel or role settings (`_IDS`: a list of channels, #57). */
export const SETTING_KEY = /^[A-Z][A-Z0-9_]{0,60}_(?:CHANNEL|ROLE|CATEGORY)_IDS?$/;
/**
 * A setting value: one id, or for a list setting up to 25 comma-separated channel ids. Which shape a key may hold is
 * checked against the kind the bot reported (`checkSettingTarget`); the bot checks it again before applying it.
 */
export const SETTING_VALUE = /^\d{17,20}(?:,\d{17,20}){0,24}$/;
const MAX_ACTIONS = 50;
const MAX_QUEUED = 10;

const moduleId = z.enum(BOT_MODULE_IDS as [string, ...string[]]);

const switchesSchema = z
  .object({
    revision: z.number().int().min(0),
    paused: z.array(moduleId).max(BOT_MODULE_IDS.length),
    pausedAt: z.partialRecord(moduleId, z.number().int().min(0)).optional(),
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
    /** Only the shard that runs dashboard jobs (shard 0) sets this; the others never get jobs. */
    takesActions: z.boolean().optional(),
    results: z
      .array(
        z
          .object({
            id: z.string().uuid(),
            ok: z.boolean(),
            message: z.string().trim().max(300),
          })
          .strict(),
      )
      .max(20)
      .optional(),
    settings: z
      .object({
        appliedRevision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
        savedRevision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
      })
      .strict()
      .optional(),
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
  const now = input.now ?? Date.now();
  const paused = new Set(current.paused);
  if (input.paused) paused.add(input.module);
  else paused.delete(input.module);
  const ids = BOT_MODULE_IDS.filter((id) => paused.has(id));
  // Keep each module's own pause time; pausing an already paused module does not move it.
  const pausedAt: Partial<Record<BotModuleId, number>> = {};
  for (const id of ids) {
    const since = id === input.module && !current.paused.includes(id) ? now : modulePausedAt(current, id);
    if (since !== null) pausedAt[id] = since;
  }
  const next: BotSwitches = {
    revision: current.revision + 1,
    paused: ids,
    pausedAt,
    updatedAt: now,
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
    settings: input.settings ?? null,
    receivedAt: now,
  };
  await storage().set(REPORT_KEY, report, { ex: 7 * 86_400 });
}

const storedReportSchema = z
  .object({
    version: z.string(),
    appliedRevision: z.number().int(),
    modules: z.array(z.object({ id: z.string(), configured: z.boolean(), running: z.boolean() })),
    settings: z.object({ appliedRevision: z.number().int(), savedRevision: z.number().int() }).nullable().default(null),
    receivedAt: z.number().int(),
  })
  .strip();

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

// ---------------------------------------------------------------------------------------------------------------
// Guild directory: the channels, roles, panels and settings the bot reports (POST /api/v1/bot/guild).

const channelType = z.enum(['text', 'announcement', 'forum', 'voice', 'stage', 'category']);

export const botGuildSchema = z
  .object({
    guildId: z.string().regex(SNOWFLAKE),
    channels: z
      .array(
        z
          .object({
            id: z.string().regex(SNOWFLAKE),
            name: z.string().trim().min(1).max(100),
            type: channelType,
            parentId: z.string().regex(SNOWFLAKE).nullable(),
            position: z.number().int().min(0).max(10_000),
          })
          .strict(),
      )
      .max(500),
    roles: z
      .array(
        z
          .object({
            id: z.string().regex(SNOWFLAKE),
            name: z.string().trim().min(1).max(100),
            color: z.number().int().min(0).max(0xffffff),
            position: z.number().int().min(0).max(10_000),
            managed: z.boolean(),
            elevated: z.boolean(),
          })
          .strict(),
      )
      .max(250),
    panels: z.array(z.string().trim().min(1).max(60)).max(40),
    settings: z
      .array(
        z
          .object({
            key: z.string().regex(SETTING_KEY),
            kind: z.enum(['channel', 'role', 'category', 'channels']),
            group: z.string().trim().min(1).max(40),
            label: z.string().trim().min(1).max(80),
            value: z.string().regex(SETTING_VALUE).nullable(),
          })
          .strict(),
      )
      .max(150),
  })
  .strict();

export type BotGuildInput = z.infer<typeof botGuildSchema>;

export async function saveBotGuild(input: BotGuildInput, now = Date.now()): Promise<void> {
  await storage().set(GUILD_KEY, { ...input, receivedAt: now }, { ex: 7 * 86_400 });
}

export async function readBotGuild(): Promise<BotGuildDirectory | null> {
  const value = await storage().get<unknown>(GUILD_KEY);
  if (!value) return null;
  const parsed = botGuildSchema.extend({ receivedAt: z.number().int() }).safeParse(value);
  return parsed.success ? (parsed.data as BotGuildDirectory) : null;
}

// ---------------------------------------------------------------------------------------------------------------
// Jobs for the bot. Each job is handed out once (queued -> sent in one script) and never handed out again, so a
// bot that restarts halfway can't post an announcement twice; a job with no report stays "sent".

const actionSchema = z.object({
  id: z.string(),
  type: z.string(),
  params: z.record(z.string(), z.string()).catch({}),
  summary: z.string(),
  status: z.enum(['queued', 'sent', 'done', 'failed']),
  result: z.string().nullable().catch(null),
  createdAt: z.number(),
  createdBy: z.string(),
  sentAt: z.number().nullable().catch(null),
  finishedAt: z.number().nullable().catch(null),
});

function readList(raw: unknown): BotAction[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    const parsed = actionSchema.safeParse(item);
    return parsed.success ? [parsed.data as BotAction] : [];
  });
}

export async function readBotActions(): Promise<BotAction[]> {
  return readList(await storage().get<unknown>(ACTIONS_KEY));
}

const ENQUEUE = `
local raw = redis.call('GET', KEYS[1])
local list = {}
if raw then
  local ok, decoded = pcall(cjson.decode, raw)
  if ok and type(decoded) == 'table' then list = decoded end
end
local queued = 0
for _, item in ipairs(list) do if item.status == 'queued' then queued = queued + 1 end end
if queued >= tonumber(ARGV[2]) then return 0 end
table.insert(list, cjson.decode(ARGV[1]))
while #list > tonumber(ARGV[3]) do table.remove(list, 1) end
redis.call('SET', KEYS[1], cjson.encode(list))
return 1
`;

/** Queues a job. Refused (429 TOO_MANY_JOBS) while ten jobs already wait for the bot. */
export async function queueBotAction(input: {
  type: BotActionType;
  params: Record<string, string>;
  summary: string;
  actor: string;
  now?: number;
}): Promise<BotAction> {
  const action: BotAction = {
    id: randomUUID(),
    type: input.type,
    params: input.params,
    summary: input.summary,
    status: 'queued',
    result: null,
    createdAt: input.now ?? Date.now(),
    createdBy: input.actor,
    sentAt: null,
    finishedAt: null,
  };
  // cjson writes an empty table as {}; keep params an object either way.
  const saved = await storage().eval(ENQUEUE, [ACTIONS_KEY], [JSON.stringify(action), MAX_QUEUED, MAX_ACTIONS]);
  if (Number(saved) !== 1)
    throw new AppError('Ten jobs are already waiting for the bot. Try again in a minute.', 429, 'TOO_MANY_JOBS', true);
  return action;
}

const HAND_OUT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return '[]' end
local ok, list = pcall(cjson.decode, raw)
if not ok or type(list) ~= 'table' then return '[]' end
local out = {}
for _, item in ipairs(list) do
  if item.status == 'queued' and #out < tonumber(ARGV[2]) then
    item.status = 'sent'
    item.sentAt = tonumber(ARGV[1])
    table.insert(out, { id = item.id, type = item.type, params = item.params })
  end
end
if #out == 0 then return '[]' end
redis.call('SET', KEYS[1], cjson.encode(list))
return cjson.encode(out)
`;

export type HandedAction = { id: string; type: BotActionType; params: Record<string, string> };

/** Marks up to five queued jobs as sent and returns them, oldest first. */
export async function handOutBotActions(now = Date.now()): Promise<HandedAction[]> {
  const raw = await storage().eval(HAND_OUT, [ACTIONS_KEY], [now, 5]);
  let decoded: unknown;
  try {
    decoded = JSON.parse(String(raw));
  } catch {
    return [];
  }
  if (!Array.isArray(decoded)) return [];
  return decoded.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const { id, type, params } = item as Record<string, unknown>;
    if (typeof id !== 'string' || typeof type !== 'string') return [];
    const clean =
      params && typeof params === 'object' && !Array.isArray(params)
        ? Object.fromEntries(Object.entries(params).filter(([, value]) => typeof value === 'string'))
        : {};
    return [{ id, type: type as BotActionType, params: clean as Record<string, string> }];
  });
}

const FINISH = `
local raw = redis.call('GET', KEYS[1])
if not raw then return 0 end
local ok, list = pcall(cjson.decode, raw)
if not ok or type(list) ~= 'table' then return 0 end
local results = cjson.decode(ARGV[2])
local changed = 0
for _, item in ipairs(list) do
  for _, result in ipairs(results) do
    if item.id == result.id and item.status == 'sent' then
      if result.ok then item.status = 'done' else item.status = 'failed' end
      item.result = result.message
      item.finishedAt = tonumber(ARGV[1])
      changed = changed + 1
    end
  end
end
if changed > 0 then redis.call('SET', KEYS[1], cjson.encode(list)) end
return changed
`;

/** Records what the bot reported for jobs it was handed. Reports for other jobs change nothing. */
export async function finishBotActions(
  results: Array<{ id: string; ok: boolean; message: string }>,
  now = Date.now(),
): Promise<void> {
  if (results.length === 0) return;
  await storage().eval(FINISH, [ACTIONS_KEY], [now, JSON.stringify(results)]);
}

// ---------------------------------------------------------------------------------------------------------------
// Channel and role overrides. The bot saves them and applies them at its next start.

const settingsSchema = z
  .object({
    revision: z.number().int().min(0),
    values: z.record(z.string().regex(SETTING_KEY), z.string().regex(SETTING_VALUE)),
    updatedAt: z.number().int().nullable(),
    updatedBy: z.string().regex(SNOWFLAKE).nullable(),
  })
  .strict();

export async function readBotSettings(): Promise<BotSettingOverrides> {
  const value = await storage().get<unknown>(SETTINGS_KEY);
  if (value === null) return { ...EMPTY_SETTINGS, values: {} };
  const parsed = settingsSchema.safeParse(value);
  // A damaged record must never move the bot to other channels: treat it as no overrides.
  return parsed.success ? (parsed.data as BotSettingOverrides) : { ...EMPTY_SETTINGS, values: {} };
}

/** Sets one override, or removes it (`value: null`) so the environment value applies again. Revision CAS. */
export async function setBotSetting(input: {
  key: string;
  value: string | null;
  expectedRevision: number;
  actor: string;
  now?: number;
}): Promise<BotSettingOverrides> {
  const current = await readBotSettings();
  if (current.revision !== input.expectedRevision)
    throw new AppError('The bot settings changed. Reload and try again.', 409, 'STATE_CONFLICT', true);
  const values = { ...current.values };
  if (input.value === null) delete values[input.key];
  else values[input.key] = input.value;
  const next: BotSettingOverrides = {
    revision: current.revision + 1,
    values,
    updatedAt: input.now ?? Date.now(),
    updatedBy: input.actor,
  };
  const saved = await storage().eval(SAVE, [SETTINGS_KEY], [input.expectedRevision, JSON.stringify(next)]);
  if (Number(saved) !== 1)
    throw new AppError('The bot settings changed. Reload and try again.', 409, 'STATE_CONFLICT', true);
  return next;
}
