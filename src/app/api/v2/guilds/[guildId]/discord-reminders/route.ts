import { route } from '../../../../../../server/http';
import { getGuildReminders, postGuildReminders } from '../../../../../../features/guilds/server/discord-reminders-http';

export const dynamic = 'force-dynamic';
export const GET = route(getGuildReminders);
export const POST = route(postGuildReminders);
