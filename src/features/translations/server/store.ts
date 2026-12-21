import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { translationSuggestionKeys } from '../../../lib/redis/keys';
import {
  SUGGESTION_LIMIT,
  SUGGESTION_PENDING_PER_MEMBER,
  SUGGESTION_REJECTED_DAYS,
  translationSuggestionSchema,
  type SuggestionLocale,
  type TranslationSuggestion,
} from '../model';

/**
 * Translation suggestion storage (#218): one no-expiry hash, id -> JSON record, under its own hash tag. Every change is
 * one Lua script, so limits, duplicate checks and revision checks hold across dashboard processes. Rejected
 * suggestions are pruned 30 days after the decision on the next new suggestion; pending and accepted ones stay until
 * an administrator decides or removes them.
 */

const MAX_RECORD_BYTES = 8_192;

/**
 * KEYS: records. ARGV: id, record JSON, total limit, per-member pending limit, owner, locale, English text, prune
 * cutoff (ISO; rejected suggestions decided before it are removed first).
 */
const CREATE = `-- translation-suggestion-create
local pending = 0
for _, id in ipairs(redis.call('HKEYS', KEYS[1])) do
  local raw = redis.call('HGET', KEYS[1], id)
  local ok, record = pcall(cjson.decode, raw)
  if ok and type(record) == 'table' then
    if record.status == 'rejected' and type(record.decidedAt) == 'string' and record.decidedAt < ARGV[8] then
      redis.call('HDEL', KEYS[1], id)
    elseif record.status == 'pending' and record.owner == ARGV[5] then
      pending = pending + 1
      if record.locale == ARGV[6] and record.en == ARGV[7] then return 'duplicate' end
    end
  end
end
if pending >= tonumber(ARGV[4]) then return 'member-full' end
if redis.call('HLEN', KEYS[1]) >= tonumber(ARGV[3]) then return 'full' end
redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
return 'ok'
`;

const READ = `-- translation-suggestions-read
return redis.call('HGETALL', KEYS[1])
`;

/** KEYS: records. ARGV: id, expected revision, new JSON (empty to remove), expected status ('pending' or 'decided'). */
const DECIDE = `-- translation-suggestion-decide
local raw = redis.call('HGET', KEYS[1], ARGV[1])
if not raw then return 'missing' end
local ok, record = pcall(cjson.decode, raw)
if not ok or type(record) ~= 'table' then return 'invalid' end
if record.revision ~= ARGV[2] then return 'conflict' end
if ARGV[4] == 'pending' and record.status ~= 'pending' then return 'decided' end
if ARGV[4] == 'decided' and record.status == 'pending' then return 'pending' end
if ARGV[3] == '' then redis.call('HDEL', KEYS[1], ARGV[1]) else redis.call('HSET', KEYS[1], ARGV[1], ARGV[3]) end
return 'ok'
`;

function storage() {
  const redis = getRedisClient();
  if (!redis) throw unavailable();
  return redis;
}
const unavailable = () =>
  new AppError('Translation suggestions are temporarily unavailable.', 503, 'SUGGESTIONS_UNAVAILABLE', true);

/** Every stored suggestion, newest first. Damaged records are skipped rather than failing the list. */
export async function readSuggestions(): Promise<TranslationSuggestion[]> {
  let values: unknown;
  try {
    values = await storage().eval(READ, [translationSuggestionKeys.records], []);
  } catch {
    throw unavailable();
  }
  if (!Array.isArray(values) || values.length % 2) throw unavailable();
  const records: TranslationSuggestion[] = [];
  for (let index = 0; index < values.length; index += 2) {
    const id = values[index];
    const raw = values[index + 1];
    if (typeof id !== 'string' || typeof raw !== 'string' || Buffer.byteLength(raw) > MAX_RECORD_BYTES) continue;
    try {
      const record = translationSuggestionSchema.parse(JSON.parse(raw));
      if (record.id === id) records.push(record);
    } catch {
      // A damaged record is left out; an administrator can still see every valid one.
    }
  }
  return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
}

export async function createSuggestion(input: {
  locale: SuggestionLocale;
  en: string;
  current: string;
  suggestion: string;
  note: string | null;
  owner: string;
  ownerName: string;
  now?: Date;
}): Promise<TranslationSuggestion> {
  const now = input.now ?? new Date();
  const record = translationSuggestionSchema.parse({
    id: randomUUID(),
    locale: input.locale,
    en: input.en,
    current: input.current,
    suggestion: input.suggestion,
    note: input.note || null,
    owner: input.owner,
    ownerName: input.ownerName,
    status: 'pending',
    createdAt: now.toISOString(),
    decidedAt: null,
    decidedByName: null,
    revision: randomUUID(),
  });
  const cutoff = new Date(now.getTime() - SUGGESTION_REJECTED_DAYS * 86_400_000).toISOString();
  let result: unknown;
  try {
    result = await storage().eval(
      CREATE,
      [translationSuggestionKeys.records],
      [
        record.id,
        JSON.stringify(record),
        SUGGESTION_LIMIT,
        SUGGESTION_PENDING_PER_MEMBER,
        record.owner,
        record.locale,
        record.en,
        cutoff,
      ],
    );
  } catch {
    throw unavailable();
  }
  if (result === 'duplicate')
    throw new AppError(
      'You already suggested a translation for this text. Wait for a reviewer first.',
      409,
      'SUGGESTION_DUPLICATE',
      true,
    );
  if (result === 'member-full')
    throw new AppError(
      `You have ${SUGGESTION_PENDING_PER_MEMBER} suggestions waiting for review. Try again once some are reviewed.`,
      409,
      'SUGGESTION_MEMBER_FULL',
      true,
    );
  if (result === 'full')
    throw new AppError('The suggestion list is full. Try again later.', 409, 'SUGGESTIONS_FULL', true);
  if (result !== 'ok') throw unavailable();
  return record;
}

/** Accept or reject a pending suggestion, or remove a decided one, at the revision the reviewer saw. */
export async function decideSuggestion(input: {
  id: string;
  revision: string;
  decision: 'accept' | 'reject' | 'remove';
  reviewerName: string;
  now?: Date;
}): Promise<TranslationSuggestion | null> {
  const record = (await readSuggestions()).find((entry) => entry.id === input.id);
  if (!record) throw new AppError('That suggestion no longer exists.', 404, 'SUGGESTION_NOT_FOUND', true);
  const next =
    input.decision === 'remove'
      ? null
      : translationSuggestionSchema.parse({
          ...record,
          status: input.decision === 'accept' ? 'accepted' : 'rejected',
          decidedAt: (input.now ?? new Date()).toISOString(),
          decidedByName: input.reviewerName,
          revision: randomUUID(),
        });
  let result: unknown;
  try {
    result = await storage().eval(
      DECIDE,
      [translationSuggestionKeys.records],
      [input.id, input.revision, next ? JSON.stringify(next) : '', input.decision === 'remove' ? 'decided' : 'pending'],
    );
  } catch {
    throw unavailable();
  }
  if (result === 'missing') throw new AppError('That suggestion no longer exists.', 404, 'SUGGESTION_NOT_FOUND', true);
  if (result === 'conflict' || result === 'decided' || result === 'pending')
    throw new AppError('This suggestion changed. Refresh before trying again.', 409, 'SUGGESTION_CONFLICT', true);
  if (result !== 'ok') throw unavailable();
  return next;
}
