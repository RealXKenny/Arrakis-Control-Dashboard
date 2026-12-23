import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { moderationKeys } from '../../../lib/redis/keys';
import { readHelpRequests } from '../../assistance/server/requests-store';
import { recordReportTrend } from './trends-store';
import {
  MODERATION_CASE_LIMIT,
  MODERATION_HISTORY_LIMIT,
  MODERATION_MERGE_LIMIT,
  assistanceModerationCase,
  isMergeableCase,
  moderationActionSchema,
  moderationCaseSchema,
  reportInputSchema,
  type MergedReport,
  type ModerationCase,
} from '../model';

/**
 * Per-case size limit, checked on every read. 64 KiB leaves room for a case holding the most merged reports (#106);
 * a single report is at most about 8 KiB. Raised from 24 KiB in 2.1.1, which only loosens the check.
 */
const MAX_RECORD_BYTES = 65_536;
const RETENTION_SECONDS = 90 * 86_400;
const READ = `-- moderation-cases-read
if redis.call('HLEN', KEYS[1]) > tonumber(ARGV[1]) then return false end
for _, id in ipairs(redis.call('HKEYS', KEYS[1])) do
  if redis.call('HSTRLEN', KEYS[1], id) > tonumber(ARGV[2]) then return false end
end
if redis.call('EXISTS', KEYS[1]) == 1 then redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3])) end
return redis.call('HGETALL', KEYS[1])
`;
const CREATE = `-- moderation-case-create
if redis.call('HLEN', KEYS[1]) >= tonumber(ARGV[3]) then return 'full' end
redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[4]))
return 'ok'
`;
const MUTATE = `-- moderation-case-mutate
local id = ARGV[1]
local raw = redis.call('HGET', KEYS[1], id)
local expected = ARGV[2]
local action = ARGV[4]
if raw then
  local ok, old = pcall(cjson.decode, raw)
  if not ok or type(old) ~= 'table' then return 'invalid' end
  if old.revision ~= expected then return 'conflict' end
else
  if expected ~= '' then return 'conflict' end
  if redis.call('HLEN', KEYS[1]) >= tonumber(ARGV[5]) then return 'full' end
end
local allowed = (action == 'assign' and true) or (action == 'unassign' and true) or (action == 'decide' and true) or (action == 'close' and true) or (action == 'evidence' and true)
if not allowed then return 'invalid' end
if action == 'assign' then
  if raw and cjson.decode(raw).status ~= 'open' then return 'closed' end
elseif action == 'unassign' then
  if raw and cjson.decode(raw).status ~= 'assigned' then return 'closed' end
elseif action == 'decide' then
  if raw and cjson.decode(raw).status ~= 'assigned' then return 'closed' end
elseif action == 'close' then
  if raw and cjson.decode(raw).status ~= 'resolved' then return 'closed' end
elseif action == 'evidence' then
  if raw and cjson.decode(raw).status == 'closed' then return 'closed' end
end
redis.call('HSET', KEYS[1], id, ARGV[3])
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[6]))
return 'ok'
`;

/**
 * Merge reports into one case (#106), atomically in the one cases hash: the target and every source must still be at
 * the revision the moderator saw and still open or assigned, then the target is replaced and the sources removed.
 * ARGV: target id, target revision, new target JSON, retention seconds, then source id/revision pairs.
 */
const MERGE = `-- moderation-case-merge
local function check(id, revision)
  local raw = redis.call('HGET', KEYS[1], id)
  if not raw then return 'missing' end
  local ok, record = pcall(cjson.decode, raw)
  if not ok or type(record) ~= 'table' then return 'invalid' end
  if record.revision ~= revision then return 'conflict' end
  if record.status ~= 'open' and record.status ~= 'assigned' then return 'closed' end
  return nil
end
local failed = check(ARGV[1], ARGV[2])
if failed then return failed end
for index = 5, #ARGV, 2 do
  failed = check(ARGV[index], ARGV[index + 1])
  if failed then return failed end
end
redis.call('HSET', KEYS[1], ARGV[1], ARGV[3])
for index = 5, #ARGV, 2 do redis.call('HDEL', KEYS[1], ARGV[index]) end
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[4]))
return 'ok'
`;

function unavailable() {
  return new AppError('Moderation cases are temporarily unavailable.', 503, 'MODERATION_UNAVAILABLE', true);
}
function conflict() {
  return new AppError('This case changed. Refresh before trying again.', 409, 'MODERATION_CONFLICT', true);
}
function storage() {
  const redis = getRedisClient();
  if (!redis) throw unavailable();
  return redis;
}
function parseCase(id: string, raw: unknown): ModerationCase {
  if (typeof raw !== 'string' || Buffer.byteLength(raw) > MAX_RECORD_BYTES) throw unavailable();
  try {
    const parsed = moderationCaseSchema.parse(JSON.parse(raw));
    if (parsed.id !== id) throw new Error('ID mismatch');
    return parsed;
  } catch {
    throw unavailable();
  }
}

async function readStoredCases(): Promise<ModerationCase[]> {
  try {
    const values = await storage().eval(
      READ,
      [moderationKeys.cases],
      [MODERATION_CASE_LIMIT, MAX_RECORD_BYTES, RETENTION_SECONDS],
    );
    if (!Array.isArray(values) || values.length % 2 || values.length > MODERATION_CASE_LIMIT * 2) throw unavailable();
    const records: ModerationCase[] = [];
    for (let index = 0; index < values.length; index += 2) {
      if (typeof values[index] !== 'string') throw unavailable();
      records.push(parseCase(values[index], values[index + 1]));
    }
    return records;
  } catch {
    throw unavailable();
  }
}

export async function readModerationCases(): Promise<ModerationCase[]> {
  const [stored, assistance] = await Promise.all([readStoredCases(), readHelpRequests()]);
  const byId = new Map(stored.map((record) => [record.id, record]));
  for (const request of assistance) {
    if (byId.has(request.id)) continue;
    const derived = assistanceModerationCase(request);
    if (derived) byId.set(derived.id, derived);
  }
  return [...byId.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
}
async function readModerationCase(id: string) {
  return (await readModerationCases()).find((record) => record.id === id) ?? null;
}
/** The member's own reports, including cases their report was merged into (#106). */
export async function readReporterCases(owner: string) {
  return (await readModerationCases()).filter(
    (record) =>
      record.reporterOwner === owner || Boolean(record.mergedReports?.some((report) => report.reporterOwner === owner)),
  );
}

/** A member's report about a base marketplace listing (#22), filed into the same moderator queue. */
export async function createListingReport(
  listing: { id: string; title: string },
  reason: string,
  owner: string,
  reporterName: string,
) {
  return createPlayerReport(
    {
      subjectName: `Base listing: ${listing.title}`.slice(0, 120),
      summary: reason,
      evidence: `Marketplace listing /bases/${listing.id} (id ${listing.id}). Hide or remove it from /moderation/marketplace.`,
    },
    owner,
    reporterName,
    'listing-report',
  );
}

export async function createPlayerReport(
  input: unknown,
  owner: string,
  reporterName: string,
  type: 'player-report' | 'listing-report' = 'player-report',
) {
  const parsed = reportInputSchema.safeParse(input);
  if (!parsed.success)
    throw new AppError('Check the report subject, summary and evidence.', 400, 'INVALID_PLAYER_REPORT', true);
  const now = new Date().toISOString();
  const next = moderationCaseSchema.parse({
    id: randomUUID(),
    type,
    reporterOwner: owner,
    reporterName,
    ...parsed.data,
    sourceId: null,
    status: 'open',
    assigneeOwner: null,
    assigneeName: null,
    decision: null,
    decisionReason: null,
    createdAt: now,
    updatedAt: now,
    closedAt: null,
    revision: randomUUID(),
    history: [{ action: 'reported', actorName: reporterName, at: now, note: null }],
  });
  let result: unknown;
  try {
    result = await storage().eval(
      CREATE,
      [moderationKeys.cases],
      [next.id, JSON.stringify(next), MODERATION_CASE_LIMIT, RETENTION_SECONDS],
    );
  } catch {
    throw unavailable();
  }
  if (result === 'full') throw new AppError('The moderation queue is full.', 409, 'MODERATION_FULL', true);
  if (result !== 'ok') throw unavailable();
  // Report trends (#210): counted only once the report is saved; never throws.
  await recordReportTrend(type, now);
  return next;
}

export async function mutateModerationCase(id: string, input: unknown, actor: { owner: string; name: string }) {
  const parsed = moderationActionSchema.safeParse(input);
  if (!parsed.success) throw new AppError('Choose a valid case action.', 400, 'INVALID_MODERATION_ACTION', true);
  const current = await readModerationCase(id);
  if (!current) throw new AppError('Case not found.', 404, 'MODERATION_NOT_FOUND', true);
  const stored = (await readStoredCases()).find((record) => record.id === id);
  if (stored && stored.revision !== parsed.data.revision) throw conflict();
  if (parsed.data.action === 'merge') return mergeModerationCases(current, stored, parsed.data, actor);
  const action = parsed.data.action;
  const now = new Date().toISOString();
  const next: ModerationCase = { ...current, updatedAt: now, revision: randomUUID(), history: [...current.history] };
  if (action === 'assign') {
    next.status = 'assigned';
    next.assigneeOwner = actor.owner;
    next.assigneeName = actor.name;
  }
  if (action === 'unassign') {
    next.status = 'open';
    next.assigneeOwner = null;
    next.assigneeName = null;
  }
  if (action === 'decide') {
    next.status = 'resolved';
    next.decision = parsed.data.decision;
    next.decisionReason = parsed.data.reason;
  }
  if (action === 'close') {
    next.status = 'closed';
    next.closedAt = now;
  }
  if (action === 'evidence') {
    if (current.status === 'closed')
      throw new AppError('This case is not in the required state for that action.', 409, 'MODERATION_CLOSED', true);
    next.evidence = `${current.evidence}\n\n[${actor.name}, ${now.slice(0, 10)}] ${parsed.data.text}`;
    if (next.evidence.length > 4000)
      throw new AppError('This case has no room for more evidence.', 409, 'MODERATION_EVIDENCE_FULL', true);
  }
  next.history.push({ action, actorName: actor.name, at: now, note: action === 'decide' ? parsed.data.reason : null });
  next.history = next.history.slice(-MODERATION_HISTORY_LIMIT);
  let result: unknown;
  try {
    result = await storage().eval(
      MUTATE,
      [moderationKeys.cases],
      [id, stored?.revision ?? '', JSON.stringify(next), action, MODERATION_CASE_LIMIT, RETENTION_SECONDS],
    );
  } catch {
    throw unavailable();
  }
  if (result === 'conflict') throw conflict();
  if (result === 'closed')
    throw new AppError('This case is not in the required state for that action.', 409, 'MODERATION_CLOSED', true);
  if (result === 'full') throw new AppError('The moderation queue is full.', 409, 'MODERATION_FULL', true);
  if (result !== 'ok') throw unavailable();
  return next;
}

/** A source report as it is kept on the case it was merged into, plus any reports merged into it before. */
function asMerged(record: ModerationCase): MergedReport[] {
  return [
    {
      id: record.id,
      reporterOwner: record.reporterOwner,
      reporterName: record.reporterName,
      summary: record.summary,
      evidence: record.evidence,
      createdAt: record.createdAt,
    },
    ...(record.mergedReports ?? []),
  ];
}

/**
 * Merge duplicate reports into one case (#106). The target keeps its own report, status and assignee; every source
 * report (and anything merged into it before) is appended to `mergedReports` and the source cases are removed, so
 * moderators work one case and its decision reaches every reporter (`readReporterCases`). Only stored member reports
 * that are still open or assigned can take part; the Lua script re-checks every revision and status at commit.
 */
async function mergeModerationCases(
  target: ModerationCase,
  stored: ModerationCase | undefined,
  input: { revision: string; sources: Array<{ id: string; revision: string }> },
  actor: { owner: string; name: string },
): Promise<ModerationCase> {
  if (!stored || !isMergeableCase(stored))
    throw new AppError(
      'Reports can only be merged into an open or assigned member report.',
      409,
      'MODERATION_CLOSED',
      true,
    );
  const ids = input.sources.map((source) => source.id);
  if (new Set(ids).size !== ids.length || ids.includes(target.id))
    throw new AppError('Pick each report once, and not the case itself.', 400, 'INVALID_MODERATION_ACTION', true);
  const all = await readStoredCases();
  const sources = input.sources.map((source) => {
    const record = all.find((entry) => entry.id === source.id);
    if (!record) throw new AppError('One of the reports no longer exists.', 404, 'MODERATION_NOT_FOUND', true);
    if (record.revision !== source.revision) throw conflict();
    if (!isMergeableCase(record))
      throw new AppError('Only open or assigned member reports can be merged.', 409, 'MODERATION_CLOSED', true);
    return record;
  });
  const merged = [...(target.mergedReports ?? []), ...sources.flatMap(asMerged)];
  if (merged.length > MODERATION_MERGE_LIMIT)
    throw new AppError(
      `A case can hold at most ${MODERATION_MERGE_LIMIT} merged reports.`,
      409,
      'MODERATION_MERGE_FULL',
      true,
    );
  const now = new Date().toISOString();
  const names = [...new Set(sources.map((record) => record.reporterName))].join(', ');
  const next: ModerationCase = {
    ...target,
    mergedReports: merged,
    updatedAt: now,
    revision: randomUUID(),
    history: [
      ...target.history,
      {
        action: 'merge',
        actorName: actor.name,
        at: now,
        note: `Merged ${sources.length} ${sources.length === 1 ? 'report' : 'reports'} from ${names}`.slice(0, 2000),
      },
    ].slice(-MODERATION_HISTORY_LIMIT),
  };
  const parsed = moderationCaseSchema.parse(next);
  // Every stored case must stay under the per-record read limit, or the whole queue would fail to load.
  if (Buffer.byteLength(JSON.stringify(parsed)) > MAX_RECORD_BYTES)
    throw new AppError('This case is too large to merge more reports into.', 409, 'MODERATION_MERGE_FULL', true);
  let result: unknown;
  try {
    result = await storage().eval(
      MERGE,
      [moderationKeys.cases],
      [
        target.id,
        input.revision,
        JSON.stringify(parsed),
        RETENTION_SECONDS,
        ...input.sources.flatMap((source) => [source.id, source.revision]),
      ],
    );
  } catch {
    throw unavailable();
  }
  if (result === 'conflict') throw conflict();
  if (result === 'missing')
    throw new AppError('One of the reports no longer exists.', 404, 'MODERATION_NOT_FOUND', true);
  if (result === 'closed')
    throw new AppError('Only open or assigned member reports can be merged.', 409, 'MODERATION_CLOSED', true);
  if (result !== 'ok') throw unavailable();
  return parsed;
}
