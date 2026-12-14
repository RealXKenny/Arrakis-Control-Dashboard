import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({ strings: new Map<string, string>(), lists: new Map<string, string[]>() }));
const redis = vi.hoisted(() => ({
  command: vi.fn(async ([name, key, start, stop]: Array<string | number>) => {
    if (name === 'GET') return store.strings.get(String(key)) ?? null;
    if (name === 'LRANGE') return (store.lists.get(String(key)) ?? []).slice(Number(start), Number(stop) + 1);
    throw new Error(`Unexpected ${name}`);
  }),
  // Mirrors the save script: revision check, then SET, LPUSH and LTRIM.
  eval: vi.fn(async (_script: string, [current, history]: string[], [expected, record, version, limit]: string[]) => {
    const raw = store.strings.get(current);
    const revision = raw ? (JSON.parse(raw).revision as number) : 0;
    if (revision !== Number(expected)) return 'conflict';
    store.strings.set(current, String(record));
    store.lists.set(history, [String(version), ...(store.lists.get(history) ?? [])].slice(0, Number(limit)));
    return 'ok';
  }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => redis }));

import { DEFAULT_RULE_BOOK } from '../../../src/features/rule-book/default-book';
import { ruleBookKeys } from '../../../src/lib/redis/keys';
import { readRuleBook, readRuleBookHistory, saveRuleBook } from '../../../src/features/rule-book/server/store';

const actor = { id: '100000000000000009', name: 'Admin' };
const NOW = Date.parse('2026-12-14T20:00:00.000Z');

beforeEach(() => {
  store.strings.clear();
  store.lists.clear();
});

describe('rule book store', () => {
  it('starts at revision 0 with the bot rules and no notice', async () => {
    expect(await readRuleBook()).toEqual({
      revision: 0,
      content: DEFAULT_RULE_BOOK,
      updatedAt: null,
      updatedBy: null,
      notice: null,
    });
    expect(await readRuleBookHistory()).toEqual([]);
  });

  it('saves versions with history and keeps the last notice until a new one is asked for', async () => {
    const first = await saveRuleBook({
      content: DEFAULT_RULE_BOOK,
      expectedRevision: 0,
      actor,
      notice: null,
      now: NOW,
    });
    expect(first.book).toMatchObject({ revision: 1, notice: null, updatedBy: actor });
    expect(first.version.changes).toEqual(['First version of the rule book']);

    const edited = structuredClone(DEFAULT_RULE_BOOK);
    edited.sections[0].rules.push('Be kind to new players.');
    const second = await saveRuleBook({
      content: edited,
      expectedRevision: 1,
      actor,
      notice: { summary: 'A new respect rule.' },
      now: NOW + 1000,
    });
    expect(second.book.notice).toEqual({
      revision: 2,
      summary: 'A new respect rule.',
      changes: ['Added rule 1.6'],
      createdAt: new Date(NOW + 1000).toISOString(),
    });

    edited.closing = 'Updated closing.';
    const third = await saveRuleBook({ content: edited, expectedRevision: 2, actor, notice: null, now: NOW + 2000 });
    expect(third.book.notice?.revision).toBe(2);

    const history = await readRuleBookHistory();
    expect(history.map((version) => [version.revision, version.notice])).toEqual([
      [3, false],
      [2, true],
      [1, false],
    ]);
    expect((await readRuleBook()).revision).toBe(3);
  });

  it('refuses a stale revision and an unchanged save without a notice', async () => {
    await saveRuleBook({ content: DEFAULT_RULE_BOOK, expectedRevision: 0, actor, notice: null });
    await expect(
      saveRuleBook({ content: DEFAULT_RULE_BOOK, expectedRevision: 0, actor, notice: null }),
    ).rejects.toMatchObject({ code: 'RULE_BOOK_CONFLICT', statusCode: 409 });
    await expect(
      saveRuleBook({ content: DEFAULT_RULE_BOOK, expectedRevision: 1, actor, notice: null }),
    ).rejects.toMatchObject({ code: 'RULE_BOOK_UNCHANGED' });
  });

  it('never falls back to the default when the saved record is unreadable', async () => {
    store.strings.set(ruleBookKeys.current, '{"revision":2,"content":{}}');
    await expect(readRuleBook()).rejects.toMatchObject({ code: 'RULE_BOOK_CORRUPT' });
  });

  it('keeps at most 30 versions', async () => {
    let content = structuredClone(DEFAULT_RULE_BOOK);
    for (let revision = 0; revision < 32; revision++) {
      content = structuredClone(content);
      content.closing = `Closing ${revision}`;
      await saveRuleBook({ content, expectedRevision: revision, actor, notice: null });
    }
    const history = await readRuleBookHistory();
    expect(history).toHaveLength(30);
    expect(history[0].revision).toBe(32);
  });
});
