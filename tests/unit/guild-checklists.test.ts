import { describe, expect, it } from 'vitest';
import {
  applyChecklistChange,
  checklistInputSchema,
  emptyChecklists,
  type Checklist,
} from '../../src/features/guilds/checklists';

const listId = '11111111-1111-4111-8111-111111111111';
const itemId = '22222222-2222-4222-8222-222222222222';
const lists: Checklist[] = [{ id: listId, title: 'Raid prep', items: [{ id: itemId, text: 'Water', doneBy: null }] }];
const newId = () => '33333333-3333-4333-8333-333333333333';
const revision = null;

describe('guild checklists', () => {
  it('starts empty', () => {
    expect(emptyChecklists('12')).toEqual({ guildId: '12', revision: null, lists: [] });
  });

  it('records who ticked an item and clears it on untick', () => {
    const tick = { action: 'tick', revision, listId, itemId, done: true } as const;
    const ticked = applyChecklistChange(lists, tick, 'Kai', newId);
    expect(ticked?.[0]?.items[0]?.doneBy).toBe('Kai');
    const cleared = applyChecklistChange(ticked ?? [], { ...tick, done: false }, 'Kai', newId);
    expect(cleared?.[0]?.items[0]?.doneBy).toBeNull();
    expect(lists[0]?.items[0]?.doneBy).toBeNull();
  });

  it('adds and removes lists and items', () => {
    expect(applyChecklistChange(lists, { action: 'add-list', revision, title: 'Base' }, 'Kai', newId)).toHaveLength(2);
    const added = applyChecklistChange(lists, { action: 'add-item', revision, listId, text: 'Fuel' }, 'Kai', newId);
    expect(added?.[0]?.items.map((item) => item.text)).toEqual(['Water', 'Fuel']);
    expect(
      applyChecklistChange(lists, { action: 'delete-item', revision, listId, itemId }, 'Kai', newId)?.[0]?.items,
    ).toEqual([]);
    expect(applyChecklistChange(lists, { action: 'delete-list', revision, listId }, 'Kai', newId)).toEqual([]);
  });

  it('reports a list or item that is gone', () => {
    const missing = newId();
    expect(applyChecklistChange(lists, { action: 'delete-list', revision, listId: missing }, 'Kai', newId)).toBeNull();
    expect(
      applyChecklistChange(lists, { action: 'delete-item', revision, listId, itemId: missing }, 'Kai', newId),
    ).toBeNull();
  });

  it('refuses unknown fields, such as a caller naming who ticked', () => {
    expect(
      checklistInputSchema.safeParse({ action: 'tick', revision, listId, itemId, done: true, doneBy: 'Someone' })
        .success,
    ).toBe(false);
  });
});
