import net from 'node:net';
import { describe, expect, it } from 'vitest';
import { demoEnvironment } from '../../../scripts/demo/settings.mjs';

describe('Demo Mode', () => {
  it('keeps no real setting from the computer or its .env files', () => {
    const env = demoEnvironment(
      { PATH: '/bin', DISCORD_BOT_TOKEN: 'real', REDIS_URL: 'redis://live', GAME_DATABASE_URL: 'postgres://live' },
      ['KOFI_VERIFICATION_TOKEN', 'RABBITMQ_URL'],
    );
    expect(env.PATH).toBe('/bin');
    expect(env.DISCORD_BOT_TOKEN).toBe('');
    expect(env.REDIS_URL).toBe('redis://127.0.0.1:9');
    expect(env.GAME_DATABASE_URL).toBeUndefined();
    expect(env.KOFI_VERIFICATION_TOKEN).toBe('');
    expect(env.RABBITMQ_URL).toContain('rabbit.test');
    expect(env.DEMO_MODE).toBe('true');
  });

  it('blocks connections to other computers', async () => {
    const original = net.Socket.prototype.connect;
    const { isLocalTarget } = await import('../../../scripts/demo/loopback-only.mjs');
    net.Socket.prototype.connect = original;
    expect(isLocalTarget([{ host: 'discord.com', port: 443 }])).toBe(false);
    expect(isLocalTarget([[{ host: '10.0.0.5', port: 5432 }, null]])).toBe(false);
    expect(isLocalTarget([443, 'example.com'])).toBe(false);
    expect(isLocalTarget([{ host: '127.0.0.1', port: 3101 }])).toBe(true);
    expect(isLocalTarget([3100])).toBe(true);
  });
});
