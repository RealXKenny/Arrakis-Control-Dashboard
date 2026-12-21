import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { getRedisClient } from '../../../lib/redis/client';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import type { ChatMessage } from '../contracts';
import { MAX_MUTED, senderKey, type MutedSender } from '../mute';

/**
 * Server-side Live Chat mute list (#27). The member's muted senders follow them to every browser, and history pages,
 * search results and the live stream leave those senders' messages out before they reach the browser. Muting only
 * changes what this member sees; nothing is deleted and nobody is told. Stored as one small hash per member, keyed by
 * a SHA-256 of their account ID.
 */
const key = (userId: string) =>
  `arrakis:chat-mutes:v1:${createHash('sha256').update(`chat-mute\0${userId}`).digest('hex')}`;

const senderSchema = z.object({ key: z.string().min(3).max(260), name: z.string().trim().min(1).max(200) }).strict();
const inputSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('mute'), sender: senderSchema }).strict(),
  z.object({ action: z.literal('unmute'), key: z.string().min(1).max(260) }).strict(),
  /** First visit from a browser that still holds a local list: merge it in once. */
  z.object({ action: z.literal('merge'), senders: z.array(senderSchema).max(MAX_MUTED) }).strict(),
]);

export async function readMutes(userId: string): Promise<MutedSender[]> {
  const redis = getRedisClient();
  if (!redis) return [];
  const raw = await redis.command(['HGETALL', key(userId)]);
  const list: MutedSender[] = [];
  if (Array.isArray(raw))
    for (let index = 0; index + 1 < raw.length && list.length < MAX_MUTED; index += 2)
      list.push({ key: String(raw[index]), name: String(raw[index + 1]) });
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

/** A predicate for one member; their own dashboard messages are never hidden from them. */
export async function muteFilter(userId: string): Promise<(message: ChatMessage) => boolean> {
  let keys: Set<string>;
  try {
    keys = new Set((await readMutes(userId)).map((sender) => sender.key));
  } catch {
    keys = new Set();
  }
  return (message) => keys.size > 0 && message.source !== 'dashboard' && keys.has(senderKey(message));
}

export async function getChatMutes(): Promise<Response> {
  const session = await requireApiSession();
  return json({ ok: true, muted: await readMutes(session.user.id) }, 200, { 'Cache-Control': 'private, no-store' });
}

export async function postChatMutes(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await requireApiSession();
  const limit = await checkRateLimit(`v2:chat-mutes:${session.user.id}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError('Too many changes. Try again shortly.', 429, 'CHAT_MUTES_LIMITED', true);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send the request as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, 96 * 1024);
  if (!bytes) throw new AppError('Request is too large.', 413, 'PAYLOAD_TOO_LARGE', true);
  let input: z.infer<typeof inputSchema>;
  try {
    input = inputSchema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    throw new AppError('Choose someone from the chat to mute.', 400, 'INVALID_CHAT_MUTE', true);
  }
  const redis = getRedisClient();
  if (!redis) throw new AppError('Muting is unavailable right now.', 503, 'CHAT_MUTES_UNAVAILABLE', true);
  const id = key(session.user.id);
  if (input.action === 'unmute') await redis.command(['HDEL', id, input.key]);
  else {
    const current = await readMutes(session.user.id);
    const known = new Set(current.map((sender) => sender.key));
    const incoming = (input.action === 'mute' ? [input.sender] : input.senders).filter(
      (sender) => !known.has(sender.key),
    );
    const room = MAX_MUTED - current.length;
    if (incoming.length > room && input.action === 'mute')
      throw new AppError(`You can mute up to ${MAX_MUTED} people. Unmute someone first.`, 409, 'CHAT_MUTES_FULL', true);
    const added = incoming.slice(0, Math.max(0, room));
    if (added.length) await redis.command(['HSET', id, ...added.flatMap((sender) => [sender.key, sender.name])]);
  }
  return json({ ok: true, muted: await readMutes(session.user.id) });
}
