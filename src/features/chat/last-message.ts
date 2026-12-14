import type { ChatMessage } from './contracts';

/** The newest message time in a channel as an ISO string, or null when the channel has no readable message yet. */
export function lastMessageAt(messages: readonly Pick<ChatMessage, 'timestamp'>[]): string | null {
  let latest: string | null = null;
  let latestMs = -Infinity;
  for (const { timestamp } of messages) {
    const ms = Date.parse(timestamp);
    if (Number.isFinite(ms) && ms > latestMs) {
      latest = timestamp;
      latestMs = ms;
    }
  }
  return latest;
}
