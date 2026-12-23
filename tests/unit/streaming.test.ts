import { describe, expect, it } from 'vitest';
import { channelLogins, liveStreams } from '../../src/features/streaming/model';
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
    ).toEqual([{ login: 'paul', name: 'Paul', title: 'Raid', game: 'Dune' }]);
  });

  it('is off until channels and credentials are set', async () => {
    await expect(readStreams({ NODE_ENV: 'test', TWITCH_CHANNELS: 'paul' })).resolves.toBe('off');
  });
});
