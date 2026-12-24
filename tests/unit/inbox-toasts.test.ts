import { describe, expect, it } from 'vitest';
import { newToasts } from '../../src/features/inbox/toasts';

const alert = (id: string, priority = 'attention') => ({ id, priority });

describe('inbox pop-up notices', () => {
  it('shows each waiting alert once, urgent ones first and three at a time', () => {
    const waiting = [alert('a'), alert('b'), alert('c', 'urgent'), alert('d')];
    const first = newToasts(waiting, '');
    expect(first.shown.map((item) => item.id)).toEqual(['c', 'a', 'b']);
    const second = newToasts(waiting, first.seen);
    expect(second.shown.map((item) => item.id)).toEqual(['d']);
    expect(newToasts(waiting, second.seen).shown).toEqual([]);
  });
});
