import { route } from '../../../../server/http';
import { getTicketDesk } from '../../../../features/ticket-desk/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getTicketDesk);
