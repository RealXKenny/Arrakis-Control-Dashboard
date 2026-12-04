import { AppError } from '../../../../../lib/errors';
import { checkRateLimit } from '../../../../../lib/security/rate-limit';
import { requireApiSession, json, route } from '../../../../../server/http';
import { getChatConfig } from '../../../../../features/chat/server/config';
import { resolveChatServer } from '../../../../../features/chat/server/guild-access';
import { searchChatHistory } from '../../../../../features/chat/server/history';
import { muteFilter } from '../../../../../features/chat/server/mutes';
import { matchesSearch } from '../../../../../features/chat/mute';

export const dynamic = 'force-dynamic';

/** Search the full retained Live Chat history of one destination (#27). */
export const GET = route(async (request: Request) => {
  const session = await requireApiSession();
  const url = new URL(request.url);
  const serverId = url.searchParams.get('server') ?? '';
  const config = getChatConfig();
  if (!config || !(await resolveChatServer(serverId, config, session)))
    throw new AppError('This chat destination is unavailable.', 404, 'CHAT_SERVER_NOT_FOUND', true);
  const query = (url.searchParams.get('q') ?? '').trim();
  if (query.length < 2 || query.length > 100)
    throw new AppError('Search for 2 to 100 characters.', 400, 'INVALID_CHAT_SEARCH', true);
  const limit = await checkRateLimit(`v2:chat-search:${session.user.id}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError('Too many searches. Try again shortly.', 429, 'CHAT_SEARCH_LIMITED', true);
  const before = url.searchParams.get('before') ?? undefined;
  try {
    const result = await searchChatHistory(serverId, (message) => matchesSearch(message, query), {
      before,
      hidden: await muteFilter(session.user.id),
    });
    return json({ ok: true, ...result }, 200, { 'Cache-Control': 'private, no-store' });
  } catch (error) {
    if (error instanceof Error && error.message === 'Invalid chat history cursor.')
      throw new AppError(error.message, 400, 'INVALID_CHAT_CURSOR', true);
    throw error;
  }
});
