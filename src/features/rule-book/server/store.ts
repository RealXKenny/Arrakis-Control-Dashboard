import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { ruleBookKeys } from '../../../lib/redis/keys';
import { DEFAULT_RULE_BOOK } from '../default-book';
import {
  describeRuleBookChanges,
  ruleBookContentSchema,
  RULE_BOOK_LIMITS,
  type RuleBook,
  type RuleBookContent,
  type RuleBookVersion,
} from '../model';

/**
 * The rule book lives in two keys of one Redis slot: the current version (JSON) and a list of saved versions, newest
 * first and capped at `RULE_BOOK_LIMITS.history`. One script checks the revision, replaces the current version and
 * records the history entry, so two administrators saving at once can never both win.
 */
const SAVE = `-- rule-book:save
local raw = redis.call('GET', KEYS[1])
local current = 0
if raw then
  local ok, value = pcall(cjson.decode, raw)
  if not ok or type(value) ~= 'table' or type(value.revision) ~= 'number' then return 'corrupt' end
  current = value.revision
end
if current ~= tonumber(ARGV[1]) then return 'conflict' end
redis.call('SET', KEYS[1], ARGV[2])
redis.call('LPUSH', KEYS[2], ARGV[3])
redis.call('LTRIM', KEYS[2], 0, tonumber(ARGV[4]) - 1)
return 'ok'
`;

const MAX_RECORD = 96 * 1024;

const person = z.object({ id: z.string().regex(/^\d{5,25}$/), name: z.string().max(100) }).strict();
const noticeSchema = z
  .object({
    revision: z.number().int().positive(),
    summary: z.string().max(RULE_BOOK_LIMITS.noticeSummary),
    changes: z.array(z.string().max(200)).max(RULE_BOOK_LIMITS.changes),
    createdAt: z.string().datetime(),
  })
  .strict();
const recordSchema = z
  .object({
    revision: z.number().int().positive(),
    content: ruleBookContentSchema,
    updatedAt: z.string().datetime(),
    updatedBy: person,
    notice: noticeSchema.nullable(),
  })
  .strict();
const versionSchema = z
  .object({
    revision: z.number().int().positive(),
    savedAt: z.string().datetime(),
    savedBy: person,
    changes: z.array(z.string().max(200)).max(RULE_BOOK_LIMITS.changes),
    notice: z.boolean(),
    content: ruleBookContentSchema,
  })
  .strict();

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The rule book is temporarily unavailable.', 503, 'RULE_BOOK_UNAVAILABLE', true);
  return redis;
}

function parse<T>(raw: unknown, schema: z.ZodType<unknown>): T | null {
  if (typeof raw !== 'string' || raw.length > MAX_RECORD) return null;
  try {
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? (parsed.data as T) : null;
  } catch {
    return null;
  }
}

/** The current rule book. Revision 0 (nothing saved yet) carries the bot's original rules as the starting point. */
export async function readRuleBook(): Promise<RuleBook> {
  const raw = await storage().command(['GET', ruleBookKeys.current]);
  if (raw === null || raw === undefined)
    return { revision: 0, content: DEFAULT_RULE_BOOK, updatedAt: null, updatedBy: null, notice: null };
  const record = parse<RuleBook>(raw, recordSchema);
  // A record that no longer reads is never replaced by the default: that would quietly post old rules to Discord.
  if (!record) throw new AppError('The saved rule book could not be read.', 500, 'RULE_BOOK_CORRUPT', true);
  return record;
}

/** Saved versions, newest first. Entries that no longer read are skipped. */
export async function readRuleBookHistory(): Promise<RuleBookVersion[]> {
  const raw = await storage().command(['LRANGE', ruleBookKeys.history, 0, RULE_BOOK_LIMITS.history - 1]);
  if (!Array.isArray(raw)) throw new Error('Invalid Redis list response');
  return raw.flatMap((entry) => {
    const version = parse<RuleBookVersion>(entry, versionSchema);
    return version ? [version] : [];
  });
}

/**
 * Saves a new version when `expectedRevision` is still the current one. With `notice`, the version carries a change
 * notice for the bot to post; otherwise the last notice stays as it was (the bot posts each notice only once).
 */
export async function saveRuleBook(input: {
  content: RuleBookContent;
  expectedRevision: number;
  actor: { id: string; name: string };
  notice: { summary: string } | null;
  now?: number;
}): Promise<{ book: RuleBook; version: RuleBookVersion }> {
  const content = ruleBookContentSchema.parse(input.content) as RuleBookContent;
  const current = await readRuleBook();
  if (current.revision !== input.expectedRevision)
    throw new AppError(
      'Someone else saved the rule book first. Reload to see their version.',
      409,
      'RULE_BOOK_CONFLICT',
      true,
    );
  if (current.revision > 0 && JSON.stringify(current.content) === JSON.stringify(content) && !input.notice)
    throw new AppError('Nothing changed since the last saved version.', 400, 'RULE_BOOK_UNCHANGED', true);

  const savedAt = new Date(input.now ?? Date.now()).toISOString();
  const revision = current.revision + 1;
  const changes = describeRuleBookChanges(current.revision > 0 ? current.content : null, content);
  const book: RuleBook = {
    revision,
    content,
    updatedAt: savedAt,
    updatedBy: input.actor,
    notice: input.notice ? { revision, summary: input.notice.summary, changes, createdAt: savedAt } : current.notice,
  };
  const version: RuleBookVersion = {
    revision,
    savedAt,
    savedBy: input.actor,
    changes,
    notice: input.notice !== null,
    content,
  };
  const record = JSON.stringify(book);
  if (record.length > MAX_RECORD) throw new AppError('The rule book is too long.', 413, 'RULE_BOOK_TOO_LARGE', true);
  const result = await storage().eval(
    SAVE,
    [ruleBookKeys.current, ruleBookKeys.history],
    [input.expectedRevision, record, JSON.stringify(version), RULE_BOOK_LIMITS.history],
  );
  if (result === 'conflict')
    throw new AppError(
      'Someone else saved the rule book first. Reload to see their version.',
      409,
      'RULE_BOOK_CONFLICT',
      true,
    );
  if (result !== 'ok') throw new AppError('The saved rule book could not be read.', 500, 'RULE_BOOK_CORRUPT', true);
  return { book, version };
}
