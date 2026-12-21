import { route } from '../../../../../server/http';
import { getChatMutes, postChatMutes } from '../../../../../features/chat/server/mutes';

export const dynamic = 'force-dynamic';
export const GET = route(getChatMutes);
export const POST = route(postChatMutes);
