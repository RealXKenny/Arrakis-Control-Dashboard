import { limitAuthRequests } from '../../../../../features/auth/server/endpoint-limit';
import { finishDiscordSignIn } from '../../../../../features/auth/server/oauth';

export const dynamic = 'force-dynamic';

/** Discord's OAuth redirect URI (unchanged from earlier versions, so the Discord application needs no change). */
export const GET = limitAuthRequests((request) => finishDiscordSignIn(request));
