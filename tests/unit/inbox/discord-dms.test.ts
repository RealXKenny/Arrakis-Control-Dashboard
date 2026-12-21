import { beforeEach, describe, expect, it, vi } from 'vitest';

const command = vi.fn();
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => ({ command }) }));

import { DISCORD_DM_KINDS, discordDmKindOf, normalizeDmOff } from '../../../src/features/inbox/discord-dms';
import {
  applyDmSettings,
  readDmOffMany,
  readDmSettings,
  saveDmSettings,
} from '../../../src/features/inbox/server/discord-dms-store';

const A = '100000000000000001';
const B = '100000000000000002';
const dm = (kind: string, recipients: string[]) => ({ kind, recipients, delivery: { mode: 'dm' } });

beforeEach(() => command.mockReset());

describe('Discord DM settings model (#85)', () => {
  it('maps every optional reminders feed kind and leaves the rest alone', () => {
    expect(discordDmKindOf('upkeep-low')).toBe('upkeep');
    expect(discordDmKindOf('market-price')).toBe('market');
    expect(discordDmKindOf('bounty')).toBe('market');
    expect(discordDmKindOf('advent-last-door')).toBe('reminders');
    for (const kind of [
      'event-reminder',
      'event-payout',
      'operation-reminder',
      'operation-changed',
      'operation-cancelled',
      'poll-opened',
      'poll-closed',
    ])
      expect(discordDmKindOf(kind)).toBe('events');
    expect(discordDmKindOf('something-new')).toBeNull();
  });

  it('normalizes a list: known kinds once, in a fixed order', () => {
    expect(normalizeDmOff(['weekly', 'market', 'weekly', 'nonsense'])).toEqual(['market', 'weekly']);
    expect(normalizeDmOff('market')).toBeNull();
    expect(
      normalizeDmOff([
        ...DISCORD_DM_KINDS,
        ...DISCORD_DM_KINDS,
        ...DISCORD_DM_KINDS,
        ...DISCORD_DM_KINDS,
        ...DISCORD_DM_KINDS,
      ]),
    ).toBeNull();
  });
});

describe('Discord DM settings storage (#85)', () => {
  it('reads defaults for a member with nothing saved and saves only what is off', async () => {
    command.mockResolvedValueOnce(null);
    expect(await readDmSettings(A)).toEqual({ off: [], updatedAt: null });
    command.mockResolvedValueOnce(1);
    const saved = await saveDmSettings(A, ['weekly', 'market']);
    expect(saved.off).toEqual(['market', 'weekly']);
    expect(command).toHaveBeenLastCalledWith([
      'HSET',
      'arrakis:discord-dms:v1',
      A,
      expect.stringContaining('"off":["market","weekly"]'),
    ]);
    command.mockResolvedValueOnce(1);
    expect(await saveDmSettings(A, [])).toEqual({ off: [], updatedAt: null });
    expect(command).toHaveBeenLastCalledWith(['HDEL', 'arrakis:discord-dms:v1', A]);
  });

  it('refuses a bad user ID and treats a damaged field as unreadable, never as everything on', async () => {
    await expect(readDmSettings('not-an-id')).rejects.toMatchObject({ statusCode: 503 });
    command.mockResolvedValueOnce('{oops');
    await expect(readDmSettings(A)).rejects.toMatchObject({ statusCode: 503 });
    command.mockRejectedValueOnce(new Error('down'));
    await expect(saveDmSettings(A, ['market'])).rejects.toMatchObject({ statusCode: 503 });
  });

  it('reads many members in one HMGET and skips invalid IDs', async () => {
    command.mockResolvedValueOnce([JSON.stringify({ off: ['events'], updatedAt: 'x' }), null]);
    const off = await readDmOffMany([A, B, A, 'bad']);
    expect(command).toHaveBeenCalledWith(['HMGET', 'arrakis:discord-dms:v1', A, B]);
    expect([...off.entries()].map(([id, kinds]) => [id, [...kinds]])).toEqual([[A, ['events']]]);
  });
});

describe('reminders feed filter (#85)', () => {
  it('drops only recipients who turned that kind off, and items left with nobody', async () => {
    command.mockResolvedValueOnce([JSON.stringify({ off: ['upkeep'], updatedAt: 'x' }), null]);
    const channel = { kind: 'event-reminder', recipients: [A], delivery: { mode: 'channel' } };
    const { items, held } = await applyDmSettings(
      [dm('upkeep-low', [A]), dm('event-payout', [A, B]), dm('upkeep-low', [B]), channel, dm('mystery', [A])],
      discordDmKindOf,
    );
    expect(held).toBe(false);
    expect(items).toEqual([dm('event-payout', [A, B]), dm('upkeep-low', [B]), channel, dm('mystery', [A])]);
  });

  it('holds optional DMs back while the settings cannot be read, and passes everything else', async () => {
    command.mockRejectedValueOnce(new Error('down'));
    const channel = { kind: 'operation-reminder', recipients: [A], delivery: { mode: 'channel' } };
    expect(await applyDmSettings([dm('market-price', [A]), channel], discordDmKindOf)).toEqual({
      items: [channel],
      held: true,
    });
  });

  it('does not touch Redis when there are no optional DMs', async () => {
    expect(await applyDmSettings([], discordDmKindOf)).toEqual({ items: [], held: false });
    expect(command).not.toHaveBeenCalled();
  });
});
