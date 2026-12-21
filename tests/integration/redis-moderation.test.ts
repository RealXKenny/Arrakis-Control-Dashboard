import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { moderationKeys } from '../../src/lib/redis/keys';

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let cases: typeof import('../../src/features/moderation/server/cases-store');
let assistance: typeof import('../../src/features/assistance/server/requests-store');

beforeAll(async () => {
  direct = connectDirect(target);
  cases = await import('../../src/features/moderation/server/cases-store');
  assistance = await import('../../src/features/assistance/server/requests-store');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

const input = {
  subjectName: 'Reported player',
  summary: 'Verifiable report summary',
  evidence: 'Verifiable report evidence',
};
const moderator = { owner: 'moderator', name: 'Moderator' };

it('supports assignment, decisions, closure and bounded history with stale-write protection', async () => {
  const created = await cases.createPlayerReport(input, 'reporter', 'Reporter');
  const assigned = await cases.mutateModerationCase(
    created.id,
    { action: 'assign', revision: created.revision },
    moderator,
  );
  expect(assigned).toMatchObject({ status: 'assigned', assigneeOwner: 'moderator' });
  await expect(
    cases.mutateModerationCase(created.id, { action: 'assign', revision: created.revision }, moderator),
  ).rejects.toMatchObject({
    statusCode: 409,
  });
  const outcomes = await Promise.allSettled([
    cases.mutateModerationCase(
      created.id,
      { action: 'decide', revision: assigned.revision, decision: 'confirmed', reason: 'Evidence confirmed' },
      moderator,
    ),
    cases.mutateModerationCase(
      created.id,
      { action: 'decide', revision: assigned.revision, decision: 'dismissed', reason: 'Evidence dismissed' },
      { owner: 'other', name: 'Other' },
    ),
  ]);
  expect(outcomes.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
  const resolved = outcomes.find((result) => result.status === 'fulfilled')!.value;
  const closed = await cases.mutateModerationCase(
    created.id,
    { action: 'close', revision: resolved.revision },
    moderator,
  );
  expect(closed.status).toBe('closed');
  expect(closed.history.map((item) => item.action)).toEqual(['reported', 'assign', 'decide', 'close']);
  expect(await direct.ttl(moderationKeys.cases)).toBeGreaterThan(89 * 86400);
});

it('creates an assistance evidence snapshot on the first moderator action', async () => {
  const request = await assistance.createHelpRequest(
    { title: 'Assistance report', category: 'getting-started', details: 'Private request details' },
    'requester',
    'Requester',
  );
  await assistance.mutateHelpRequest(
    request.id,
    { action: 'report', revision: request.revision, reason: 'Reported assistance abuse' },
    'requester',
  );
  const [derived] = await cases.readModerationCases();
  expect(derived).toMatchObject({
    type: 'assistance-abuse',
    status: 'open',
    evidence: expect.stringContaining('Reported assistance abuse'),
  });
  const assigned = await cases.mutateModerationCase(
    derived.id,
    { action: 'assign', revision: derived.revision },
    moderator,
  );
  expect(assigned.status).toBe('assigned');
  const resolved = await cases.mutateModerationCase(
    derived.id,
    {
      action: 'decide',
      revision: assigned.revision,
      decision: 'dismissed',
      reason: 'Reviewed and dismissed',
    },
    moderator,
  );
  expect(resolved.decision).toBe('dismissed');
  expect(resolved.history.length).toBeGreaterThan(1);
});

it('merges duplicate reports into one case atomically and shows every reporter the outcome (#106)', async () => {
  const target = await cases.createPlayerReport(input, 'reporter-a', 'Reporter A');
  const first = await cases.createPlayerReport(
    { ...input, summary: 'Second account of the same fight' },
    'reporter-b',
    'Reporter B',
  );
  const second = await cases.createPlayerReport(
    { ...input, summary: 'Third account of the same fight' },
    'reporter-c',
    'Reporter C',
  );
  // An earlier merge is carried along: merge the third report into the second first.
  const intermediate = await cases.mutateModerationCase(
    first.id,
    { action: 'merge', revision: first.revision, sources: [{ id: second.id, revision: second.revision }] },
    moderator,
  );
  expect(intermediate.mergedReports?.map((report) => report.reporterOwner)).toEqual(['reporter-c']);

  // A stale source revision is refused and changes nothing.
  await expect(
    cases.mutateModerationCase(
      target.id,
      { action: 'merge', revision: target.revision, sources: [{ id: first.id, revision: first.revision }] },
      moderator,
    ),
  ).rejects.toMatchObject({ statusCode: 409 });
  // The case itself and duplicates are refused.
  await expect(
    cases.mutateModerationCase(
      target.id,
      { action: 'merge', revision: target.revision, sources: [{ id: target.id, revision: target.revision }] },
      moderator,
    ),
  ).rejects.toMatchObject({ statusCode: 400 });

  const merged = await cases.mutateModerationCase(
    target.id,
    { action: 'merge', revision: target.revision, sources: [{ id: intermediate.id, revision: intermediate.revision }] },
    moderator,
  );
  expect(merged.mergedReports?.map((report) => report.reporterName)).toEqual(['Reporter B', 'Reporter C']);
  expect(merged.history.at(-1)).toMatchObject({ action: 'merge', note: 'Merged 1 report from Reporter B' });
  expect((await cases.readModerationCases()).map((record) => record.id)).toEqual([target.id]);
  expect(await direct.hlen(moderationKeys.cases)).toBe(1);

  // Assign, decide and close: every reporter's own report list shows this case and its decision.
  const assigned = await cases.mutateModerationCase(
    target.id,
    { action: 'assign', revision: merged.revision },
    moderator,
  );
  const decided = await cases.mutateModerationCase(
    target.id,
    { action: 'decide', revision: assigned.revision, decision: 'confirmed', reason: 'All three accounts agree.' },
    moderator,
  );
  await cases.mutateModerationCase(target.id, { action: 'close', revision: decided.revision }, moderator);
  for (const owner of ['reporter-a', 'reporter-b', 'reporter-c']) {
    const [report] = await cases.readReporterCases(owner);
    expect(report).toMatchObject({ id: target.id, status: 'closed', decision: 'confirmed' });
  }
  const { reporterCaseView, moderationCaseView } = await import('../../src/features/moderation/model');
  const [forB] = await cases.readReporterCases('reporter-b');
  expect(reporterCaseView(forB!, 'reporter-b')).toMatchObject({ merged: true, decision: 'confirmed' });
  expect(reporterCaseView(forB!, 'reporter-a')).not.toHaveProperty('merged');
  // Moderators see the merged reports without any reporter account id.
  expect(JSON.stringify(moderationCaseView(forB!))).not.toContain('reporter-b');

  // A closed case can take no more reports.
  const late = await cases.createPlayerReport(input, 'reporter-d', 'Reporter D');
  const closed = (await cases.readModerationCases()).find((record) => record.id === target.id)!;
  await expect(
    cases.mutateModerationCase(
      target.id,
      { action: 'merge', revision: closed.revision, sources: [{ id: late.id, revision: late.revision }] },
      moderator,
    ),
  ).rejects.toMatchObject({ statusCode: 409 });
});
