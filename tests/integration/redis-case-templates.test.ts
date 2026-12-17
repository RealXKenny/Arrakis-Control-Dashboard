import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { DEFAULT_CASE_TEMPLATES } from '../../src/features/moderation/templates';

/* #172: case templates on real Redis (standalone or Cluster): defaults, revision CAS, damaged records. */
const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/moderation/server/templates-store');
const actor = { id: '300000000000000001', name: 'Admin' };
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/moderation/server/templates-store');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

it('starts from the built-in templates and keeps saved ones without expiry', async () => {
  expect(await store.readCaseTemplates()).toMatchObject({ revision: 0, templates: DEFAULT_CASE_TEMPLATES });
  const templates = [{ ...DEFAULT_CASE_TEMPLATES[1], action: 'Move the build; 3-day timeout.' }];
  const saved = await store.saveCaseTemplates({ templates, expectedRevision: 0, actor });
  expect(saved).toMatchObject({ revision: 1, templates, updatedByName: 'Admin' });
  expect(await store.readCaseTemplates()).toEqual(saved);
  expect(await direct.ttl('arrakis:{moderation}:templates')).toBe(-1);
});

it('lets only one of two saves from the same revision win', async () => {
  const results = await Promise.allSettled(
    ['A', 'B'].map((title) =>
      store.saveCaseTemplates({
        templates: [{ ...DEFAULT_CASE_TEMPLATES[0], title }],
        expectedRevision: 0,
        actor,
      }),
    ),
  );
  expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
  expect(results.find((result) => result.status === 'rejected')).toMatchObject({
    reason: { code: 'TEMPLATES_CONFLICT' },
  });
  expect((await store.readCaseTemplates()).revision).toBe(1);
});

it('reports a damaged record instead of falling back to the built-in list', async () => {
  await direct.set('arrakis:{moderation}:templates', '{"revision":1,"templates":"nope"}');
  await expect(store.readCaseTemplates()).rejects.toMatchObject({ code: 'TEMPLATES_CORRUPT' });
  await expect(store.saveCaseTemplates({ templates: [], expectedRevision: 1, actor })).rejects.toMatchObject({
    code: 'TEMPLATES_CORRUPT',
  });
});
