import { route } from '../../../../../server/http';
import { getDeskTicket, postDeskTicket } from '../../../../../features/ticket-desk/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getDeskTicket);
export const POST = route(postDeskTicket);
