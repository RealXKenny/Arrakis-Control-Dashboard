import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { moderationKeys } from '../../../lib/redis/keys';
import { caseTemplateListSchema, DEFAULT_CASE_TEMPLATES, type CaseTemplate, type CaseTemplateSet } from '../templates';

/**
 * Case templates (#172): one JSON record under `arrakis:{moderation}:templates`, no expiry. Revision 0 means nothing
 * was saved yet and the built-in templates apply. One script checks the revision before writing, so two
 * administrators saving at once can never both win; the second gets a conflict and reloads.
 */
const SAVE = `-- moderation-templates:save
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

const MAX_RECORD = 64 * 1024;

const recordSchema = z
  .object({
    revision: z.number().int().positive(),
    templates: caseTemplateListSchema,
    updatedAt: z.iso.datetime(),
    updatedBy: z.object({ id: z.string().regex(/^\d{5,25}$/), name: z.string().max(100) }).strict(),
  })
  .strict();

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Case templates are temporarily unavailable.', 503, 'TEMPLATES_UNAVAILABLE', true);
  return redis;
}

const corrupt = () => new AppError('The saved case templates could not be read.', 500, 'TEMPLATES_CORRUPT', true);
const conflict = () =>
  new AppError('Someone else saved the case templates first. Reload to see them.', 409, 'TEMPLATES_CONFLICT', true);

/**
 * The current templates. A record that no longer reads is an error, never silently replaced by the built-in list,
 * so an administrator's templates are not lost from view by a damaged value.
 */
export async function readCaseTemplates(): Promise<CaseTemplateSet> {
  const raw = await storage().command(['GET', moderationKeys.templates]);
  if (raw === null || raw === undefined)
    return { revision: 0, templates: [...DEFAULT_CASE_TEMPLATES], updatedAt: null, updatedByName: null };
  if (typeof raw !== 'string' || raw.length > MAX_RECORD) throw corrupt();
  let parsed: z.infer<typeof recordSchema>;
  try {
    parsed = recordSchema.parse(JSON.parse(raw));
  } catch {
    throw corrupt();
  }
  return {
    revision: parsed.revision,
    templates: parsed.templates,
    updatedAt: parsed.updatedAt,
    updatedByName: parsed.updatedBy.name,
  };
}

/** Saves the whole list when `expectedRevision` is still current. Returns the new set. */
export async function saveCaseTemplates(input: {
  templates: CaseTemplate[];
  expectedRevision: number;
  actor: { id: string; name: string };
  now?: number;
}): Promise<CaseTemplateSet> {
  const templates = caseTemplateListSchema.parse(input.templates);
  const current = await readCaseTemplates();
  if (current.revision !== input.expectedRevision) throw conflict();
  const record = {
    revision: current.revision + 1,
    templates,
    updatedAt: new Date(input.now ?? Date.now()).toISOString(),
    updatedBy: { id: input.actor.id, name: input.actor.name.slice(0, 100) },
  };
  const json = JSON.stringify(record);
  if (json.length > MAX_RECORD)
    throw new AppError('The case templates are too long.', 413, 'TEMPLATES_TOO_LARGE', true);
  const result = await storage().eval(SAVE, [moderationKeys.templates], [input.expectedRevision, json]);
  if (result === 'conflict') throw conflict();
  if (result !== 'ok') throw corrupt();
  return {
    revision: record.revision,
    templates,
    updatedAt: record.updatedAt,
    updatedByName: record.updatedBy.name,
  };
}
