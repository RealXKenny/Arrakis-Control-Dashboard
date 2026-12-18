import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

/* #218: translation suggestions on real Redis (standalone or Cluster): limits, duplicates, revision checks, pruning. */
const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/translations/server/store');
let keys: typeof import('../../src/lib/redis/keys');
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/translations/server/store');
  keys = await import('../../src/lib/redis/keys');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

const input = (patch: Partial<Parameters<typeof store.createSuggestion>[0]> = {}) => ({
  locale: 'de' as const,
  en: 'Audit log',
  current: 'Prüfprotokoll',
  suggestion: 'Auditprotokoll',
  note: null,
  owner: 'member-1',
  ownerName: 'Member One',
  ...patch,
});

it('stores, lists newest first and refuses a second pending suggestion for the same text', async () => {
  const first = await store.createSuggestion(input({ now: new Date('2027-06-01T00:00:00Z') }));
  await store.createSuggestion(input({ en: 'Bank', current: 'Bank', now: new Date('2027-06-02T00:00:00Z') }));
  expect((await store.readSuggestions()).map((entry) => entry.en)).toEqual(['Bank', 'Audit log']);
  await expect(store.createSuggestion(input())).rejects.toMatchObject({ code: 'SUGGESTION_DUPLICATE' });
  // Another member, or another language, may suggest for the same text.
  await store.createSuggestion(input({ owner: 'member-2' }));
  await store.createSuggestion(input({ locale: 'fr', current: 'Journal d’audit' }));
  expect(await store.readSuggestions()).toHaveLength(4);
  expect(first.status).toBe('pending');
});

it('limits pending suggestions per member', async () => {
  for (let index = 0; index < 20; index += 1) await store.createSuggestion(input({ en: `Phrase ${index}` }));
  await expect(store.createSuggestion(input({ en: 'One more' }))).rejects.toMatchObject({
    code: 'SUGGESTION_MEMBER_FULL',
  });
  await store.createSuggestion(input({ en: 'One more', owner: 'member-2' }));
});

it('decides at the revision the reviewer saw, once, and removes only decided suggestions', async () => {
  const created = await store.createSuggestion(input());
  await expect(
    store.decideSuggestion({ id: created.id, revision: created.revision, decision: 'remove', reviewerName: 'Kenny' }),
  ).rejects.toMatchObject({ code: 'SUGGESTION_CONFLICT' });
  const accepted = await store.decideSuggestion({
    id: created.id,
    revision: created.revision,
    decision: 'accept',
    reviewerName: 'Kenny',
  });
  expect(accepted).toMatchObject({ status: 'accepted', decidedByName: 'Kenny' });
  await expect(
    store.decideSuggestion({ id: created.id, revision: created.revision, decision: 'reject', reviewerName: 'Kenny' }),
  ).rejects.toMatchObject({ code: 'SUGGESTION_CONFLICT' });
  // Once decided, the same member may suggest again for that text.
  await store.createSuggestion(input());
  await store.decideSuggestion({
    id: created.id,
    revision: accepted!.revision,
    decision: 'remove',
    reviewerName: 'Kenny',
  });
  expect((await store.readSuggestions()).map((entry) => entry.id)).not.toContain(created.id);
  await expect(
    store.decideSuggestion({ id: created.id, revision: accepted!.revision, decision: 'remove', reviewerName: 'Kenny' }),
  ).rejects.toMatchObject({ code: 'SUGGESTION_NOT_FOUND' });
});

it('prunes rejected suggestions 30 days after the decision and skips damaged records', async () => {
  const old = await store.createSuggestion(input({ now: new Date('2027-05-01T00:00:00Z') }));
  await store.decideSuggestion({
    id: old.id,
    revision: old.revision,
    decision: 'reject',
    reviewerName: 'Kenny',
    now: new Date('2027-05-02T00:00:00Z'),
  });
  await direct.hset(keys.translationSuggestionKeys.records, 'broken', '{not json');
  expect(await store.readSuggestions()).toHaveLength(1);
  await store.createSuggestion(input({ en: 'Bank', current: 'Bank', now: new Date('2027-06-15T00:00:00Z') }));
  const left = await store.readSuggestions();
  expect(left.map((entry) => entry.en)).toEqual(['Bank']);
});
