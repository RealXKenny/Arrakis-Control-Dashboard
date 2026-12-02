import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { createRedisPatternSubscriber } from '../../../lib/redis/subscriber';

/**
 * Live Solaris updates (#26). After any wallet or transfer change the server publishes a bare "changed" signal on a
 * per-member Redis channel named by a SHA-256 of the owner, and each open `/api/v2/casino/events` stream for that member
 * forwards it. No balance, round or transfer data travels over the stream: the browser re-reads its own wallet with its
 * own session, exactly as the cross-tab ping does, so other members' data can never leak through it.
 */
const PREFIX = 'arrakis:casino:live:';
const log = createLogger('CASINO');

export type Listener = () => void;
const globals = globalThis as typeof globalThis & {
  arrakisCasinoListeners?: Map<string, Set<Listener>>;
  arrakisCasinoSubscriber?: Promise<{ close: () => void }>;
};
export const listeners = (globals.arrakisCasinoListeners ??= new Map<string, Set<Listener>>());

export const liveChannel = (owner: string) =>
  `${PREFIX}${createHash('sha256').update(`casino-live\0${owner}`).digest('hex')}`;

/** Best effort: a lost signal only means the other tab refreshes on focus, as before. */
export function publishWalletChange(owner: string): void {
  try {
    const redis = getRedisClient();
    if (!redis) return;
    void Promise.resolve(redis.command(['PUBLISH', liveChannel(owner), 'changed'])).catch(() => undefined);
  } catch {
    // Live updates are a convenience; the wallet change itself already succeeded.
  }
}

export function subscriber() {
  return (globals.arrakisCasinoSubscriber ??= createRedisPatternSubscriber(
    `${PREFIX}*`,
    (channel) => {
      for (const listener of listeners.get(channel) ?? []) listener();
    },
    () => log.warn('Casino live subscriber connection error; tabs fall back to refresh on focus.'),
  ).catch((error: unknown) => {
    globals.arrakisCasinoSubscriber = undefined;
    throw error;
  }));
}
