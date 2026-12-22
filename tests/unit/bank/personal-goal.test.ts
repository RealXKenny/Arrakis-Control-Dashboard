import { describe, expect, it, vi } from 'vitest';

const store = new Map<string, string>();
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    command: async ([verb, key, value]: string[]) => {
      if (verb === 'SET') store.set(key!, value!);
      if (verb === 'DEL') store.delete(key!);
      return store.get(key!) ?? null;
    },
  }),
}));

import {
  clearPersonalGoal,
  readPersonalGoal,
  savePersonalGoal,
} from '../../../src/features/bank/server/personal-goal-store';

describe('personal savings goal (#294)', () => {
  it('keeps one goal per member and reports a damaged one', async () => {
    await savePersonalGoal('a', { name: 'New base', amount: '5000', deadline: null });
    expect(await readPersonalGoal('a')).toEqual({ name: 'New base', amount: '5000', deadline: null });
    expect(await readPersonalGoal('b')).toBeNull();
    store.set('arrakis:{bank:b}:goal', 'nonsense');
    await expect(readPersonalGoal('b')).rejects.toMatchObject({ code: 'SAVINGS_GOAL_UNAVAILABLE' });
    await clearPersonalGoal('a');
    expect(await readPersonalGoal('a')).toBeNull();
  });
});
