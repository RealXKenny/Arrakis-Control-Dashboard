import { route } from '../../../../server/http';
import { getJobs, postJobs } from '../../../../features/jobs/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getJobs);
export const POST = route(postJobs);
