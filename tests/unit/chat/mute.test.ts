import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadMuted, matchesSearch, MAX_MUTED, saveMuted, senderKey } from '../../../src/features/chat/mute';

function stubStorage(initial?: string, fail = false) {
  const store = new Map<string, string>(initial === undefined ? [] : [['arrakis:chat-muted:v1', initial]]);
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => {
        if (fail) throw new Error('blocked');
        return store.get(key) ?? null;
      },
      setItem: (key: string, value: string) => {
        if (fail) throw new Error('blocked');
        store.set(key, value);
      },
    },
  });
  return store;
}

afterEach(() => vi.unstubAllGlobals());

describe('Live Chat search and mute', () => {
  it('keys a sender by stable ID, or by normalized name when there is none', () => {
    expect(senderKey({ source: 'discord', senderId: '42', senderName: 'Paul' })).toBe('discord:42');
    expect(senderKey({ source: 'game', senderId: null, senderName: '  Paul Atreides ' } as never)).toBe(
      'game:paul atreides',
    );
  });

  it('searches sender names and text without case', () => {
    const message = { senderName: 'Chani', content: 'Spice at the ridge' };
    expect(matchesSearch(message, '')).toBe(true);
    expect(matchesSearch(message, 'chani')).toBe(true);
    expect(matchesSearch(message, ' RIDGE ')).toBe(true);
    expect(matchesSearch(message, 'harkonnen')).toBe(false);
  });

  it('round-trips the mute list and drops malformed or oversized entries', () => {
    const store = stubStorage();
    saveMuted([{ key: 'discord:1', name: 'Stilgar' }]);
    expect(loadMuted()).toEqual([{ key: 'discord:1', name: 'Stilgar' }]);
    store.set(
      'arrakis:chat-muted:v1',
      JSON.stringify([{ key: 'a', name: 'ok' }, { key: 5 }, null, { key: 'x'.repeat(300), name: 'long' }]),
    );
    expect(loadMuted()).toEqual([{ key: 'a', name: 'ok' }]);
    saveMuted(Array.from({ length: MAX_MUTED + 5 }, (_, i) => ({ key: `k${i}`, name: `n${i}` })));
    expect(loadMuted()).toHaveLength(MAX_MUTED);
  });

  it('treats unreadable or blocked storage as an empty list', () => {
    stubStorage('{not json');
    expect(loadMuted()).toEqual([]);
    stubStorage(undefined, true);
    expect(loadMuted()).toEqual([]);
    expect(() => saveMuted([{ key: 'a', name: 'b' }])).not.toThrow();
  });
});
