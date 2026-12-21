import { route } from '../../../../../server/http';
import { eventsCalendarFeed } from '../../../../../features/events/server/calendar-http';

export const dynamic = 'force-dynamic';
export const GET = route(eventsCalendarFeed);
