import { route } from '../../../../../server/http';
import { getDiscordDms, putDiscordDms } from '../../../../../features/inbox/server/discord-dms-http';
export const GET = route(getDiscordDms);
export const POST = route(putDiscordDms);
