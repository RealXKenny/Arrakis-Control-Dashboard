import { route } from '../../../../server/http';
import { getBoard, postBoard } from '../../../../features/community/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getBoard);
export const POST = route(postBoard);
