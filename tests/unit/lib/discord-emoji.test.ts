import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/assert-server', () => ({}));
import { resetDuneEmojiCache, withDuneEmoji } from '../../../src/server/integrations/discord-emoji';

const request = vi.fn(async (path: string) =>
  path === '/applications/@me'
    ? Response.json({ id: '123456789012345678' })
    : Response.json({
        items: [
          { id: '223456789012345678', name: 'dune_check' },
          { id: '323456789012345678', name: 'dune_warning' },
        ],
      }),
);

beforeEach(() => {
  resetDuneEmojiCache();
  vi.clearAllMocks();
});

describe('bot emoji on dashboard posts', () => {
  it('swaps message text and button emoji, leaving code and missing emoji alone', async () => {
    const body = {
      components: [
        { type: 10, content: '⚠️ Late ✅ `✅` 🏆' },
        { type: 2, emoji: { name: '✅' } },
      ],
    };
    expect(await withDuneEmoji(body, request)).toEqual({
      components: [
        { type: 10, content: '<:dune_warning:323456789012345678> Late <:dune_check:223456789012345678> `✅` 🏆' },
        { type: 2, emoji: { id: '223456789012345678', name: 'dune_check' } },
      ],
    });
    await withDuneEmoji(body, request);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('asks Discord nothing for a message without emoji', async () => {
    const body = { content: 'Plain' };
    expect(await withDuneEmoji(body, request)).toBe(body);
    expect(request).not.toHaveBeenCalled();
  });

  it('keeps ordinary emoji when the lookup fails', async () => {
    const body = { content: '✅ Done' };
    expect(await withDuneEmoji(body, async () => new Response(null, { status: 500 }))).toBe(body);
  });
});
