import { getRoadmapFollows, postRoadmapFollow } from '../../../../../features/roadmap/server/follows';
import { route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getRoadmapFollows);
export const POST = route(postRoadmapFollow);
