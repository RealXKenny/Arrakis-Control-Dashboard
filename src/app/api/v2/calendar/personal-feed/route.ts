import { route } from '../../../../../server/http';
import { getPersonalFeedLink, postPersonalFeedLink } from '../../../../../features/calendar/server/personal-feed';

export const dynamic = 'force-dynamic';
export const GET = route(getPersonalFeedLink);
export const POST = route(postPersonalFeedLink);
