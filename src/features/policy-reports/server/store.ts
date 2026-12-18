import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { policyReportKeys } from '../../../lib/redis/keys';
import {
  OVERFLOW_GROUP,
  POLICY_REPORT_DAYS,
  POLICY_REPORT_GROUPS_PER_DAY,
  groupKey,
  summarizePolicyReports,
  type PolicyReport,
  type PolicyReportSummary,
} from '../model';

/**
 * Browser policy report storage (#213). Two hashes per UTC day under the `{policy-reports}` hash tag (Cluster safe):
 * group -> count and group -> last seen. Both expire one day after the 30-day window, so a report is removed after
 * 30 days without any cleanup job. A day holds at most `POLICY_REPORT_GROUPS_PER_DAY` groups; later new groups are
 * counted together under `OVERFLOW_GROUP`, so a flood of made-up reports cannot grow Redis without limit.
 */

const DAY_MS = 86_400_000;
const TTL_SECONDS = (POLICY_REPORT_DAYS + 1) * 86_400;

/** KEYS: counts, seen. ARGV: max groups, overflow group, ttl, now (ms), then the group names. */
const RECORD = `-- policy-reports-record
for index = 5, #ARGV do
  local group = ARGV[index]
  if redis.call('HEXISTS', KEYS[1], group) == 0 and redis.call('HLEN', KEYS[1]) >= tonumber(ARGV[1]) then
    group = ARGV[2]
  end
  redis.call('HINCRBY', KEYS[1], group, 1)
  redis.call('HSET', KEYS[2], group, ARGV[4])
end
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3]))
redis.call('EXPIRE', KEYS[2], tonumber(ARGV[3]))
return 'ok'
`;

/** KEYS: counts and seen of each day, in pairs. Returns each hash's HGETALL in the same order. */
const READ = `-- policy-reports-read
local out = {}
for index = 1, #KEYS do out[index] = redis.call('HGETALL', KEYS[index]) end
return out
`;

const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new Error('Browser policy reports need Redis.');
  return redis;
}

/** Count the reports of one request on today's UTC day. */
export async function recordPolicyReports(reports: readonly PolicyReport[], now: number = Date.now()): Promise<void> {
  if (!reports.length) return;
  const day = dayOf(now);
  await storage().eval(
    RECORD,
    [policyReportKeys.counts(day), policyReportKeys.seen(day)],
    [POLICY_REPORT_GROUPS_PER_DAY, OVERFLOW_GROUP, TTL_SECONDS, now, ...reports.map(groupKey)],
  );
}

const pairs = (value: unknown, number: boolean) => {
  const out: Record<string, number> = {};
  if (!Array.isArray(value)) return out;
  for (let index = 0; index + 1 < value.length; index += 2) {
    const parsed = Number(value[index + 1]);
    if (Number.isSafeInteger(parsed) && (!number || parsed > 0)) out[String(value[index])] = parsed;
  }
  return out;
};

/** The groups of the last 30 UTC days, most reports first. Throws when Redis cannot be read. */
export async function readPolicyReports(now: number = Date.now()): Promise<PolicyReportSummary> {
  const days = Array.from({ length: POLICY_REPORT_DAYS }, (_, index) => dayOf(now - index * DAY_MS));
  const reply = await storage().eval(
    READ,
    days.flatMap((day) => [policyReportKeys.counts(day), policyReportKeys.seen(day)]),
    [],
  );
  if (!Array.isArray(reply) || reply.length !== days.length * 2) throw new Error('Unexpected policy report reply.');
  return summarizePolicyReports(
    days.map((_, index) => ({ counts: pairs(reply[index * 2], true), lastSeen: pairs(reply[index * 2 + 1], false) })),
  );
}
