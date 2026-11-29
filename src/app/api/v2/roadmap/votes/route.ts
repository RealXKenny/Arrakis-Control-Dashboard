import { getRoadmapVotes, postRoadmapVote } from '../../../../../features/roadmap/server/votes';
import { route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getRoadmapVotes);
export const POST = route(postRoadmapVote);
