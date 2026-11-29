import type { ChatMessage } from './contracts';

/**
 * Live Chat search and mute (#27, client side). Both only change what this browser shows: nothing is deleted, the
 * transport and history are unchanged, and the mute list stays in this browser's storage. Browser-safe.
 */
export type MutedSender = { key: string; name: string };
const STORAGE_KEY = 'arrakis:chat-muted:v1';
export const MAX_MUTED = 200;

/** The same person keeps one key per source: a stable ID when the source gives one, otherwise the shown name. */
export function senderKey(message: Pick<ChatMessage, 'source' | 'senderId' | 'senderName'>): string {
  return `${message.source}:${message.senderId ?? message.senderName.trim().toLowerCase()}`.slice(0, 260);
}

export function matchesSearch(message: Pick<ChatMessage, 'senderName' | 'content'>, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return message.senderName.toLowerCase().includes(needle) || message.content.toLowerCase().includes(needle);
}

export function loadMuted(): MutedSender[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown;
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (row): row is MutedSender =>
          !!row &&
          typeof (row as MutedSender).key === 'string' &&
          typeof (row as MutedSender).name === 'string' &&
          (row as MutedSender).key.length <= 260 &&
          (row as MutedSender).name.length <= 200,
      )
      .slice(0, MAX_MUTED);
  } catch {
    return [];
  }
}

export function saveMuted(list: readonly MutedSender[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_MUTED)));
  } catch {
    // Storage blocked (private window): the mute still applies to this page until it is closed.
  }
}
