import { casinoEvents } from '../../../../../features/casino/server/live-http';
import { route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(casinoEvents);
