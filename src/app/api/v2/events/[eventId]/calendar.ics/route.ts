import { route } from '../../../../../../server/http';
import { eventCalendarFile } from '../../../../../../features/events/server/calendar-http';

export const dynamic = 'force-dynamic';
export const GET = route(eventCalendarFile);
