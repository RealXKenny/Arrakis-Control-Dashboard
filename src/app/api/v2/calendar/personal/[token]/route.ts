import { route } from '../../../../../../server/http';
import { personalCalendarFeed } from '../../../../../../features/calendar/server/personal-feed';

export const dynamic = 'force-dynamic';
export const GET = route(personalCalendarFeed);
