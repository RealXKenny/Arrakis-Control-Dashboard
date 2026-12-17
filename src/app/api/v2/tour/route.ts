import { route } from '../../../../server/http';
import { getTour, postTour } from '../../../../features/tour/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getTour);
export const POST = route(postTour);
