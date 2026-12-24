import { describe, expect, it } from 'vitest';
import {
  channelLogins,
  liveFor,
  liveStreams,
  pageOf,
  playingGame,
  withChannels,
} from '../../src/features/streaming/model';
import { readStreams } from '../../src/features/streaming/server/load';

describe('streaming now', () => {
  it('reads channel names or links and keeps only live, well formed rows', () => {
    expect(channelLogins('https://www.twitch.tv/Paul/, chani, bad name, chani')).toEqual(['paul', 'chani']);
    expect(
      liveStreams({
        data: [
          { user_login: 'paul', user_name: 'Paul', type: 'live', title: 'Raid', game_name: 'Dune' },
          { user_login: '../x', type: 'live' },
          { user_login: 'chani', type: '' },
        ],
      }),
    ).toMatchObject([{ login: 'paul', name: 'Paul', title: 'Raid', game: 'Dune', viewers: 0, preview: '' }]);
  });

  it('shows only pictures from Twitch and adds each channel’s own description', () => {
    const [row] = liveStreams({
      data: [
        { user_login: 'paul', type: 'live', thumbnail_url: 'https://static-cdn.jtvnw.net/p-{width}x{height}.jpg' },
      ],
    });
    expect(row.preview).toBe('https://static-cdn.jtvnw.net/p-640x360.jpg');
    const [full] = withChannels([row], {
      data: [{ login: 'paul', profile_image_url: 'https://example.com/x.png', description: 'Desert runs' }],
    });
    expect(full).toMatchObject({ avatar: '', about: 'Desert runs' });
    expect(liveFor('2026-12-23T10:00:00Z', Date.parse('2026-12-23T12:05:00Z'))).toBe('2h 5m');
  });

  it('splits long lists into pages and holds a bad page number inside them', () => {
    const list = Array.from({ length: 30 }, (_, index) => index);
    expect(pageOf(list, undefined)).toMatchObject({ page: 1, pages: 3 });
    expect(pageOf(list, '3').items).toEqual([24, 25, 26, 27, 28, 29]);
    expect([pageOf(list, '99').page, pageOf(list, '-4').page, pageOf(list, 'x').page]).toEqual([3, 1, 1]);
    expect(pageOf([], '2')).toEqual({ page: 1, pages: 1, items: [] });
  });

  it('shows a community channel only while it plays the game', () => {
    const rows = liveStreams({
      data: [
        { user_login: 'paul', type: 'live', game_name: 'Dune: Awakening' },
        { user_login: 'chani', type: 'live', game_name: 'The Isle' },
        { user_login: 'jamis', type: 'live' },
      ],
    });
    expect(playingGame(rows).map((stream) => stream.login)).toEqual(['paul']);
  });

  it('is off until credentials are set', async () => {
    await expect(readStreams({ NODE_ENV: 'test', TWITCH_CHANNELS: 'paul' })).resolves.toBe('off');
  });
});
