import { limitAuthRequests } from '../../../../../features/auth/server/endpoint-limit';
import { startDiscordSignIn } from '../../../../../features/auth/server/oauth';

export const dynamic = 'force-dynamic';

/** Sends the member to Discord to sign in; `?next=` is where they land afterwards (same-site paths only). */
export const GET = limitAuthRequests(async (request) => startDiscordSignIn(request));
