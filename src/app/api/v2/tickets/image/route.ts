import { route } from '../../../../../server/http';
import { getTicketImage } from '../../../../../features/ticket-desk/server/image';

export const dynamic = 'force-dynamic';
export const GET = route(getTicketImage);
