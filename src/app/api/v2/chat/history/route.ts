import { AppError } from '../../../../../lib/errors';
import { requireApiSession, json, route } from '../../../../../server/http';
import { getChatConfig } from '../../../../../features/chat/server/config';
import { resolveChatServer } from '../../../../../features/chat/server/guild-access';
import { readChatHistory } from '../../../../../features/chat/server/history';
import { muteFilter } from '../../../../../features/chat/server/mutes';

export const dynamic = 'force-dynamic';

export const GET = route(async (request: Request) => {
  const session = await requireApiSession();
  const url = new URL(request.url);
  const serverId = url.searchParams.get('server') ?? '';
  const config = getChatConfig();
  if (!config || !(await resolveChatServer(serverId, config, session)))
    throw new AppError('This chat destination is unavailable.', 404, 'CHAT_SERVER_NOT_FOUND', true);
  const before = url.searchParams.get('before') ?? undefined;
  try {
    const [history, hidden] = await Promise.all([readChatHistory(serverId, { before }), muteFilter(session.user.id)]);
    // Muted senders (#27) are left out here; the cursor still pages past them.
    return json({ ok: true, ...history, messages: history.messages.filter((message) => !hidden(message)) }, 200, {
      'Cache-Control': 'private, no-store',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Invalid chat history cursor.')
      throw new AppError(error.message, 400, 'INVALID_CHAT_CURSOR', true);
    throw error;
  }
});
